import json

from ..database import get_db


CALCULATION_COLUMNS = """
    id,
    project_id,
    tool_id,
    title,
    input_payload,
    result_payload,
    summary_text,
    is_pinned,
    created_at,
    updated_at
"""


def _row_to_calculation(row):
    if row is None:
        return None
    return {
        "id": row["id"],
        "project_id": row["project_id"],
        "tool_id": row["tool_id"],
        "title": row["title"],
        "input_payload": json.loads(row["input_payload"]),
        "result_payload": json.loads(row["result_payload"]),
        "summary_text": row["summary_text"],
        "is_pinned": bool(row["is_pinned"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def list_calculations(user_id, filters=None):
    filters = filters or {}
    clauses = ["user_id = ?"]
    values = [user_id]

    if filters.get("tool_id"):
        clauses.append("tool_id = ?")
        values.append(filters["tool_id"])
    if filters.get("project_id") is not None:
        clauses.append("project_id = ?")
        values.append(filters["project_id"])
    if filters.get("pinned") is not None:
        clauses.append("is_pinned = ?")
        values.append(int(filters["pinned"]))

    limit = filters.get("limit") or 50
    rows = get_db().execute(
        f"""
        SELECT {CALCULATION_COLUMNS}
        FROM saved_calculations
        WHERE {" AND ".join(clauses)}
        ORDER BY updated_at DESC, id DESC
        LIMIT ?
        """,
        tuple(values + [limit]),
    ).fetchall()
    return [_row_to_calculation(row) for row in rows]


def get_calculation(user_id, calculation_id):
    row = get_db().execute(
        f"""
        SELECT {CALCULATION_COLUMNS}
        FROM saved_calculations
        WHERE user_id = ? AND id = ?
        """,
        (user_id, calculation_id),
    ).fetchone()
    return _row_to_calculation(row)


def create_calculation(user_id, calculation_data):
    db = get_db()
    cursor = db.execute(
        """
        INSERT INTO saved_calculations (
            user_id,
            project_id,
            tool_id,
            title,
            input_payload,
            result_payload,
            summary_text,
            is_pinned
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            calculation_data["project_id"],
            calculation_data["tool_id"],
            calculation_data["title"],
            json.dumps(calculation_data["input_payload"]),
            json.dumps(calculation_data["result_payload"]),
            calculation_data["summary_text"],
            int(calculation_data["is_pinned"]),
        ),
    )
    db.commit()
    return get_calculation(user_id, cursor.lastrowid)


def update_calculation(user_id, calculation_id, updates):
    assignments = []
    values = []

    for field_name in (
        "project_id",
        "tool_id",
        "title",
        "summary_text",
        "is_pinned",
    ):
        if field_name not in updates:
            continue
        assignments.append(f"{field_name} = ?")
        value = int(updates[field_name]) if field_name == "is_pinned" else updates[field_name]
        values.append(value)

    if "input_payload" in updates:
        assignments.append("input_payload = ?")
        values.append(json.dumps(updates["input_payload"]))
    if "result_payload" in updates:
        assignments.append("result_payload = ?")
        values.append(json.dumps(updates["result_payload"]))

    if not assignments:
        return get_calculation(user_id, calculation_id)

    values.extend([user_id, calculation_id])
    get_db().execute(
        f"""
        UPDATE saved_calculations
        SET {", ".join(assignments)},
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND id = ?
        """,
        tuple(values),
    )
    get_db().commit()
    return get_calculation(user_id, calculation_id)


def delete_calculation(user_id, calculation_id):
    cursor = get_db().execute(
        "DELETE FROM saved_calculations WHERE user_id = ? AND id = ?",
        (user_id, calculation_id),
    )
    get_db().commit()
    return cursor.rowcount > 0
