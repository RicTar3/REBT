from ..database import get_db


def _row_to_favorite(row):
    if row is None:
        return None
    return {
        "tool_id": row["tool_id"],
        "sort_order": row["sort_order"],
        "created_at": row["created_at"],
    }


def list_favorite_tools(user_id):
    rows = get_db().execute(
        """
        SELECT tool_id, sort_order, created_at
        FROM favorite_tools
        WHERE user_id = ?
        ORDER BY sort_order ASC, created_at DESC, tool_id ASC
        """,
        (user_id,),
    ).fetchall()
    return [_row_to_favorite(row) for row in rows]


def upsert_favorite_tool(user_id, tool_id, sort_order=0):
    get_db().execute(
        """
        INSERT INTO favorite_tools (user_id, tool_id, sort_order)
        VALUES (?, ?, ?)
        ON CONFLICT(user_id, tool_id)
        DO UPDATE SET sort_order = excluded.sort_order
        """,
        (user_id, tool_id, sort_order),
    )
    get_db().commit()
    row = get_db().execute(
        """
        SELECT tool_id, sort_order, created_at
        FROM favorite_tools
        WHERE user_id = ? AND tool_id = ?
        """,
        (user_id, tool_id),
    ).fetchone()
    return _row_to_favorite(row)


def delete_favorite_tool(user_id, tool_id):
    cursor = get_db().execute(
        "DELETE FROM favorite_tools WHERE user_id = ? AND tool_id = ?",
        (user_id, tool_id),
    )
    get_db().commit()
    return cursor.rowcount > 0
