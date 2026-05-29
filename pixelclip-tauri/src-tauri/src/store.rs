use rusqlite::{Connection, Result as SqlResult};
use serde_json::Value;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

/// Get the database path in the app's data directory
pub fn get_db_path(app: &AppHandle) -> PathBuf {
    let app_dir = app.path().app_data_dir().unwrap_or_else(|_| {
        std::env::temp_dir().join("pixelclip")
    });
    std::fs::create_dir_all(&app_dir).ok();
    app_dir.join("pixelclip.db")
}

/// Initialize SQLite database and create tables
pub fn init_db(app: &AppHandle) -> SqlResult<String> {
    let db_path = get_db_path(app);
    let conn = Connection::open(&db_path)?;

    // Clips table
    conn.execute(
        "CREATE TABLE IF NOT EXISTS clips (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL,
            content TEXT NOT NULL,
            title TEXT,
            subtitle TEXT,
            timestamp TEXT NOT NULL,
            full_date_time TEXT NOT NULL,
            size_info TEXT,
            code_language TEXT,
            image_url TEXT,
            pinned INTEGER DEFAULT 0,
            is_draft INTEGER DEFAULT 0,
            is_deleted INTEGER DEFAULT 0,
            deleted_at TEXT,
            remaining_days INTEGER,
            content_hash TEXT,
            tags TEXT,
            ocr_text TEXT,
            source_app TEXT,
            device_id TEXT
        )",
        [],
    )?;

    // Settings table (single row, key-value)
    conn.execute(
        "CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        )",
        [],
    )?;

    // Insert default settings if none exist
    let default_settings = [
        ("auto_start", "false"),
        ("storage_path", db_path.to_str().unwrap_or("")),
        ("git_sync_url", ""),
        ("hotkey", "Cmd+Shift+V"),
        ("sync_interval", "30"),
        ("server_url", ""),
        ("enable_automatic_listen", "true"),
        ("dark_mode", "false"),
    ];

    for (key, value) in &default_settings {
        conn.execute(
            "INSERT OR IGNORE INTO settings (key, value) VALUES (?1, ?2)",
            [key, value],
        )?;
    }

    Ok(db_path.to_string_lossy().to_string())
}

/// Get a database connection
pub fn get_conn(app: &AppHandle) -> SqlResult<Connection> {
    let db_path = get_db_path(app);
    Connection::open(db_path)
}
