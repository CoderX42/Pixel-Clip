import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

// ===== Invoke Commands =====

export async function getClips(): Promise<ClipItem[]> {
  return invoke("get_clips");
}

export async function addClip(clip: ClipItem): Promise<void> {
  return invoke("add_clip", { clip });
}

export async function updateClip(clip: ClipItem): Promise<void> {
  return invoke("update_clip", { clip });
}

export async function deleteClip(id: string): Promise<void> {
  return invoke("delete_clip", { id });
}

export async function restoreClip(id: string): Promise<void> {
  return invoke("restore_clip", { id });
}

export async function clearTrash(): Promise<void> {
  return invoke("clear_trash");
}

export async function getSettings(): Promise<AppSettings> {
  return invoke("get_settings");
}

export async function updateSettings(settings: AppSettings): Promise<void> {
  return invoke("update_settings", { settings });
}

export async function writeClipboardText(text: string): Promise<void> {
  return invoke("write_clipboard_text", { text });
}

export async function readClipboardText(): Promise<string> {
  return invoke("read_clipboard_text");
}

export async function getDbPath(): Promise<string> {
  return invoke("get_db_path");
}

export async function setAutostart(enabled: boolean): Promise<void> {
  return invoke("set_autostart", { enabled });
}

export async function isAutostartEnabled(): Promise<boolean> {
  return invoke("is_autostart_enabled");
}

// ===== Event Listeners =====

export async function onClipboardChange(
  callback: (clip: ClipItem) => void
): Promise<UnlistenFn> {
  return listen<ClipItem>("clipboard-change", (event) => {
    callback(event.payload);
  });
}

export async function onClipAdded(
  callback: () => void
): Promise<UnlistenFn> {
  return listen("clip-added", () => {
    callback();
  });
}

// ===== Types (mirroring Rust types) =====

export interface ClipItem {
  id: string;
  type: string;
  content: string;
  title?: string;
  subtitle?: string;
  timestamp: string;
  full_date_time: string;
  size_info?: string;
  code_language?: string;
  image_url?: string;
  pinned: boolean;
  is_draft: boolean;
  is_deleted: boolean;
  deleted_at?: string;
  remaining_days?: number;
  content_hash?: string;
  tags?: string;
  ocr_text?: string;
  source_app?: string;
  device_id?: string;
}

export interface AppSettings {
  auto_start: boolean;
  storage_path: string;
  git_sync_url: string;
  hotkey: string;
  sync_interval: number;
  server_url: string;
  enable_automatic_listen: boolean;
  dark_mode: boolean;
}
