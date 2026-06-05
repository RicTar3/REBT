import sqlite3
from pathlib import Path

from flask import current_app, g


DEFAULT_MIGRATIONS_DIR = Path(__file__).resolve().parent / "migrations"


def get_db():
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE"])
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
    return g.db


def close_db(_e=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def get_migrations_dir():
    configured = current_app.config.get("MIGRATIONS_DIR")
    return Path(configured) if configured else DEFAULT_MIGRATIONS_DIR


def ensure_schema_migrations_table(db):
    db.execute(
        """
        CREATE TABLE IF NOT EXISTS schema_migrations (
            version TEXT PRIMARY KEY,
            applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
        """
    )
    db.commit()


def get_applied_migrations(db):
    rows = db.execute("SELECT version FROM schema_migrations").fetchall()
    return {row["version"] for row in rows}


def apply_pending_migrations():
    db = get_db()
    ensure_schema_migrations_table(db)
    applied = get_applied_migrations(db)

    for migration_path in sorted(get_migrations_dir().glob("*.sql")):
        version = migration_path.stem
        if version in applied:
            continue

        script = migration_path.read_text(encoding="utf-8")
        db.executescript(script)
        db.execute("INSERT INTO schema_migrations (version) VALUES (?)", (version,))
        db.commit()


def init_db():
    apply_pending_migrations()


def register_database(app):
    app.config.setdefault("MIGRATIONS_DIR", str(DEFAULT_MIGRATIONS_DIR))
    app.teardown_appcontext(close_db)
    with app.app_context():
        init_db()
