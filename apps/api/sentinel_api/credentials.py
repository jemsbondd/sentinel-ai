import hashlib
import hmac
import re

USERNAME_PATTERN = r"^[a-z0-9][a-z0-9._-]{2,63}$"
MIN_PASSWORD = 12
MAX_PASSWORD = 256
SESSION_SECONDS = 8 * 60 * 60


def normalize_username(value: str) -> str:
    return value.strip().lower()


def valid_username(value: str) -> bool:
    return re.fullmatch(USERNAME_PATTERN, value) is not None


def derive_password(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(
        password.encode(), salt=salt, n=2**15, r=8, p=3, dklen=32, maxmem=64 * 1024**2
    )


def verify_password(password: str, salt: bytes, expected: bytes) -> bool:
    return hmac.compare_digest(derive_password(password, salt), expected)


def digest(value: str) -> str:
    return hashlib.sha256(value.encode()).hexdigest()
