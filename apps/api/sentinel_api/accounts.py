import argparse
import secrets
import sys
import uuid
from getpass import getpass
from pathlib import Path

from psycopg.errors import UniqueViolation

from .credentials import (
    MAX_PASSWORD,
    MIN_PASSWORD,
    derive_password,
    normalize_username,
    valid_username,
)
from .storage import connect_postgres


def migrate() -> None:
    migration = Path(__file__).with_name("migrations") / "001_accounts.sql"
    with connect_postgres() as connection:
        connection.execute("SELECT pg_advisory_xact_lock(48120401)")
        connection.execute(migration.read_text(encoding="utf-8"))


def create_user(username: str, password: str) -> None:
    username = normalize_username(username)
    if not valid_username(username):
        raise ValueError("Use 3–64 letters, digits, dots, underscores or hyphens.")
    if not MIN_PASSWORD <= len(password) <= MAX_PASSWORD:
        raise ValueError(f"Use a password of {MIN_PASSWORD}–{MAX_PASSWORD} characters.")

    salt = secrets.token_bytes(16)
    password_hash = derive_password(password, salt)
    try:
        with connect_postgres() as connection:
            connection.execute(
                "INSERT INTO local_accounts VALUES (%s, %s, %s, %s)",
                (uuid.uuid4(), username, salt, password_hash),
            )
    except UniqueViolation as error:
        raise ValueError("That username already exists.") from error


def main() -> None:
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("migrate")
    create = commands.add_parser("create-user")
    create.add_argument("username")
    create.add_argument("--password-stdin", action="store_true")
    args = parser.parse_args()

    if args.command == "migrate":
        migrate()
        return

    if args.password_stdin:
        password = sys.stdin.readline(MAX_PASSWORD + 2).removesuffix("\n")
    else:
        password = getpass("Local password: ")
        if password != getpass("Confirm password: "):
            parser.error("Passwords do not match.")
    try:
        create_user(args.username, password)
    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
