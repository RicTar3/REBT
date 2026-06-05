import json

from ..database import get_db


SCENARIO_COLUMNS = """
    id,
    project_id,
    tool_id,
    name,
    state_payload,
    context_signature,
    created_at,
    updated_at
"""


def _row_to_scenario(row):
    if row is None:
        return None
    return {
        "id": row["id"],
        "project_id": row["project_id"],
        "tool_id": row["tool_id"],
        "name": row["name"],
        "state_payload": json.loads(row["state_payload"]),
        "context_signature": row["context_signature"],
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def list_scenarios(user_id, filters=None):
    filters = filters or {}
    clauses = ["user_id = ?"]
    values = [user_id]

    if filters.get("tool_id"):
        clauses.append("tool_id = ?")
        values.append(filters["tool_id"])
    if filters.get("project_id") is not None:
        clauses.append("project_id = ?")
        values.append(filters["project_id"])

    limit = filters.get("limit") or 50
    rows = get_db().execute(
        f"""
        SELECT {SCENARIO_COLUMNS}
        FROM saved_scenarios
        WHERE {" AND ".join(clauses)}
        ORDER BY updated_at DESC, id DESC
        LIMIT ?
        """,
        tuple(values + [limit]),
    ).fetchall()
    return [_row_to_scenario(row) for row in rows]


def get_scenario(user_id, scenario_id):
    row = get_db().execute(
        f"""
        SELECT {SCENARIO_COLUMNS}
        FROM saved_scenarios
        WHERE user_id = ? AND id = ?
        """,
        (user_id, scenario_id),
    ).fetchone()
    return _row_to_scenario(row)


def create_scenario(user_id, scenario_data):
    db = get_db()
    cursor = db.execute(
        """
        INSERT INTO saved_scenarios (
            user_id,
            project_id,
            tool_id,
            name,
            state_payload,
            context_signature
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            scenario_data["project_id"],
            scenario_data["tool_id"],
            scenario_data["name"],
            json.dumps(scenario_data["state_payload"]),
            scenario_data["context_signature"],
        ),
    )
    db.commit()
    return get_scenario(user_id, cursor.lastrowid)


def update_scenario(user_id, scenario_id, updates):
    assignments = []
    values = []

    for field_name in ("project_id", "tool_id", "name", "context_signature"):
        if field_name not in updates:
            continue
        assignments.append(f"{field_name} = ?")
        values.append(updates[field_name])

    if "state_payload" in updates:
        assignments.append("state_payload = ?")
        values.append(json.dumps(updates["state_payload"]))

    if not assignments:
        return get_scenario(user_id, scenario_id)

    values.extend([user_id, scenario_id])
    get_db().execute(
        f"""
        UPDATE saved_scenarios
        SET {", ".join(assignments)},
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND id = ?
        """,
        tuple(values),
    )
    get_db().commit()
    return get_scenario(user_id, scenario_id)


def delete_scenario(user_id, scenario_id):
    cursor = get_db().execute(
        "DELETE FROM saved_scenarios WHERE user_id = ? AND id = ?",
        (user_id, scenario_id),
    )
    get_db().commit()
    return cursor.rowcount > 0
