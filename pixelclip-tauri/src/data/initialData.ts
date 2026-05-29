import { ClipItem, AppSettings } from '../types';

export const INITIAL_SETTINGS: AppSettings = {
  autoStart: true,
  storagePath: '/Users/creative/sketch_clips',
  gitSyncUrl: 'git@github.com:karl/pasteflow-data.git',
  hotkey: 'Cmd + Shift + V',
  // V2 syncing settings
  syncInterval: 10, // minutes
  serverUrl: 'ws://127.0.0.1:3000/sync/stream',
  enableAutomaticListen: true,
  darkMode: false
};

export const INITIAL_CLIPS: ClipItem[] = [
  // Pinned High Contrast Cards
  {
    id: 'pin-1',
    type: 'text',
    content: '设计系统不仅是UI组件的集合，更是品牌灵魂的载体。在这个项目中，我们尝试将“数字野兽派”与“手工素描”感结合，通过粗犷的线条、极致的黑白对比，以及去除了所有模糊阴影的直白表达，来传达一种专注、纯粹的创作状态。',
    timestamp: '今天 10:24',
    fullDateTime: '2026-05-24 10:24:12',
    sizeInfo: '118 字',
    pinned: true,
    isDraft: false,
    isDeleted: false,
    tags: ['Brutalism', 'UI规范', '品牌'],
    source_app: 'Notion',
    device_id: 'mac_studio',
    content_hash: '5e83c27e8a'
  },
  {
    id: 'pin-2',
    type: 'code',
    codeLanguage: 'CSS',
    content: `.sketch-card {
  border: 2px solid theme('colors.primary');
  box-shadow: 4px 4px 0 0 theme('colors.primary');
  transition: all 0.15s ease;
  background-color: theme('colors.surface');
}

.sketch-card:hover {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 0 theme('colors.primary');
}`,
    timestamp: '昨天 14:30',
    fullDateTime: '2026-05-23 14:30:00',
    sizeInfo: '10 Lines',
    pinned: true,
    isDraft: false,
    isDeleted: false,
    tags: ['CSS', '动画', '手绘卡片'],
    source_app: 'VS Code',
    device_id: 'mac_studio',
    content_hash: '9a22f30b91'
  },
  {
    id: 'pin-3',
    type: 'image',
    title: 'moodboard_v2_final.png',
    sizeInfo: '1.2 MB',
    content: 'moodboard_v2_final.png',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9DpgOsmIB-WNiHiv8XPZlwDQKorFKAYpRajR3GIHeeTLBF_6Oqs1A0dFGdvR0zpVVVIIFkmFHFEU3JPamEhrSZEes7liEHeEFayppocDU7NsX9OhwMu-1R59tnyNyicsJX8yQAQmLn_y87FAWeHy_r8NCJrv7RrtEHatiFJVImivJRkLlquKmoOb-9jj8OKkScC2WH0dv7TsukLQsvybjyD3m73QtDMe_U0TQ6Tz1JRK1QZFaTs--nHXsKO_8ZIFFroZj0vk4PBLr',
    timestamp: '前天 09:15',
    fullDateTime: '2026-05-22 09:15:22',
    pinned: true,
    isDraft: false,
    isDeleted: false,
    tags: ['灵感板', '图片', '设计稿'],
    ocr_text: 'PIXELFLOW RETRO WORKSPACE\nBOARD V2: DIGITAL BRUTALISM\nFONT PAIRING: JETBRANS MONO / INTER\nBORDER STROKE: 2PX SOLID BLACK\nDITHER SHADER ENABLED',
    source_app: 'Figma',
    device_id: 'mac_studio',
    content_hash: '2b44cb710a'
  },
  {
    id: 'pin-4',
    type: 'link',
    title: 'Tailwind CSS Documentation',
    subtitle: 'Rapidly build modern websites without ever leaving your HTML.',
    content: 'https://tailwindcss.com/docs',
    timestamp: '本周二 16:11',
    fullDateTime: '2026-05-19 16:11:00',
    pinned: true,
    isDraft: false,
    isDeleted: false,
    tags: ['Tailwind', '前端', '高频工具'],
    source_app: 'Chrome',
    device_id: 'macbook_pro',
    content_hash: 'ac381f9b22'
  },
  {
    id: 'pin-5',
    type: 'note',
    content: '记得在下午3点前提交设计稿给产品组长核件！！！',
    timestamp: '本周一 09:00',
    fullDateTime: '2026-05-18 09:00:00',
    sizeInfo: '紧急备忘',
    pinned: true,
    isDraft: false,
    isDeleted: false,
    tags: ['待办', '提醒'],
    source_app: '系统便签',
    device_id: 'karl_iphone',
    content_hash: '8f2b3117fe'
  },

  // Regular History Items
  {
    id: 'hist-1',
    type: 'code',
    codeLanguage: 'TypeScript',
    content: `const x = 10;
function calculateArea(radius) {
  return Math.PI * radius * radius;
}`,
    timestamp: '今天 12:30',
    fullDateTime: '2026-05-24 12:30:44',
    sizeInfo: '4 行',
    pinned: false,
    isDraft: false,
    isDeleted: false,
    tags: ['Math', 'TS', '算法'],
    source_app: 'Cursor',
    device_id: 'macbook_pro',
    content_hash: 'c83d210b42'
  },
  {
    id: 'hist-2',
    type: 'text',
    content: `会议记录：
1. 确认下季度 UI 设计规范（基于数字野兽派风格）。
2. 开发团队需在周三前提供 API 文档。
3. 下周一进行中期 Review。`,
    timestamp: '今天 11:15',
    fullDateTime: '2026-05-24 11:15:00',
    sizeInfo: '3 项决策',
    pinned: false,
    isDraft: false,
    isDeleted: false,
    tags: ['Meeting', '开发要事'],
    source_app: 'Slack',
    device_id: 'karl_iphone',
    content_hash: 'f0011e4f9b'
  },
  {
    id: 'hist-3',
    type: 'link',
    title: 'Figma Sketch Project v2',
    content: 'https://figma.com/design/sketch-board-project-v2',
    timestamp: '今天 09:42',
    fullDateTime: '2026-05-24 09:42:01',
    pinned: false,
    isDraft: false,
    isDeleted: false,
    tags: ['Figma', '协同', '工作流'],
    source_app: 'Figma',
    device_id: 'mac_studio',
    content_hash: '3d51cc001b'
  },
  {
    id: 'hist-4',
    type: 'text',
    content: '"The details are not the details. They make the design." - Charles Eames',
    timestamp: '昨天 18:20',
    fullDateTime: '2026-05-23 18:20:00',
    sizeInfo: 'Eames 名言',
    pinned: false,
    isDraft: false,
    isDeleted: false,
    tags: ['名言', '灵感'],
    source_app: 'Chrome',
    device_id: 'macbook_pro',
    content_hash: 'db99a710fe'
  },

  // Drafts Section
  {
    id: 'draft-1',
    type: 'text',
    title: '关于新产品的交互构思记录',
    content: `1. 首页需要减少视觉层级，采用单列瀑布流。
2. 导航栏考虑悬浮式FAB设计，而不是传统的底部固定栏。
3. 颜色方案：黑白为主，高亮色仅用于极少数操作按钮。
4. 需要补充一个手绘风格的图标库提案给设计团队...`,
    timestamp: '2小时前',
    fullDateTime: '2026-05-24 07:13:51',
    sizeInfo: '已自动保存',
    pinned: false,
    isDraft: true,
    isDeleted: false,
    tags: ['产品设计', '构思草稿'],
    source_app: 'PasteFlow',
    device_id: 'mac_studio',
    content_hash: '3e09d11cc5'
  },
  {
    id: 'draft-2',
    type: 'code',
    title: '无标题草稿 - 代码片段',
    codeLanguage: 'JavaScript',
    content: `function calculateOffset(el) {
  const rect = el.getBoundingClientRect();
  return {
    top: rect.top + window.scrollY,
    left: rect.left + window.scrollX
  };
}`,
    timestamp: '昨天 15:30',
    fullDateTime: '2026-05-23 15:30:00',
    sizeInfo: '代码段',
    pinned: false,
    isDraft: true,
    isDeleted: false,
    tags: ['DOM', '动画核对'],
    source_app: 'PasteFlow',
    device_id: 'mac_studio',
    content_hash: 'fc2a5b11eb'
  },

  // Recycle Bin Section
  {
    id: 'trash-1',
    type: 'code',
    codeLanguage: 'JavaScript',
    content: `function initializeBrutalism() {
    const canvas = document.getElementById('main-canvas');
    canvas.style.filter = 'contrast(150%) grayscale(100%)';
    console.log("Brutalism loaded.");
}`,
    timestamp: '4天前',
    fullDateTime: '2026-05-20 09:00:00',
    pinned: false,
    isDraft: false,
    isDeleted: true,
    remainingDays: 29,
    tags: ['废品', '淘汰代码'],
    source_app: 'VS Code',
    device_id: 'macbook_pro',
    content_hash: 'ff00199aa3'
  }
];
