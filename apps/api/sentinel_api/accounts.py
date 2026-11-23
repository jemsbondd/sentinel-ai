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
    migrations = Path(__file__).with_name("migrations")
    with connect_postgres() as connection:
        connection.execute("SELECT pg_advisory_xact_lock(48120401)")
        for migration in sorted(migrations.glob("*.sql")):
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


def assign_membership(slug: str, username: str, role: str) -> None:
    if not valid_username(slug):
        raise ValueError("Invalid organization slug.")
    with connect_postgres() as connection:
        account = connection.execute(
            "SELECT id FROM local_accounts WHERE username = %s",
            (normalize_username(username),),
        ).fetchone()
        if not account:
            raise ValueError("Account does not exist.")
        org = connection.execute(
            """INSERT INTO organizations VALUES (%s, %s)
               ON CONFLICT (slug) DO UPDATE SET slug = EXCLUDED.slug RETURNING id""",
            (uuid.uuid4(), slug),
        ).fetchone()
        result = connection.execute(
            """INSERT INTO memberships VALUES (%s, %s, %s)
               ON CONFLICT (account_id) DO UPDATE SET role = EXCLUDED.role
               WHERE memberships.org_id = EXCLUDED.org_id""",
            (account[0], org[0], role),
        )
        if result.rowcount != 1:
            raise ValueError("Account already belongs to another organization.")


def main() -> None:
    parser = argparse.ArgumentParser()
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("migrate")
    create = commands.add_parser("create-user")
    create.add_argument("username")
    create.add_argument("--password-stdin", action="store_true")
    membership = commands.add_parser("assign-membership")
    membership.add_argument("slug")
    membership.add_argument("username")
    membership.add_argument("role", choices=("admin", "viewer"))
    args = parser.parse_args()

    if args.command == "migrate":
        migrate()
        return

    if args.command == "assign-membership":
        try:
            assign_membership(args.slug, args.username, args.role)
        except ValueError as error:
            parser.error(str(error))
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
