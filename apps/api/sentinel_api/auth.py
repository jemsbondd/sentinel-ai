import re
import secrets
from typing import Annotated
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Response
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, Field, SecretStr
from redis.exceptions import RedisError

from .credentials import (
    MAX_PASSWORD,
    SESSION_SECONDS,
    digest,
    normalize_username,
    valid_username,
    verify_password,
)
from .storage import connect_postgres, connect_redis

router = APIRouter(prefix="/auth", tags=["auth"])
bearer = HTTPBearer(auto_error=False)
Bearer = Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)]


class LoginInput(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: SecretStr = Field(min_length=1, max_length=MAX_PASSWORD)


class Session(BaseModel):
    access_token: str
    expires_in: int = SESSION_SECONDS


class Account(BaseModel):
    id: UUID
    username: str


def unauthorized() -> HTTPException:
    return HTTPException(
        401, "Invalid credentials or session", headers={"WWW-Authenticate": "Bearer"}
    )


def unavailable() -> HTTPException:
    return HTTPException(503, "Authentication temporarily unavailable")


def no_cache(response: Response) -> None:
    response.headers["Cache-Control"] = "no-store"


def session_key(credentials: HTTPAuthorizationCredentials | None) -> str:
    if not credentials or not re.fullmatch(
        r"[A-Za-z0-9_-]{43}", credentials.credentials
    ):
        raise unauthorized()
    return "sentinel:session:" + digest(credentials.credentials)


def limit_attempts(username: str) -> None:
    key = "sentinel:login:" + digest(username)
    with connect_redis() as client, client.pipeline() as transaction:
        transaction.incr(key)
        transaction.expire(key, 60, nx=True)
        count, _ = transaction.execute()
    if count > 10:
        raise HTTPException(429, "Try again later", headers={"Retry-After": "60"})


@router.post("/login", dependencies=[Depends(no_cache)])
def login(payload: LoginInput) -> Session:
    username = normalize_username(payload.username)
    if not valid_username(username):
        raise unauthorized()

    try:
        limit_attempts(username)
        with connect_postgres() as connection:
            row = connection.execute(
                "SELECT id, password_salt, password_hash FROM local_accounts WHERE username = %s",
                (username,),
            ).fetchone()

        salt, expected = (row[1], row[2]) if row else (bytes(16), bytes(32))
        if (
            not verify_password(payload.password.get_secret_value(), salt, expected)
            or not row
        ):
            raise unauthorized()

        token = secrets.token_urlsafe(32)
        with connect_redis() as client:
            client.set(
                "sentinel:session:" + digest(token), str(row[0]), ex=SESSION_SECONDS
            )
    except (psycopg.Error, RedisError) as error:
        raise unavailable() from error

    return Session(access_token=token)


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
                "SELECT id, username FROM local_accounts WHERE id = %s", (account_id,)
            ).fetchone()
    except (psycopg.Error, RedisError) as error:
        raise unavailable() from error
    if not row:
        raise unauthorized()
    return Account(id=row[0], username=row[1])


@router.post("/logout", status_code=204, dependencies=[Depends(no_cache)])
def logout(credentials: Bearer) -> None:
    key = session_key(credentials)
    try:
        with connect_redis() as client:
            client.delete(key)
    except RedisError as error:
        raise unavailable() from error
