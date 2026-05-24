import { ClipItem, AppSettings } from '../types';

export const INITIAL_SETTINGS: AppSettings = {
  autoStart: true,
  storagePath: '/Users/creative/sketch_clips',
  gitSyncUrl: 'git@github.com:user/clips.git',
  hotkey: 'Cmd + Shift + V'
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
    isDeleted: false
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
    isDeleted: false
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
    isDeleted: false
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
    isDeleted: false
  },
  {
    id: 'pin-5',
    type: 'note',
    content: '记得在下午3点前提交设计稿！！！',
    timestamp: '本周一 09:00',
    fullDateTime: '2026-05-18 09:00:00',
    sizeInfo: '紧急',
    pinned: true,
    isDraft: false,
    isDeleted: false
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
    isDeleted: false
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
    isDeleted: false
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
    isDeleted: false
  },
  {
    id: 'hist-4',
    type: 'text',
    content: '"The details are not the details. They make the design." - Charles Eames',
    timestamp: '昨天 18:20',
    fullDateTime: '2026-05-23 18:20:00',
    sizeInfo: 'Charles Eames 名言',
    pinned: true, // Display pushpin styling
    isDraft: false,
    isDeleted: false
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
    isDeleted: false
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
    isDeleted: false
  },
  {
    id: 'draft-3',
    type: 'text',
    title: '会议纪要：Q3营销会议',
    content: `参会人：张三，李四，王五
核心议题：
- 上季度数据复盘：整体流量未达预期，转化率持平。
- Q3预算分配策略调整...`,
    timestamp: '3天前',
    fullDateTime: '2026-05-21 09:15:00',
    sizeInfo: '包含 1 张图片',
    pinned: false,
    isDraft: true,
    isDeleted: false
  },
  {
    id: 'draft-4',
    type: 'text',
    title: '未命名备忘录',
    content: '记得买牛奶。给猫预约疫苗打针。周五晚上有聚餐，不要忘了带准备好的礼物。',
    timestamp: '上周',
    fullDateTime: '2026-05-17 10:20:00',
    sizeInfo: '备忘录',
    pinned: false,
    isDraft: true,
    isDeleted: false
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
    remainingDays: 29
  },
  {
    id: 'trash-2',
    type: 'image',
    title: 'wireframe_sketch.png',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXu_hlKThvNaHboPBruUvpK2M_B997KEUtnDkjHsfzL9O86edS2K1w20cvVCFUT5Od9gd2nNlFFefZjc_UIbLvSTFvgjHBURofhn3NP_ivQLIGVuudRwfFSZwzZERw3vIajlpCQO_hosIUUYKB1WfHpQMPrgbuR1tIaz_0fuVTcFlU24q--9ep6_TNfCTa-ov7LSbhwM2a3DMtAoP24TYil-RRD5FiDN6ZnXWQKO0R4_QZyqTAASu0fYkYE5YTF3yHURmQ0PUq3-m00w',
    content: 'wireframe_sketch.png',
    timestamp: '上周',
    fullDateTime: '2026-05-15 14:12:00',
    pinned: false,
    isDraft: false,
    isDeleted: true,
    remainingDays: 12
  },
  {
    id: 'trash-3',
    type: 'link',
    title: 'Figma Design System',
    content: 'https://figma.com/file/brutalist-ui-kit-v2',
    timestamp: '15天前',
    fullDateTime: '2026-05-09 11:11:00',
    pinned: false,
    isDraft: false,
    isDeleted: true,
    remainingDays: 5
  },
  {
    id: 'trash-4',
    type: 'text',
    title: '会议纪要 (草稿)',
    content: `1. 确定下半年的设计方向：摒弃过度装饰，回归内容本身。
2. 引入“野兽派”风格元素，强调功能性和原始性。
3. 减少圆角使用，采用硬朗的线条和高对比度色彩。`,
    timestamp: '25天前',
    fullDateTime: '2026-04-29 18:22:00',
    pinned: false,
    isDraft: false,
    isDeleted: true,
    remainingDays: 1
  }
];
