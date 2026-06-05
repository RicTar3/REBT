from ..database import get_db


PROJECT_COLUMNS = """
    id,
    name,
    site_name,
    description,
    is_archived,
    created_at,
    updated_at
"""


def _row_to_project(row):
    if row is None:
        return None
    return {
        "id": row["id"],
        "name": row["name"],
        "site_name": row["site_name"],
        "description": row["description"],
        "is_archived": bool(row["is_archived"]),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def list_projects(user_id):
    rows = get_db().execute(
        f"""
        SELECT {PROJECT_COLUMNS}
        FROM projects
        WHERE user_id = ?
        ORDER BY updated_at DESC, id DESC
        """,
        (user_id,),
    ).fetchall()
    return [_row_to_project(row) for row in rows]


def get_project(user_id, project_id):
    row = get_db().execute(
        f"""
        SELECT {PROJECT_COLUMNS}
        FROM projects
        WHERE user_id = ? AND id = ?
        """,
        (user_id, project_id),
    ).fetchone()
    return _row_to_project(row)


def create_project(user_id, project_data):
    db = get_db()
    cursor = db.execute(
        """
        INSERT INTO projects (user_id, name, site_name, description, is_archived)
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            user_id,
            project_data["name"],
            project_data["site_name"],
            project_data["description"],
            int(project_data["is_archived"]),
        ),
    )
    db.commit()
    return get_project(user_id, cursor.lastrowid)


def update_project(user_id, project_id, updates):
    assignments = []
    values = []
    for field_name in ("name", "site_name", "description", "is_archived"):
        if field_name not in updates:
            continue
        assignments.append(f"{field_name} = ?")
        value = int(updates[field_name]) if field_name == "is_archived" else updates[field_name]
        values.append(value)

    if not assignments:
        return get_project(user_id, project_id)

    values.extend([user_id, project_id])
    get_db().execute(
        f"""
        UPDATE projects
        SET {", ".join(assignments)},
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ? AND id = ?
        """,
        tuple(values),
    )
    get_db().commit()
    return get_project(user_id, project_id)


def delete_project(user_id, project_id):
    cursor = get_db().execute(
        "DELETE FROM projects WHERE user_id = ? AND id = ?",
        (user_id, project_id),
    )
    get_db().commit()
    return cursor.rowcount > 0
