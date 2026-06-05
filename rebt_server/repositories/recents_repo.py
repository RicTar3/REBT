import json

from ..database import get_db


def _row_to_recent(row):
    if row is None:
        return None
    return {
        "id": row["id"],
        "tool_id": row["tool_id"],
        "project_id": row["project_id"],
        "activity_type": row["activity_type"],
        "entity_type": row["entity_type"],
        "entity_id": row["entity_id"],
        "meta_payload": json.loads(row["meta_payload"]) if row["meta_payload"] else None,
        "created_at": row["created_at"],
    }


def list_recent_activity(user_id, activity_type=None, limit=8):
    params = [user_id]
    clauses = ["user_id = ?"]
    if activity_type:
        clauses.append("activity_type = ?")
        params.append(activity_type)

    rows = get_db().execute(
        f"""
        SELECT id, tool_id, project_id, activity_type, entity_type, entity_id, meta_payload, created_at
        FROM recent_activity
        WHERE {" AND ".join(clauses)}
        ORDER BY created_at DESC, id DESC
        LIMIT ?
        """,
        tuple(params + [limit]),
    ).fetchall()
    return [_row_to_recent(row) for row in rows]


def create_recent_activity(user_id, activity_data):
    db = get_db()
    if activity_data["activity_type"] == "open_tool" and activity_data.get("tool_id"):
        db.execute(
            """
            DELETE FROM recent_activity
            WHERE user_id = ? AND activity_type = ? AND tool_id = ?
            """,
            (user_id, activity_data["activity_type"], activity_data["tool_id"]),
        )

    cursor = db.execute(
        """
        INSERT INTO recent_activity (
            user_id,
            tool_id,
            project_id,
            activity_type,
            entity_type,
            entity_id,
            meta_payload
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            activity_data["tool_id"],
            activity_data["project_id"],
            activity_data["activity_type"],
            activity_data["entity_type"],
            activity_data["entity_id"],
            json.dumps(activity_data["meta_payload"]) if activity_data["meta_payload"] else None,
        ),
    )
    db.commit()
    row = db.execute(
        """
        SELECT id, tool_id, project_id, activity_type, entity_type, entity_id, meta_payload, created_at
        FROM recent_activity
        WHERE id = ?
        """,
        (cursor.lastrowid,),
    ).fetchone()
    return _row_to_recent(row)
