use tauri::{Manager, RunEvent};

mod commands;
mod clipboard;
mod store;
mod tray;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            Some(vec!["--autostart"]),
        ))
        .plugin(tauri_plugin_sql::Builder::default().build())
        .setup(|app| {
            // Initialize SQLite database
            let db_path = store::init_db(app)?;
            println!("[PixelClip] Database initialized at: {}", db_path);

            // Setup system tray
            tray::setup_tray(app)?;

            // Start clipboard listener in background
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                clipboard::start_listener(handle);
            });

            // Register global shortcut: Cmd/Ctrl+Shift+V to toggle window
            #[cfg(desktop)]
            {
                let shortcut_handle = app.handle().clone();
                let _ = app.handle().plugin(
                    tauri_plugin_global_shortcut::Builder::new()
                        .with_handler(move |app, shortcut, event| {
                            if shortcut.matches_code(
                                tauri_plugin_global_shortcut::Code::KeyV,
                                tauri_plugin_global_shortcut::Modifiers::SHIFT | tauri_plugin_global_shortcut::Modifiers::SUPER,
                            ) && event.state == tauri_plugin_global_shortcut::ShortcutState::Pressed
                            {
                                toggle_main_window(app);
                            }
                        })
                        .build(),
                );
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_clips,
            commands::add_clip,
            commands::update_clip,
            commands::delete_clip,
            commands::restore_clip,
            commands::clear_trash,
            commands::get_settings,
            commands::update_settings,
            commands::write_clipboard_text,
            commands::read_clipboard_text,
            commands::get_db_path,
            commands::set_autostart,
            commands::is_autostart_enabled,
        ])
        .on_window_event(|window, event| {
            if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                // On close, hide window instead of quitting
                let _ = window.hide();
                api.prevent_close();
            }
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application")
        .run(|_app_handle, event| {
            if let RunEvent::ExitRequested { api, .. } = event {
                // Keep the event loop alive for tray icon
                api.prevent_exit();
            }
        });
}

/// Toggle main window visibility
fn toggle_main_window(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(true) {
            let _ = window.hide();
        } else {
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}
