use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State};
use std::sync::Mutex;

use crate::store;

/// Shared app state for database access
pub struct AppState {
    pub app_handle: Mutex<AppHandle>,
}

// ===== Types matching frontend =====

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ClipItem {
    pub id: String,
    pub r#type: String,
    pub content: String,
    pub title: Option<String>,
    pub subtitle: Option<String>,
    pub timestamp: String,
    pub full_date_time: String,
    pub size_info: Option<String>,
    pub code_language: Option<String>,
    pub image_url: Option<String>,
    pub pinned: bool,
    pub is_draft: bool,
    pub is_deleted: bool,
    pub deleted_at: Option<String>,
    pub remaining_days: Option<i32>,
    pub content_hash: Option<String>,
    pub tags: Option<String>,
    pub ocr_text: Option<String>,
    pub source_app: Option<String>,
    pub device_id: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AppSettings {
    pub auto_start: bool,
    pub storage_path: String,
    pub git_sync_url: String,
    pub hotkey: String,
    pub sync_interval: i32,
    pub server_url: String,
    pub enable_automatic_listen: bool,
    pub dark_mode: bool,
}

// ===== Clip Commands =====

#[tauri::command]
pub fn get_clips(app: AppHandle) -> Result<Vec<ClipItem>, String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    let mut stmt = conn
        .prepare(
            "SELECT id, type, content, title, subtitle, timestamp, full_date_time,
                    size_info, code_language, image_url, pinned, is_draft, is_deleted,
                    deleted_at, remaining_days, content_hash, tags, ocr_text, source_app, device_id
             FROM clips ORDER BY pinned DESC, timestamp DESC"
        )
        .map_err(|e| e.to_string())?;

    let clips = stmt
        .query_map([], |row| {
            Ok(ClipItem {
                id: row.get(0)?,
                r#type: row.get(1)?,
                content: row.get(2)?,
                title: row.get(3)?,
                subtitle: row.get(4)?,
                timestamp: row.get(5)?,
                full_date_time: row.get(6)?,
                size_info: row.get(7)?,
                code_language: row.get(8)?,
                image_url: row.get(9)?,
                pinned: row.get::<_, i32>(10)? != 0,
                is_draft: row.get::<_, i32>(11)? != 0,
                is_deleted: row.get::<_, i32>(12)? != 0,
                deleted_at: row.get(13)?,
                remaining_days: row.get(14)?,
                content_hash: row.get(15)?,
                tags: row.get(16)?,
                ocr_text: row.get(17)?,
                source_app: row.get(18)?,
                device_id: row.get(19)?,
            })
        })
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;

    Ok(clips)
}

#[tauri::command]
pub fn add_clip(app: AppHandle, clip: ClipItem) -> Result<(), String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    conn.execute(
        "INSERT INTO clips (id, type, content, title, subtitle, timestamp, full_date_time,
                           size_info, code_language, image_url, pinned, is_draft, is_deleted,
                           deleted_at, remaining_days, content_hash, tags, ocr_text, source_app, device_id)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)",
        [
            &clip.id,
            &clip.r#type,
            &clip.content,
            &clip.title.unwrap_or_default(),
            &clip.subtitle.unwrap_or_default(),
            &clip.timestamp,
            &clip.full_date_time,
            &clip.size_info.unwrap_or_default(),
            &clip.code_language.unwrap_or_default(),
            &clip.image_url.unwrap_or_default(),
            &(clip.pinned as i32).to_string(),
            &(clip.is_draft as i32).to_string(),
            &(clip.is_deleted as i32).to_string(),
            &clip.deleted_at.unwrap_or_default(),
            &clip.remaining_days.map(|v| v.to_string()).unwrap_or_default(),
            &clip.content_hash.unwrap_or_default(),
            &clip.tags.unwrap_or_default(),
            &clip.ocr_text.unwrap_or_default(),
            &clip.source_app.unwrap_or_default(),
            &clip.device_id.unwrap_or_default(),
        ],
    ).map_err(|e| e.to_string())?;

    // Emit event to notify frontend
    let _ = app.emit("clip-added", ());
    Ok(())
}

#[tauri::command]
pub fn update_clip(app: AppHandle, clip: ClipItem) -> Result<(), String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE clips SET
            type = ?2, content = ?3, title = ?4, subtitle = ?5, timestamp = ?6,
            full_date_time = ?7, size_info = ?8, code_language = ?9, image_url = ?10,
            pinned = ?11, is_draft = ?12, is_deleted = ?13, deleted_at = ?14,
            remaining_days = ?15, content_hash = ?16, tags = ?17, ocr_text = ?18,
            source_app = ?19, device_id = ?20
         WHERE id = ?1",
        [
            &clip.id,
            &clip.r#type,
            &clip.content,
            &clip.title.unwrap_or_default(),
            &clip.subtitle.unwrap_or_default(),
            &clip.timestamp,
            &clip.full_date_time,
            &clip.size_info.unwrap_or_default(),
            &clip.code_language.unwrap_or_default(),
            &clip.image_url.unwrap_or_default(),
            &(clip.pinned as i32).to_string(),
            &(clip.is_draft as i32).to_string(),
            &(clip.is_deleted as i32).to_string(),
            &clip.deleted_at.unwrap_or_default(),
            &clip.remaining_days.map(|v| v.to_string()).unwrap_or_default(),
            &clip.content_hash.unwrap_or_default(),
            &clip.tags.unwrap_or_default(),
            &clip.ocr_text.unwrap_or_default(),
            &clip.source_app.unwrap_or_default(),
            &clip.device_id.unwrap_or_default(),
        ],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn delete_clip(app: AppHandle, id: String) -> Result<(), String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE clips SET is_deleted = 1, deleted_at = ?2, remaining_days = 30 WHERE id = ?1",
        [&id, &chrono::Local::now().to_rfc3339()],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn restore_clip(app: AppHandle, id: String) -> Result<(), String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    conn.execute(
        "UPDATE clips SET is_deleted = 0, deleted_at = NULL, remaining_days = NULL WHERE id = ?1",
        [&id],
    ).map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn clear_trash(app: AppHandle) -> Result<(), String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    conn.execute("DELETE FROM clips WHERE is_deleted = 1", [])
        .map_err(|e| e.to_string())?;
    Ok(())
}

// ===== Settings Commands =====

#[tauri::command]
pub fn get_settings(app: AppHandle) -> Result<AppSettings, String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    let mut stmt = conn.prepare("SELECT key, value FROM settings")
        .map_err(|e| e.to_string())?;

    let mut settings = AppSettings {
        auto_start: false,
        storage_path: String::new(),
        git_sync_url: String::new(),
        hotkey: "Cmd+Shift+V".to_string(),
        sync_interval: 30,
        server_url: String::new(),
        enable_automatic_listen: true,
        dark_mode: false,
    };

    let rows = stmt.query_map([], |row| {
        Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
    }).map_err(|e| e.to_string())?;

    for row in rows {
        let (key, value) = row.map_err(|e| e.to_string())?;
        match key.as_str() {
            "auto_start" => settings.auto_start = value == "true",
            "storage_path" => settings.storage_path = value,
            "git_sync_url" => settings.git_sync_url = value,
            "hotkey" => settings.hotkey = value,
            "sync_interval" => settings.sync_interval = value.parse().unwrap_or(30),
            "server_url" => settings.server_url = value,
            "enable_automatic_listen" => settings.enable_automatic_listen = value == "true",
            "dark_mode" => settings.dark_mode = value == "true",
            _ => {}
        }
    }

    Ok(settings)
}

#[tauri::command]
pub fn update_settings(app: AppHandle, settings: AppSettings) -> Result<(), String> {
    let conn = store::get_conn(&app).map_err(|e| e.to_string())?;
    let pairs = [
        ("auto_start", settings.auto_start.to_string()),
        ("storage_path", settings.storage_path.clone()),
        ("git_sync_url", settings.git_sync_url.clone()),
        ("hotkey", settings.hotkey.clone()),
        ("sync_interval", settings.sync_interval.to_string()),
        ("server_url", settings.server_url.clone()),
        ("enable_automatic_listen", settings.enable_automatic_listen.to_string()),
        ("dark_mode", settings.dark_mode.to_string()),
    ];

    for (key, value) in &pairs {
        conn.execute(
            "INSERT INTO settings (key, value) VALUES (?1, ?2)
             ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            [key, value],
        ).map_err(|e| e.to_string())?;
    }

    // Apply autostart setting
    let _ = set_autostart(app.clone(), settings.auto_start);

    Ok(())
}

// ===== Clipboard Commands =====

#[tauri::command]
pub fn write_clipboard_text(app: AppHandle, text: String) -> Result<(), String> {
    use tauri_plugin_clipboard_manager::ClipboardExt;
    app.clipboard().write_text(text).map_err(|e| e.to_string())
}

#[tauri::command]
pub fn read_clipboard_text(app: AppHandle) -> Result<String, String> {
    use tauri_plugin_clipboard_manager::ClipboardExt;
    app.clipboard().read_text().map_err(|e| e.to_string())
}

// ===== Utility Commands =====

#[tauri::command]
pub fn get_db_path(app: AppHandle) -> Result<String, String> {
    Ok(store::get_db_path(&app).to_string_lossy().to_string())
}

#[tauri::command]
pub fn set_autostart(app: AppHandle, enabled: bool) -> Result<(), String> {
    use tauri_plugin_autostart::ManagerExt;
    let autostart_manager = app.autolaunch();
    if enabled {
        autostart_manager.enable().map_err(|e| e.to_string())?;
    } else {
        autostart_manager.disable().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
pub fn is_autostart_enabled(app: AppHandle) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;
    app.autolaunch().is_enabled().map_err(|e| e.to_string())
}
