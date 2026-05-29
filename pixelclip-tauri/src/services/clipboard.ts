import { writeClipboardText, readClipboardText } from "./tauri";

/**
 * Copy text to system clipboard via Tauri native API
 */
export async function copyToClipboard(text: string): Promise<void> {
  try {
    await writeClipboardText(text);
  } catch (e) {
    console.error("[Clipboard] Failed to write:", e);
    // Fallback to browser API
    try {
      await navigator.clipboard.writeText(text);
    } catch (fallbackErr) {
      console.error("[Clipboard] Fallback also failed:", fallbackErr);
      throw fallbackErr;
    }
  }
}

/**
 * Read text from system clipboard via Tauri native API
 */
export async function readFromClipboard(): Promise<string> {
  try {
    return await readClipboardText();
  } catch (e) {
    console.error("[Clipboard] Failed to read:", e);
    // Fallback to browser API
    try {
      return await navigator.clipboard.readText();
    } catch (fallbackErr) {
      console.error("[Clipboard] Fallback also failed:", fallbackErr);
      return "";
    }
  }
}
