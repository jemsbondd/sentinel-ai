import re
import secrets
from threading import BoundedSemaphore
from typing import Annotated, Literal
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.routing import APIRoute
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, ConfigDict, Field, SecretStr
from redis.exceptions import RedisError

from .credentials import (
    MAX_PASSWORD,
    SESSION_SECONDS,
    digest,
    normalize_username,
    valid_username,
    verify_password,
)
from .activity import write_event
from .storage import connect_postgres, connect_redis

JSON_BODY_BYTES = 8192
LOGIN_WINDOW_SECONDS = 60
INSTANCE_LOGIN_LIMIT = 30
ACCOUNT_LOGIN_LIMIT = 10
password_workers = BoundedSemaphore(4)


class BoundedBodyRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()
        if self.body_field is None:
            return handler

        async def limited_handler(request: Request):
            received = 0

            async def receive():
                nonlocal received
                message = await request.receive()
                received += len(message.get("body", b""))
                if received > JSON_BODY_BYTES:
                    raise HTTPException(
                        413,
                        "Request payload too large",
                        headers={"Cache-Control": "no-store"},
                    )
                return message

            return await handler(Request(request.scope, receive))

        return limited_handler


router = APIRouter(prefix="/auth", tags=["auth"], route_class=BoundedBodyRoute)
bearer = HTTPBearer(auto_error=False)
Bearer = Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]


class LoginInput(BaseModel):
    model_config = ConfigDict(extra="forbid")

    username: str = Field(min_length=1, max_length=64)
    password: SecretStr = Field(min_length=1, max_length=MAX_PASSWORD)


Mode = Literal["easy", "professional", "expert"]


class Session(BaseModel):
    access_token: str
    expires_in: int = SESSION_SECONDS
    mode: Mode = "professional"


class Account(BaseModel):
    id: UUID
    username: str
    mode: Mode = "professional"


def unauthorized() -> HTTPException:
    return HTTPException(
        401,
        "Invalid credentials or session",
        headers={"WWW-Authenticate": "Bearer", "Cache-Control": "no-store"},
    )


def unavailable() -> HTTPException:
    return HTTPException(
        503,
        "Authentication temporarily unavailable",
        headers={"Cache-Control": "no-store"},
    )


def no_cache(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"


def session_key(credentials: HTTPAuthorizationCredentials | None) -> str:
    if not credentials or not re.fullmatch(
        r"[A-Za-z0-9_-]{43}", credentials.credentials
    ):
        raise unauthorized()
    return "sentinel:session:" + digest(credentials.credentials)


def increment_attempts(client, key: str) -> int:
    with client.pipeline() as transaction:
        transaction.incr(key)
        transaction.expire(key, LOGIN_WINDOW_SECONDS, nx=True)
        count, _ = transaction.execute()
    return count


def too_many_attempts(wait: int) -> HTTPException:
    return HTTPException(
        429,
        "Try again later",
        headers={"Retry-After": str(wait), "Cache-Control": "no-store"},
    )


def limit_attempts(username: str) -> None:
    with connect_redis() as client:
        if increment_attempts(client, "sentinel:login:global") > INSTANCE_LOGIN_LIMIT:
            raise too_many_attempts(LOGIN_WINDOW_SECONDS)
        key = "sentinel:login:" + digest(username)
        if increment_attempts(client, key) > ACCOUNT_LOGIN_LIMIT:
            raise too_many_attempts(LOGIN_WINDOW_SECONDS)


def check_password(password: str, salt: bytes, expected: bytes) -> bool:
    if not password_workers.acquire(blocking=False):
        raise too_many_attempts(1)
    try:
        return verify_password(password, salt, expected)
    finally:
        password_workers.release()


@router.post("/login", dependencies=[Depends(no_cache)])
def login(payload: LoginInput) -> Session:
    username = normalize_username(payload.username)
    if not valid_username(username):
        raise unauthorized()

    try:
        limit_attempts(username)
        with connect_postgres() as connection:
            row = connection.execute(
                """SELECT id, password_salt, password_hash, experience_mode
                   FROM local_accounts WHERE username = %s""",
                (username,),
            ).fetchone()

        salt, expected = (row[1], row[2]) if row else (bytes(16), bytes(32))
        if (
            not check_password(payload.password.get_secret_value(), salt, expected)
            or not row
        ):
            if row:
                log_sign_in(row[0], username, ok=False)
            raise unauthorized()

        token = secrets.token_urlsafe(32)
        with connect_redis() as client:
            client.set(
                "sentinel:session:" + digest(token), str(row[0]), ex=SESSION_SECONDS
            )
    except (psycopg.Error, RedisError) as error:
        raise unavailable() from error

    log_sign_in(row[0], username, ok=True)
    return Session(access_token=token, mode=row[3])


def log_sign_in(account_id, username: str, ok: bool) -> None:
    """Record sign-ins in the account's organization log. Never logs the password."""
    try:
        with connect_postgres() as connection:
            org = connection.execute(
                "SELECT org_id FROM memberships WHERE account_id = %s", (account_id,)
            ).fetchone()
    except psycopg.Error:
        return
    if org:
        write_event(
            org[0],
            "auth",
            "sign_in.succeeded" if ok else "sign_in.failed",
            f"{username} signed in"
            if ok
            else f"Failed sign-in for {username}: wrong password",
            level="info" if ok else "security",
            actor=username,
        )


@router.get("/me", dependencies=[Depends(no_cache)])
def account(credentials: Bearer) -> Account:
    key = session_key(credentials)
    try:
        with connect_redis() as client:
            account_id = client.get(key)
        if not account_id:
            raise unauthorized()

        with connect_postgres() as connection:
            row = connection.execute(
                "SELECT id, username, experience_mode FROM local_accounts WHERE id = %s",
                (account_id,),
            ).fetchone()
    except (psycopg.Error, RedisError) as error:
        raise unavailable() from error
    if not row:
        raise unauthorized()
    return Account(id=row[0], username=row[1], mode=row[2])


@router.post("/logout", status_code=204, dependencies=[Depends(no_cache)])
def logout(credentials: Bearer) -> None:
    key = session_key(credentials)
    try:
        with connect_redis() as client:
            client.delete(key)
    except RedisError as error:
        raise unavailable() from error
