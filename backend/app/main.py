import os

from typing import Annotated

import psycopg
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel, StringConstraints
from redis import Redis
from redis.exceptions import RedisError

from .gateway import AIGateway, Generation, get_gateway

app = FastAPI(title="Sentinel AI")


class GenerateRequest(BaseModel):
    prompt: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=4000)]


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/ready")
def readiness() -> dict[str, str]:
    try:
        with psycopg.connect(connect_timeout=2) as connection:
            connection.execute("SELECT 1")
        with Redis.from_url(
            os.getenv("REDIS_URL", "redis://localhost:6379/0"),
            socket_connect_timeout=2,
            socket_timeout=2,
        ) as redis:
            redis.ping()
    except (psycopg.Error, RedisError) as exc:
        raise HTTPException(status_code=503, detail="A dependency is unavailable") from exc
    return {"status": "ready"}


@app.post("/api/generate")
def generate(request: GenerateRequest, gateway: Annotated[AIGateway, Depends(get_gateway)]) -> Generation:
    return gateway.generate(request.prompt)
