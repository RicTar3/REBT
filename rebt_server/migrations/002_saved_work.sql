CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    site_name TEXT,
    description TEXT,
    is_archived INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_user_updated ON projects(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS saved_calculations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    project_id INTEGER,
    tool_id TEXT NOT NULL,
    title TEXT NOT NULL,
    input_payload TEXT NOT NULL,
    result_payload TEXT NOT NULL,
    summary_text TEXT,
    is_pinned INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_calculations_user_id ON saved_calculations(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_calculations_project_id ON saved_calculations(project_id);
CREATE INDEX IF NOT EXISTS idx_saved_calculations_tool_id ON saved_calculations(tool_id);
CREATE INDEX IF NOT EXISTS idx_saved_calculations_user_updated
    ON saved_calculations(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS saved_scenarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    project_id INTEGER,
    tool_id TEXT NOT NULL,
    name TEXT NOT NULL,
    state_payload TEXT NOT NULL,
    context_signature TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_saved_scenarios_user_id ON saved_scenarios(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_scenarios_project_id ON saved_scenarios(project_id);
CREATE INDEX IF NOT EXISTS idx_saved_scenarios_tool_id ON saved_scenarios(tool_id);
CREATE INDEX IF NOT EXISTS idx_saved_scenarios_user_updated
    ON saved_scenarios(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS favorite_tools (
    user_id INTEGER NOT NULL,
    tool_id TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, tool_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_favorite_tools_user_sort
    ON favorite_tools(user_id, sort_order ASC, created_at ASC);

CREATE TABLE IF NOT EXISTS recent_activity (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    tool_id TEXT,
    project_id INTEGER,
    activity_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id INTEGER,
    meta_payload TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_recent_activity_user_created
    ON recent_activity(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recent_activity_user_tool
    ON recent_activity(user_id, tool_id, created_at DESC);
