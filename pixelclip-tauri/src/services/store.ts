import {
  getClips,
  addClip,
  updateClip,
  deleteClip,
  restoreClip,
  clearTrash,
  getSettings,
  updateSettings,
  getDbPath,
} from "./tauri";
import type { ClipItem, AppSettings } from "./tauri";

export type { ClipItem, AppSettings };

// ===== Clips =====

export async function loadClips(): Promise<ClipItem[]> {
  try {
    return await getClips();
  } catch (e) {
    console.error("[Store] Failed to load clips:", e);
    return [];
  }
}

export async function saveClip(clip: ClipItem): Promise<void> {
  try {
    await addClip(clip);
  } catch (e) {
    console.error("[Store] Failed to save clip:", e);
    throw e;
  }
}

export async function saveClipUpdate(clip: ClipItem): Promise<void> {
  try {
    await updateClip(clip);
  } catch (e) {
    console.error("[Store] Failed to update clip:", e);
    throw e;
  }
}

export async function removeClip(id: string): Promise<void> {
  try {
    await deleteClip(id);
  } catch (e) {
    console.error("[Store] Failed to delete clip:", e);
    throw e;
  }
}

export async function restoreClipItem(id: string): Promise<void> {
  try {
    await restoreClip(id);
  } catch (e) {
    console.error("[Store] Failed to restore clip:", e);
    throw e;
  }
}

export async function emptyTrash(): Promise<void> {
  try {
    await clearTrash();
  } catch (e) {
    console.error("[Store] Failed to clear trash:", e);
    throw e;
  }
}

// ===== Settings =====

export async function loadSettings(): Promise<AppSettings> {
  try {
    return await getSettings();
  } catch (e) {
    console.error("[Store] Failed to load settings:", e);
    return getDefaultSettings();
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await updateSettings(settings);
  } catch (e) {
    console.error("[Store] Failed to save settings:", e);
    throw e;
  }
}

export async function getStoragePath(): Promise<string> {
  try {
    return await getDbPath();
  } catch (e) {
    console.error("[Store] Failed to get db path:", e);
    return "";
  }
}

function getDefaultSettings(): AppSettings {
  return {
    auto_start: false,
    storage_path: "",
    git_sync_url: "",
    hotkey: "Cmd+Shift+V",
    sync_interval: 30,
    server_url: "",
    enable_automatic_listen: true,
    dark_mode: false,
  };
}
