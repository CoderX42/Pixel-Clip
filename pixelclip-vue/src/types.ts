export type ClipType = 'text' | 'code' | 'image' | 'link' | 'note';

export interface ClipItem {
  id: string;
  type: ClipType;
  content: string;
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
}

export interface AppSettings {
  autoStart: boolean;
  storagePath: string;
  gitSyncUrl: string;
  hotkey: string;
}

export type SidebarTab = 'history' | 'pinned' | 'drafts' | 'recycle';
