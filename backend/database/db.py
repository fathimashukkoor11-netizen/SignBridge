"""SQLite connection handling.

We use Python's built-in sqlite3 module, so no extra library is needed.
One connection is opened per request, kept in Flask's `g` object, and closed
automatically when the request ends.
"""
import sqlite3
from pathlib import Path

from flask import current_app, g


def get_db():
    """Return this request's database connection, opening it the first time."""
    if "db" not in g:
        g.db = sqlite3.connect(current_app.config["DATABASE_PATH"])
        g.db.row_factory = sqlite3.Row  # rows behave like dictionaries
    return g.db


def close_db(_error=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db():
    """Create the tables from schema.sql if they do not exist yet."""
    schema = (Path(__file__).parent / "schema.sql").read_text(encoding="utf-8")
    db = get_db()
    db.executescript(schema)
    db.commit()


def init_app(app):
    """Called once from create_app(): prepares the file, the tables and the cleanup hook."""
    Path(app.config["DATABASE_PATH"]).parent.mkdir(parents=True, exist_ok=True)
    app.teardown_appcontext(close_db)
    with app.app_context():
        init_db()
