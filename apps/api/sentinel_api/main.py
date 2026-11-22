import os
from typing import Literal

import psycopg
from fastapi import FastAPI, Response
from pydantic import BaseModel
from redis import Redis
from redis.backoff import NoBackoff
from redis.exceptions import RedisError
from redis.retry import Retry

app = FastAPI(title="Sentinel AI")


class Readiness(BaseModel):
    status: Literal["ready", "unavailable"]
    checks: dict[str, Literal["up", "down"]]


def postgres_is_ready() -> bool:
    try:
        with psycopg.connect(
            host=os.getenv("POSTGRES_HOST", "postgres"),
            dbname=os.getenv("POSTGRES_DB", "sentinel"),
            user=os.getenv("POSTGRES_USER", "sentinel"),
            password=os.getenv("POSTGRES_PASSWORD"),
            connect_timeout=2,
            options="-c statement_timeout=2000",
        ) as connection:
            return connection.execute("SELECT 1").fetchone() == (1,)
    except psycopg.Error:
        return False


def redis_is_ready() -> bool:
    try:
        with Redis.from_url(
            os.getenv("REDIS_URL", "redis://redis:6379/0"),
            socket_connect_timeout=1,
            socket_timeout=1,
            retry=Retry(NoBackoff(), 0),
        ) as client:
            return bool(client.ping())
    except (RedisError, ValueError):
        return False


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/health/ready", responses={503: {"model": Readiness}})
def readiness(response: Response) -> Readiness:
    checks = {
        "postgres": "up" if postgres_is_ready() else "down",
        "redis": "up" if redis_is_ready() else "down",
    }
    if "down" in checks.values():
        response.status_code = 503
        return Readiness(status="unavailable", checks=checks)
    return Readiness(status="ready", checks=checks)
