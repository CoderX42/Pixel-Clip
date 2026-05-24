<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { ClipItem, AppSettings, SidebarTab, ClipType } from './types';
import { INITIAL_CLIPS, INITIAL_SETTINGS } from './data/initialData';
import SettingsModal from './components/SettingsModal.vue';
import ClipboardCard from './components/ClipboardCard.vue';
import AddClipWidget from './components/AddClipWidget.vue';
import DraftsWorkspace from './components/DraftsWorkspace.vue';
import SyncHub from './components/SyncHub.vue';
import { 
  Clipboard, 
  History, 
  Pin, 
  FileEdit, 
  Trash2, 
  Settings, 
  Sun, 
  Moon, 
  Search, 
  LayoutList, 
  LayoutGrid, 
  Columns3, 
  Image as ImageIcon,
  AlertTriangle,
  RotateCcw,
  Menu,
  X,
  Network
} from 'lucide-vue-next';

// 1. Core Reactive States loaded with localStorage fallback
const clips = ref<ClipItem[]>(INITIAL_CLIPS);
const savedClips = localStorage.getItem('pixelclip_clips');
if (savedClips) {
  try {
    clips.value = JSON.parse(savedClips);
  } catch (e) {
    console.error(e);
  }
}

const settings = ref<AppSettings>(INITIAL_SETTINGS);
const savedSettings = localStorage.getItem('pixelclip_settings');
if (savedSettings) {
  try {
    settings.value = JSON.parse(savedSettings);
  } catch (e) {
    console.error(e);
  }
}

const isDarkMode = ref<boolean>(false);
const savedDarkMode = localStorage.getItem('pixelclip_dark_mode');
if (savedDarkMode) {
  isDarkMode.value = savedDarkMode === 'true';
}

// 2. Secondary layout & interaction states
const activeTab = ref<SidebarTab>('history');
const searchQuery = ref('');
const layoutMode = ref<'list' | 'grid' | 'column' | 'gallery'>('list');
const selectedSubCategory = ref<string>('all');
const isSettingsOpen = ref(false);
const mobileMenuOpen = ref(false);
const toastMessage = ref<string | null>(null);

// 3. LocalStorage persistence watch loops
watch(clips, (newVal) => {
  localStorage.setItem('pixelclip_clips', JSON.stringify(newVal));
}, { deep: true });

watch(settings, (newVal) => {
  localStorage.setItem('pixelclip_settings', JSON.stringify(newVal));
}, { deep: true });

watch(isDarkMode, (newVal) => {
  localStorage.setItem('pixelclip_dark_mode', newVal.toString());
  if (newVal) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}, { immediate: true });

// 4. Toast helper
const triggerToast = (msg: string) => {
  toastMessage.value = msg;
  setTimeout(() => {
    if (toastMessage.value === msg) {
      toastMessage.value = null;
    }
  }, 3000);
};

// 5. Simulated System Clipboard trigger
const handleCopyToClipboard = (content: string) => {
  navigator.clipboard.writeText(content)
    .then(() => {
      triggerToast("🚀 已复制到系统剪切板！");
    })
    .catch((err) => {
      console.error("Copy failed: ", err);
      triggerToast("⚠️ 写入剪切板失败，请重试");
    });
};

// 6. Action Functions for custom clips
const handleAddClip = (
  type: ClipType, 
  content: string, 
  extra?: { 
    title?: string; 
    subtitle?: string; 
    codeLanguage?: string;
    tags?: string[];
    source_app?: string;
    device_id?: string;
    ocr_text?: string;
  }
) => {
  const timeStr = '今天 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const newId = `manual-${Date.now()}`;
  const dHash = Math.random().toString(16).substring(2, 8);
  
  // Character size calculations
  const sizeInfo = type === 'text' 
    ? `${content.length} 字` 
    : type === 'code' 
    ? `${content.split('\n').length} 行` 
    : '手动录入';

  const newClip: ClipItem = {
    id: newId,
    type,
    content,
    title: extra?.title,
    subtitle: extra?.subtitle,
    codeLanguage: extra?.codeLanguage,
    timestamp: timeStr,
    fullDateTime: new Date().toLocaleString('zh-CN'),
    sizeInfo,
    pinned: false,
    isDraft: false,
    isDeleted: false,
    tags: extra?.tags,
    source_app: extra?.source_app || 'System',
    device_id: extra?.device_id || 'mac_studio',
    ocr_text: extra?.ocr_text,
    content_hash: dHash
  };

  clips.value = [newClip, ...clips.value];
  triggerToast("✨ 新剪贴载入内存中！");
};

// V2 Sync & Tag helpers
const handleSimulateMobileClip = (simulatedClip: ClipItem) => {
  clips.value = [simulatedClip, ...clips.value];
};

const handleUpdateClip = (id: string, updatedFields: Partial<ClipItem>) => {
  clips.value = clips.value.map(c => c.id === id ? { ...c, ...updatedFields } : c);
};

const filterByTag = (tag: string) => {
  searchQuery.value = tag;
  activeTab.value = 'history';
  triggerToast(`🔍 FTS5 目录索引：正在快速搜寻含有 #${tag} 标签的物料`);
};


const handleTogglePin = (id: string) => {
  clips.value = clips.value.map(c => {
    if (c.id === id) {
      const nextState = !c.pinned;
      triggerToast(nextState ? "📌 已置顶至最前" : "📍 已取消常驻置顶");
      return { ...c, pinned: nextState };
    }
    return c;
  });
};

const handleDeleteClip = (id: string) => {
  clips.value = clips.value.map(c => {
    if (c.id === id) {
      if (c.isDeleted) {
        // Prepare for full removal
        return null;
      } else {
        triggerToast(c.isDraft ? "🗑️ 草稿已移入回收站" : "🗑️ 剪切数据已丢进回收站");
        return { 
          ...c, 
          isDeleted: true, 
          deletedAt: new Date().toISOString(),
          remainingDays: 30 
        };
      }
    }
    return c;
  }).filter((x): x is ClipItem => x !== null);
};

const handleRestoreClip = (id: string) => {
  clips.value = clips.value.map(c => {
    if (c.id === id) {
      triggerToast("♻️ 记录被完美还原至历史");
      return { ...c, isDeleted: false, remainingDays: undefined, deletedAt: undefined };
    }
    return c;
  });
};

const handleClearTrash = () => {
  clips.value = clips.value.filter(c => !c.isDeleted);
  triggerToast("🔥 回收站已彻底被粉碎清空！");
};

const handleRestoreAllTrash = () => {
  clips.value = clips.value.map(c => c.isDeleted ? { ...c, isDeleted: false, remainingDays: undefined } : c);
  triggerToast("♻️ 成功一键还原回收站内所有素材！");
};

// 7. Draft workspaces triggers
const handleAddDraft = (title: string, content: string) => {
  const timeStr = '今天 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const newId = `draft-${Date.now()}`;
  const newDraft: ClipItem = {
    id: newId,
    type: 'text',
    title,
    content,
    timestamp: timeStr,
    fullDateTime: new Date().toLocaleString(),
    sizeInfo: `${content.length} 字`,
    pinned: false,
    isDraft: true,
    isDeleted: false
  };

  clips.value = [newDraft, ...clips.value];
  triggerToast("📝 添加空草稿成功，随时保存");
};

const handleUpdateDraft = (id: string, updates: Partial<ClipItem>) => {
  clips.value = clips.value.map(c => c.id === id ? { ...c, ...updates } : c);
};

const handleClearAllDatabase = () => {
  clips.value = [];
  triggerToast("💀 本地浏览器缓存全部抹除完毕！");
};

// 8. Computed filtered assets
const displayedClips = computed(() => {
  return clips.value.filter(c => {
    // Filter by main tabs
    if (activeTab.value === 'history') {
      if (c.isDeleted || c.isDraft) return false;
    } else if (activeTab.value === 'pinned') {
      if (c.isDeleted || c.isDraft || !c.pinned) return false;
    } else if (activeTab.value === 'drafts') {
      if (!c.isDraft || c.isDeleted) return false;
    } else if (activeTab.value === 'recycle') {
      if (!c.isDeleted) return false;
    } else if (activeTab.value === 'syncHub') {
      return false; // SyncHub custom layout handles its own nodes rendering
    }

    // Filter subcategories in history
    if (activeTab.value === 'history' && selectedSubCategory.value !== 'all') {
      if (c.type !== selectedSubCategory.value) return false;
    }

    // Filter by search query (FTS5 SQLite emulation)
    if (searchQuery.value.trim() !== '') {
      const q = searchQuery.value.toLowerCase();
      const contentMatch = c.content.toLowerCase().includes(q);
      const titleMatch = c.title ? c.title.toLowerCase().includes(q) : false;
      const codeLangMatch = c.codeLanguage ? c.codeLanguage.toLowerCase().includes(q) : false;
      const originMatch = c.source_app ? c.source_app.toLowerCase().includes(q) : false;
      const ocrMatch = c.ocr_text ? c.ocr_text.toLowerCase().includes(q) : false;
      const devMatch = c.device_id ? c.device_id.toLowerCase().includes(q) : false;
      const tagMatch = c.tags ? c.tags.some(tag => tag.toLowerCase().includes(q)) : false;
      return contentMatch || titleMatch || codeLangMatch || originMatch || ocrMatch || tagMatch || devMatch;
    }

    return true;
  });
});

// 9. Statistics counts for sidebar badge values
const activeHistoryCount = computed(() => clips.value.filter(c => !c.isDeleted && !c.isDraft).length);
const pinnedCount = computed(() => clips.value.filter(c => !c.isDeleted && !c.isDraft && c.pinned).length);
const draftsCount = computed(() => clips.value.filter(c => c.isDraft && !c.isDeleted).length);
const trashCount = computed(() => clips.value.filter(c => c.isDeleted).length);

// Main menu item configurations
const sidebarTabs = computed(() => [
  { id: 'history' as SidebarTab, label: '历史记录', count: activeHistoryCount.value, icon: History },
  { id: 'pinned' as SidebarTab, label: '置顶常驻', count: pinnedCount.value, icon: Pin },
  { id: 'drafts' as SidebarTab, label: '草稿管家', count: draftsCount.value, icon: FileEdit },
  { id: 'recycle' as SidebarTab, label: '回收弃站', count: trashCount.value, icon: Trash2 },
  { id: 'syncHub' as SidebarTab, label: '多端同步 Hub', count: 4, icon: Network },
]);
</script>

<template>
  <div 
    class="min-h-screen w-full transition-colors duration-150 relative"
    :class="[
      isDarkMode ? 'dark dither-bg-dark bg-black text-white' : 'dither-bg-light bg-neutral-100 text-black'
    ]"
  >
    
    <!-- Toast Message Hub -->
    <Transition name="toast">
      <div 
        v-if="toastMessage"
        class="fixed top-4 left-1/2 -translate-x-1/2 z-[200] border-4 p-4 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-3 shadow-[4px_4px_0_0_#000000]"
        :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' : 'bg-white border-black text-black'"
      >
        {{ toastMessage }}
      </div>
    </Transition>

    <div class="max-w-[1600px] mx-auto min-h-screen flex flex-col md:flex-row items-stretch p-4 md:p-6 lg:p-8 gap-6">
      
      <!-- SIDEBAR NAVIGATION PANEL -->
      <aside 
        class="md:w-72 shrink-0 border-4 border-black flex flex-col justify-between transition-colors relative shadow-[6px_6px_0_0_#000000]"
        :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[6px_6px_0_0_white]' : 'bg-white border-black text-black'"
      >
        <div>
          <!-- Sidebar Logo Header -->
          <div class="p-6 border-b-4 border-black flex items-center justify-between" :class="isDarkMode ? 'border-white' : 'border-black'">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 border-2 border-black dark:border-white bg-black dark:bg-white flex items-center justify-center text-white dark:text-black">
                <Clipboard class="w-5 h-5" />
              </div>
              <div>
                <h1 class="text-lg font-mono font-extrabold tracking-tight leading-none">PasteFlow</h1>
                <p class="text-[9px] font-mono opacity-65 font-bold uppercase tracking-wider mt-1.5">多端智能同步剪贴板 v2.0</p>
              </div>
            </div>

            <!-- Mobile menu trigger -->
            <button 
              type="button"
              @click="mobileMenuOpen = !mobileMenuOpen"
              class="md:hidden border-2 p-1.5 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black cursor-pointer bg-transparent"
              title="展开选单"
            >
              <X v-if="mobileMenuOpen" class="w-4 h-4" />
              <Menu v-else class="w-4 h-4" />
            </button>
          </div>

          <!-- Sidebar Tabs Selector -->
          <nav 
            class="flex-col gap-2 py-6 md:flex"
            :class="mobileMenuOpen ? 'flex' : 'hidden md:flex'"
          >
            <button
              v-for="tab in sidebarTabs"
              :key="tab.id"
              @click="activeTab = tab.id; mobileMenuOpen = false"
              class="relative flex items-center justify-between py-3 px-4 font-mono font-bold text-xs uppercase tracking-wider mx-[5%] w-[90%] transition-colors duration-150 cursor-pointer"
              :class="[
                activeTab === tab.id 
                  ? 'bg-black text-white dark:bg-white dark:text-black' 
                  : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              ]"
            >
              <div class="flex items-center gap-3">
                <component :is="tab.icon" class="w-4.5 h-4.5" />
                <span>{{ tab.label }}</span>
              </div>
              <span 
                class="px-2 py-0.5 border text-[10px]"
                :class="[
                  activeTab === tab.id
                    ? 'border-white text-white dark:border-black dark:text-black' 
                    : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                ]"
              >
                {{ tab.count }}
              </span>
            </button>
          </nav>
        </div>

        <!-- Sidebar Footer Controls -->
        <div 
          class="p-4 border-t-4 border-black flex flex-col gap-3"
          :class="[
            isDarkMode ? 'border-white' : 'border-black',
            mobileMenuOpen ? 'flex' : 'hidden md:flex'
          ]"
        >
          <div class="grid grid-cols-2 gap-2">
            <!-- Theme selectors -->
            <button
              type="button"
              @click="isDarkMode = false"
              class="py-2 text-[10px] font-mono font-bold border-2 flex items-center justify-center gap-1 hover:bg-black hover:text-white transition-colors cursor-pointer bg-transparent"
              :class="[!isDarkMode ? 'bg-black text-white border-black' : 'border-neutral-700 text-neutral-400']"
            >
              <Sun class="w-3.5 h-3.5" />
              浅色
            </button>
            <button
              type="button"
              @click="isDarkMode = true"
              class="py-2 text-[10px] font-mono font-bold border-2 flex items-center justify-center gap-1 hover:bg-white hover:text-black transition-colors cursor-pointer bg-transparent"
              :class="[isDarkMode ? 'bg-white text-black border-white' : 'border-neutral-300 text-neutral-500']"
            >
              <Moon class="w-3.5 h-3.5" />
              深色
            </button>
          </div>

          <!-- Settings Controller -->
          <button
            @click="isSettingsOpen = true"
            class="w-full py-2.5 border-2 border-black dark:border-white font-mono font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer bg-transparent"
          >
            <Settings class="w-4 h-4" />
            软件设置 config
          </button>
        </div>
      </aside>

      <!-- CONTAINER CONTENT AREA ON THE RIGHT -->
      <main 
        class="flex-1 border-4 border-black p-6 md:p-8 flex flex-col justify-between transition-colors relative shadow-[6px_6px_0_0_#000000]"
        :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[6px_6px_0_0_white]' : 'bg-white border-black text-black'"
      >
        <div class="w-full flex-1 flex flex-col">
          
          <!-- Content Header: Search / Layout Modes -->
          <header class="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b-2 border-dashed border-neutral-400">
            <div>
              <h2 class="text-2xl font-mono font-extrabold flex items-center gap-2 text-left">
                {{ sidebarTabs.find(t => t.id === activeTab)?.label }}
                <span class="text-xs font-mono font-medium opacity-60">
                  ({{ displayedClips.length }} items)
                </span>
              </h2>
              <p class="text-xs opacity-60 mt-1 font-mono text-left">
                <span v-if="activeTab === 'history'">实时监听系统的文字、CSS代码片段和网页素材，点击快速复制并复用。</span>
                <span v-else-if="activeTab === 'pinned'">在此管理高频高频剪贴片段，常驻置顶，永不被新流顶替。</span>
                <span v-else-if="activeTab === 'drafts'">在彻底发往别处之前，在此本地暂存构思碎片并随时快捷捕捉。</span>
                <span v-else-if="activeTab === 'recycle'">已废弃素材在这里自动保留 30 天，可随时打包永久抹除或整站恢复。</span>
              </p>
            </div>

            <!-- Filters & Arrange Controllers -->
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:w-auto">
              <!-- Search Input -->
              <div class="relative flex-1 sm:w-64">
                <Search class="absolute left-3 top-2.5 w-4 h-4 text-neutral-400" />
                <input
                  type="text"
                  v-model="searchQuery"
                  placeholder="输入检索关键字..."
                  class="w-full pl-9 pr-4 py-1.5 text-xs font-mono border-2 bg-transparent focus:outline-hidden"
                  :class="isDarkMode ? 'border-neutral-700 text-white focus:border-white' : 'border-black text-black focus:bg-neutral-50'"
                />
                <button 
                  v-if="searchQuery"
                  @click="searchQuery = ''"
                  class="absolute right-3 top-2.5 text-xs font-mono opacity-50 hover:opacity-100 bg-transparent cursor-pointer border-0"
                >
                  清空
                </button>
              </div>

              <!-- View Selectors -->
              <div v-if="activeTab !== 'drafts'" class="flex border-2 border-black dark:border-white font-mono shrink-0">
                <button
                  @click="layoutMode = 'list'"
                  class="p-1.5 border-r border-black dark:border-white transition-all cursor-pointer bg-transparent"
                  :class="layoutMode === 'list' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100' "
                  title="严格纵向列表"
                >
                  <LayoutList class="w-4 h-4" />
                </button>
                <button
                  @click="layoutMode = 'grid'"
                  class="p-1.5 border-r border-black dark:border-white transition-all cursor-pointer bg-transparent"
                  :class="layoutMode === 'grid' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100' "
                  title="紧凑宫格"
                >
                  <LayoutGrid class="w-4 h-4" />
                </button>
                <button
                  @click="layoutMode = 'column'"
                  class="p-1.5 border-r border-black dark:border-white transition-all cursor-pointer bg-transparent"
                  :class="layoutMode === 'column' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100' "
                  title="多列瀑布流"
                >
                  <Columns3 class="w-4 h-4" />
                </button>
                <button
                  @click="layoutMode = 'gallery'"
                  class="p-1.5 transition-all cursor-pointer bg-transparent"
                  :class="layoutMode === 'gallery' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100' "
                  title="画廊图库模式"
                >
                  <ImageIcon class="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          <!-- 1. HISTORY VIEW -->
          <div v-if="activeTab === 'history'" class="flex-1 flex flex-col gap-3">
            <AddClipWidget :is-dark-mode="isDarkMode" @add-clip="handleAddClip" />

            <!-- Subcategory Selectors -->
            <div class="flex flex-wrap items-center gap-1.5 mb-4">
              <span class="text-[10px] font-mono opacity-50 uppercase font-bold mr-2 tracking-wider">过滤类型:</span>
              <button
                v-for="subCat in [
                  { id: 'all', label: '全部数据' },
                  { id: 'text', label: '文本片段' },
                  { id: 'code', label: '程序代码' },
                  { id: 'link', label: '网页网址' },
                  { id: 'note', label: '便签备忘' },
                ]"
                :key="subCat.id"
                @click="selectedSubCategory = subCat.id"
                class="px-3 py-1 border font-mono text-[11px] font-bold transition-all cursor-pointer bg-transparent"
                :class="[
                  selectedSubCategory === subCat.id
                    ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                    : 'hover:bg-neutral-200 dark:hover:bg-neutral-800 border-neutral-300 dark:border-neutral-700 opacity-85'
                ]"
              >
                {{ subCat.label }}
              </button>
            </div>

            <!-- List Presentation Frame -->
            <div v-if="displayedClips.length === 0" class="flex-1 flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-neutral-300 py-12 md:py-20 opacity-70">
              <span class="w-16 h-16 border-4 border-dashed border-neutral-400 rounded-lg flex items-center justify-center text-neutral-400 mb-4">
                <Clipboard class="w-8 h-8" />
              </span>
              <h3 class="font-mono text-sm font-bold">没有匹配的剪切记录</h3>
              <p class="font-mono text-xs opacity-60 mt-1.5 max-w-xs">
                目前没有找到该分类的记录页，可以点击上面的“录入新剪贴”录入新实例。
              </p>
            </div>
            
            <div 
              v-else 
              class="relative-list-container"
              :class="[
                layoutMode === 'list' && 'flex flex-col gap-4',
                layoutMode === 'grid' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6',
                layoutMode === 'column' && 'columns-1 sm:columns-2 lg:columns-3 gap-6',
                layoutMode === 'gallery' && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
              ]"
            >
              <TransitionGroup name="list">
                <div 
                  v-for="item in displayedClips" 
                  :key="item.id"
                  class="transition-item"
                  :class="layoutMode === 'column' && 'break-inside-avoid shadow-xs'"
                >
                  <ClipboardCard 
                    :item="item"
                    :layout-mode="layoutMode"
                    @copy="handleCopyToClipboard"
                    @toggle-pin="handleTogglePin"
                    @delete="handleDeleteClip"
                    @filter-tag="filterByTag"
                  />
                </div>
              </TransitionGroup>
            </div>
          </div>

          <!-- 2. PINNED VIEW -->
          <div v-else-if="activeTab === 'pinned'" class="flex-1 flex flex-col gap-4">
            <div 
              class="p-4 border-2 font-mono text-xs flex items-center gap-3 text-left"
              :class="isDarkMode ? 'border-amber-500 bg-amber-950/10' : 'border-neutral-800 bg-neutral-50'"
            >
              <Pin class="w-5 h-5 text-amber-500 fill-amber-500 shrink-0" />
              <p class="font-medium lead-relaxed">
                置顶常驻：共置顶了 <b>{{ displayedClips.length }}项</b> 核心物料。置顶素材常驻本地最前，一键一拷贝，保护不被后台流清理冲刷顶替。
              </p>
            </div>

            <div v-if="displayedClips.length === 0" class="flex-1 flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-neutral-300 py-12 md:py-20 opacity-70">
              <Pin class="w-10 h-10 text-neutral-400 mb-4 animate-bounce" />
              <h3 class="font-mono text-sm font-bold">没有已置顶的核心资产</h3>
              <p class="font-mono text-xs opacity-60 mt-1.5 max-w-sm">
                您可以前往“历史记录”页，点击卡片工具栏中的图钉（Pin）图标，添加常驻物料。
              </p>
            </div>

            <div 
              v-else 
              :class="[
                layoutMode === 'list' && 'flex flex-col gap-4',
                layoutMode === 'grid' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6',
                layoutMode === 'column' && 'columns-1 sm:columns-2 lg:columns-3 gap-6',
                layoutMode === 'gallery' && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
              ]"
            >
              <TransitionGroup name="list">
                <div v-for="item in displayedClips" :key="item.id">
                  <ClipboardCard 
                    :item="item"
                    :layout-mode="layoutMode"
                    @copy="handleCopyToClipboard"
                    @toggle-pin="handleTogglePin"
                    @delete="handleDeleteClip"
                    @filter-tag="filterByTag"
                  />
                </div>
              </TransitionGroup>
            </div>
          </div>

          <!-- 3. DRAFTS VIEW -->
          <div v-else-if="activeTab === 'drafts'" class="flex-1 flex flex-col">
            <DraftsWorkspace 
              :drafts="displayedClips"
              :is-dark-mode="isDarkMode"
              @add-draft="handleAddDraft"
              @update-draft="handleUpdateDraft"
              @delete-draft="handleDeleteClip"
              @copy-to-clipboard="handleCopyToClipboard"
            />
          </div>

          <!-- 4. RECYCLE BIN VIEW -->
          <div v-else-if="activeTab === 'recycle'" class="flex-1 flex flex-col gap-4">
            <!-- Trash Commands -->
            <div v-if="displayedClips.length > 0" class="flex flex-col sm:flex-row justify-between sm:items-center gap-3 p-4 border bg-neutral-50 dark:bg-neutral-950 dark:border-neutral-800 text-left">
              <span class="font-mono text-xs font-semibold flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertTriangle class="w-4 h-4 shrink-0" />
                当前防误删临时回收站含 {{ displayedClips.length }} 个废弃物料。
              </span>

              <div class="flex gap-2 shrink-0">
                <button 
                  @click="handleRestoreAllTrash"
                  class="px-3 py-1.5 border border-black dark:border-white font-mono text-xs font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black flex items-center gap-1 transition-colors cursor-pointer bg-transparent"
                >
                  <RotateCcw class="w-3.5 h-3.5" />
                  一键还原记录
                </button>
                <button 
                  @click="handleClearTrash"
                  class="px-3 py-1.5 bg-red-600 text-white font-mono text-xs font-bold hover:bg-red-700 flex items-center gap-1 transition-colors cursor-pointer border-0"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                  彻底粉碎整站
                </button>
              </div>
            </div>

            <div v-if="displayedClips.length === 0" class="flex-1 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-neutral-300 py-16 opacity-70">
              <div class="relative w-48 aspect-video border-2 border-slate-300 dark:border-slate-800 overflow-hidden bg-white dark:bg-black flex items-center justify-center mb-6">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXu_hlKThvNaHboPBruUvpK2M_B997KEUtnDkjHsfzL9O86edS2K1w20cvVCFUT5Od9gd2nNlFFefZjc_UIbLvSTFvgjHBURofhn3NP_ivQLIGVuudRwfFSZwzZERw3vIajlpCQO_hosIUUYKB1WfHpQMPrgbuR1tIaz_0fuVTcFlU24q--9ep6_TNfCTa-ov7LSbhwM2a3DMtAoP24TYil-RRD5FiDN6ZnXWQKO0R4_QZyqTAASu0fYkYE5YTF3yHURmQ0PUq3-m00w" 
                  alt="Empty Trash Box Vector" 
                  class="w-full h-full object-cover grayscale contrast-125"
                  referrerPolicy="no-referrer"
                />
                <div class="absolute inset-0 bg-neutral-900/10 pointer-events-none dither-bg-dark" />
              </div>
              <h3 class="font-mono text-sm font-bold text-neutral-800 dark:text-neutral-200">这里干干净净 (Empty Recycler)</h3>
              <p class="font-mono text-xs opacity-60 mt-1 max-w-sm">
                回收暂存站全空，近30天在此丢弃的剪贴、草稿都没有记录。
              </p>
            </div>

            <div 
              v-else 
              :class="[
                layoutMode === 'list' && 'flex flex-col gap-4',
                layoutMode === 'grid' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6',
                layoutMode === 'column' && 'columns-1 sm:columns-2 lg:columns-3 gap-6',
                layoutMode === 'gallery' && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'
              ]"
            >
              <TransitionGroup name="list">
                <div 
                  v-for="item in displayedClips" 
                  :key="item.id"
                  class="deleted-strike-line block"
                >
                  <ClipboardCard 
                    :item="item"
                    :layout-mode="layoutMode"
                    :is-inside-trash="true"
                    @copy="handleCopyToClipboard"
                    @toggle-pin="handleTogglePin"
                    @delete="handleDeleteClip"
                    @restore="handleRestoreClip"
                  />
                </div>
              </TransitionGroup>
            </div>
          </div>

          <!-- 5. SYNCHUB VIEW -->
          <div v-else-if="activeTab === 'syncHub'" class="flex-1 flex flex-col">
            <SyncHub 
              :is-dark-mode="isDarkMode"
              :clips="clips"
              @simulate-mobile-clip="handleSimulateMobileClip"
              @update-clip="handleUpdateClip"
              @trigger-toast="triggerToast"
            />
          </div>

        </div>

        <!-- Footnote parameters -->
        <footer class="mt-8 pt-4 border-t border-dotted border-neutral-400 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono opacity-60">
          <div class="flex flex-wrap items-center justify-center gap-3">
            <span>磁盘空间: {{ settings.storagePath }}</span>
            <span class="hidden sm:inline">|</span>
            <span>备份远程: {{ settings.gitSyncUrl ? '已绑定' : '未连接' }}</span>
          </div>
          <div>
            <span>快捷唤起: <kbd class="bg-neutral-200 dark:bg-neutral-800 dark:text-white border px-1.5 py-0.5 rounded-xs select-all">{{ settings.hotkey }}</kbd></span>
          </div>
        </footer>
      </main>

    </div>

    <!-- Software Settings Config Modal -->
    <SettingsModal 
      :is-open="isSettingsOpen"
      :settings="settings"
      :is-dark-mode="isDarkMode"
      @close="isSettingsOpen = false"
      @save="(s) => {
        settings = s;
        triggerToast('💾 系统参数配置应用成功！');
      }"
      @clear-all-data="handleClearAllDatabase"
    />
  </div>
</template>

<style>
/* Toast Transition */
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translate(-50%, -20px) scale(0.9);
}
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, -10px) scale(0.9);
}

/* List Transiton effects */
.list-move,
.list-enter-active {
  transition: all 0.25s ease;
}
.list-leave-active {
  transition: all 0.2s ease;
  position: absolute;
  width: 100%;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateY(15px);
}
</style>
