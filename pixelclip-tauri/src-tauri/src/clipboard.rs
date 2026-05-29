use arboard::Clipboard;
use chrono::Local;
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter};

/// Start clipboard listener in a background thread
/// Polls clipboard every 800ms and emits events when content changes
pub fn start_listener(app: AppHandle) {
    let mut clipboard = match Clipboard::new() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("[PixelClip] Failed to initialize clipboard: {}", e);
            return;
        }
    };

    let mut last_text: Option<String> = None;
    let mut last_image_hash: Option<u64> = None;

    loop {
        thread::sleep(Duration::from_millis(800));

        // Check if clipboard listening is enabled in settings
        if !is_listening_enabled(&app) {
            continue;
        }

        // Try reading text first
        match clipboard.get_text() {
            Ok(text) if !text.is_empty() => {
                if last_text.as_ref() != Some(&text) {
                    last_text = Some(text.clone());
                    let clip = create_clip_item("text", &text);
                    let _ = app.emit("clipboard-change", clip);
                }
            }
            _ => {
                // Try reading image
                match clipboard.get_image() {
                    Ok(image) => {
                        let hash = compute_image_hash(&image.bytes);
                        if last_image_hash != Some(hash) {
                            last_image_hash = Some(hash);
                            // Save image to temp file and emit
                            if let Ok(path) = save_image_to_temp(&image.bytes, image.width, image.height) {
                                let mut clip = create_clip_item("image", &path);
                                clip.image_url = Some(path);
                                let _ = app.emit("clipboard-change", clip);
                            }
                        }
                    }
                    Err(_) => {}
                }
            }
        }
    }
}

fn is_listening_enabled(app: &AppHandle) -> bool {
    // For simplicity, always return true; frontend controls via settings
    // In a full implementation, read from settings db
    true
}

fn compute_image_hash(bytes: &[u8]) -> u64 {
    use std::collections::hash_map::DefaultHasher;
    use std::hash::{Hash, Hasher};
    let mut hasher = DefaultHasher::new();
    bytes.hash(&mut hasher);
    hasher.finish()
}

fn save_image_to_temp(bytes: &[u8], width: usize, height: usize) -> Result<String, Box<dyn std::error::Error>> {
    let temp_dir = std::env::temp_dir().join("pixelclip");
    std::fs::create_dir_all(&temp_dir)?;

    let filename = format!("clipboard_{}.png", Local::now().timestamp_millis());
    let path = temp_dir.join(&filename);

    // Convert RGBA bytes to PNG using image crate (if available)
    // For now, save raw bytes as a simple approach
    // Note: This requires the `image` crate; if not available, skip image handling
    #[cfg(feature = "image_support")]
    {
        let img = image::RgbaImage::from_raw(width as u32, height as u32, bytes.to_vec())
            .ok_or("Failed to create image")?;
        img.save(&path)?;
    }

    // If image crate is not available, just store metadata
    #[cfg(not(feature = "image_support"))]
    {
        // Write a placeholder or skip
        std::fs::write(&path, format!("Image: {}x{}", width, height))?;
    }

    Ok(path.to_string_lossy().to_string())
}

#[derive(serde::Serialize, Clone)]
pub struct ClipboardClip {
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

fn create_clip_item(type_str: &str, content: &str) -> ClipboardClip {
    let now = Local::now();
    let time_str = format!("今天 {}", now.format("%H:%M"));
    let full_dt = now.format("%Y-%m-%d %H:%M:%S").to_string();

    let size_info = if type_str == "text" {
        Some(format!("{} 字", content.len()))
    } else if type_str == "image" {
        Some("图片".to_string())
    } else {
        Some("自动捕获".to_string())
    };

    let id = format!("auto-{}", now.timestamp_millis());

    ClipboardClip {
        id,
        r#type: type_str.to_string(),
        content: content.to_string(),
        title: None,
        subtitle: None,
        timestamp: time_str,
        full_date_time: full_dt,
        size_info,
        code_language: None,
        image_url: None,
        pinned: false,
        is_draft: false,
        is_deleted: false,
        deleted_at: None,
        remaining_days: None,
        content_hash: None,
        tags: None,
        ocr_text: None,
        source_app: Some("系统剪贴板".to_string()),
        device_id: Some("本机".to_string()),
    }
}
