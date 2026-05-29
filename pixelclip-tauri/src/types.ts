export type ClipType = 'text' | 'code' | 'image' | 'link' | 'note';

export interface ClipItem {
  id: string;
  type: ClipType;
  content: string;
  content_hash?: string; // SHA-256 equivalent for deduplication and FTS5 indexing
  title?: string;
  subtitle?: string;
  timestamp: string; // user-friendly relative timestamp, e.g., "10:24", "昨天 15:30"
  fullDateTime: string; // raw or formatted full timestamp
  sizeInfo?: string; // string representing size e.g., "118 字", "1.2 MB", "42 Lines"
  codeLanguage?: string; // e.g., "CSS", "TS", "HTML"
  imageUrl?: string; // standard retro geometry image or custom upload mock
  pinned: boolean;
  isDraft: boolean;
  isDeleted: boolean;
  deletedAt?: string; // ISO date string of when deleted
  remainingDays?: number; // mock calculation for recycle bin countdown (e.g., 29 days)
  tags?: string[]; // user tags
  ocr_text?: string; // OCR extracted text (for image types)
  source_app?: string; // origin source app parameter (e.g., VS Code, Chrome)
  device_id?: string; // originating device e.g. macbook, iphone
}

export interface DeviceProfile {
  id: string;
  name: string;
  platform: 'macos' | 'windows' | 'ios' | 'android';
  last_sync_at: string;
  isLocal?: boolean;
}

export interface SyncLog {
  id: string;
  time: string;
  type: 'info' | 'success' | 'warn' | 'error';
  message: string;
}

export interface ConflictRecord {
  id: string;
  localItem: ClipItem;
  remoteItem: ClipItem;
}

export interface AppSettings {
  autoStart: boolean;
  storagePath: string;
  gitSyncUrl: string;
  hotkey: string;
  // V2 syncing settings
  syncInterval: number;
  serverUrl: string;
  enableAutomaticListen: boolean;
  darkMode: boolean;
}

export type SidebarTab = 'history' | 'pinned' | 'drafts' | 'recycle' | 'syncHub';
