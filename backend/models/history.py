"""All SQL for the history table lives here. Routes never write SQL.

Every query uses ? placeholders and passes values separately. This is what
protects the app from SQL injection: user text is never pasted into the SQL string.
"""
from datetime import datetime, timezone

from backend.database.db import get_db


def _to_dict(row):
    return {key: row[key] for key in row.keys()}


def add_record(text, language, mode):
    created_at = datetime.now(timezone.utc).isoformat(timespec="seconds")
    db = get_db()
    cursor = db.execute(
        "INSERT INTO history (text, language, mode, created_at) VALUES (?, ?, ?, ?)",
        (text, language, mode, created_at),
    )
    db.commit()
    row = db.execute("SELECT * FROM history WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return _to_dict(row)


def list_records(limit=50):
    """Newest first."""
    rows = get_db().execute(
        "SELECT * FROM history ORDER BY id DESC LIMIT ?", (limit,)
    ).fetchall()
    return [_to_dict(row) for row in rows]


def count_records():
    return get_db().execute("SELECT COUNT(*) FROM history").fetchone()[0]


def delete_all():
    """Remove every record and return how many were removed."""
    db = get_db()
    cursor = db.execute("DELETE FROM history")
    db.commit()
    return cursor.rowcount
