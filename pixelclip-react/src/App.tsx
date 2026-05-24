import React, { useState, useEffect } from 'react';
import { ClipItem, AppSettings, SidebarTab, ClipType } from './types';
import { INITIAL_CLIPS, INITIAL_SETTINGS } from './data/initialData';
import SettingsModal from './components/SettingsModal';
import ClipboardCard from './components/ClipboardCard';
import AddClipWidget from './components/AddClipWidget';
import DraftsWorkspace from './components/DraftsWorkspace';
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
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Check,
  ChevronDown,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Load State from LocalStorage with fallback options
  const [clips, setClips] = useState<ClipItem[]>(() => {
    const saved = localStorage.getItem('pixelclip_clips');
    return saved ? JSON.parse(saved) : INITIAL_CLIPS;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('pixelclip_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('pixelclip_dark_mode');
    return saved ? JSON.parse(saved) === 'true' : false;
  });

  // Navigation and Layout Control State
  const [activeTab, setActiveTab] = useState<SidebarTab>('history');
  const [searchQuery, setSearchQuery] = useState('');
  const [layoutMode, setLayoutMode] = useState<'list' | 'grid' | 'column' | 'gallery'>('list');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync to LocalStorage on modifications
  useEffect(() => {
    localStorage.setItem('pixelclip_clips', JSON.stringify(clips));
  }, [clips]);

  useEffect(() => {
    localStorage.setItem('pixelclip_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('pixelclip_dark_mode', isDarkMode.toString());
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Toast notifications helper
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Clipboard simulation copying callback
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

  // Actions for Clips Management
  const handleAddClip = (
    type: ClipType, 
    content: string, 
    extra?: { title?: string; subtitle?: string; codeLanguage?: string }
  ) => {
    const timeStr = '今天 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    const newId = `manual-${Date.now()}`;
    
    // Character size calculation strings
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
      isDeleted: false
    };

    setClips([newClip, ...clips]);
    triggerToast("✨ 新剪贴载入内存中！");
  };

  const handleTogglePin = (id: string) => {
    setClips(clips.map(c => {
      if (c.id === id) {
        const nextState = !c.pinned;
        triggerToast(nextState ? "📌 已置顶至最前" : "📍 已取消常驻置顶");
        return { ...c, pinned: nextState };
      }
      return c;
    }));
  };

  const handleDeleteClip = (id: string) => {
    // Moves to trash (isDeleted = true) / or if draft, moves to recycle / or if deleted, deletes permanently
    setClips(clips.map(c => {
      if (c.id === id) {
        if (c.isDeleted) {
          // Trigger actual deletion filter next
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
    }).filter((x): x is ClipItem => x !== null));
  };

  const handleRestoreClip = (id: string) => {
    setClips(clips.map(c => {
      if (c.id === id) {
        triggerToast("♻️ 记录被完美还原至历史");
        return { ...c, isDeleted: false, remainingDays: undefined, deletedAt: undefined };
      }
      return c;
    }));
  };

  const handleClearTrash = () => {
    setClips(clips.filter(c => !c.isDeleted));
    triggerToast("🔥 回收站已彻底被粉碎清空！");
  };

  const handleRestoreAllTrash = () => {
    setClips(clips.map(c => c.isDeleted ? { ...c, isDeleted: false, remainingDays: undefined } : c));
    triggerToast("♻️ 成功一键还原回收站内所有素材！");
  };

  // Draft section helpers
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

    setClips([newDraft, ...clips]);
    triggerToast("📝 添加空草稿成功，随时保存");
  };

  const handleUpdateDraft = (id: string, updates: Partial<ClipItem>) => {
    setClips(clips.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const handleClearAllDatabase = () => {
    setClips([]);
    triggerToast("💀 本地浏览器缓存全部抹除完毕！");
  };

  // Filter Data arrays based on Search and category filters
  const getFilteredClips = () => {
    return clips.filter(c => {
      // Filter out deleted and drafts unless in those tabs
      if (activeTab === 'history') {
        if (c.isDeleted || c.isDraft) return false;
      } else if (activeTab === 'pinned') {
        if (c.isDeleted || c.isDraft || !c.pinned) return false;
      } else if (activeTab === 'drafts') {
        if (!c.isDraft || c.isDeleted) return false;
      } else if (activeTab === 'recycle') {
        if (!c.isDeleted) return false;
      }

      // Filter subcategories in history
      if (activeTab === 'history' && selectedSubCategory !== 'all') {
        if (c.type !== selectedSubCategory) return false;
      }

      // Search matching queries
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const contentMatch = c.content.toLowerCase().includes(q);
        const titleMatch = c.title ? c.title.toLowerCase().includes(q) : false;
        const codeLangMatch = c.codeLanguage ? c.codeLanguage.toLowerCase().includes(q) : false;
        return contentMatch || titleMatch || codeLangMatch;
      }

      return true;
    });
  };

  const displayedClips = getFilteredClips();

  // Tab counters metrics
  const activeHistoryCount = clips.filter(c => !c.isDeleted && !c.isDraft).length;
  const pinnedCount = clips.filter(c => !c.isDeleted && !c.isDraft && c.pinned).length;
  const draftsCount = clips.filter(c => c.isDraft && !c.isDeleted).length;
  const trashCount = clips.filter(c => c.isDeleted).length;

  // Tabs menu declarations
  const sidebarTabs = [
    { id: 'history', label: '历史记录', count: activeHistoryCount, icon: History },
    { id: 'pinned', label: '置顶常驻', count: pinnedCount, icon: Pin },
    { id: 'drafts', label: '草稿管家', count: draftsCount, icon: FileEdit },
    { id: 'recycle', label: '回收弃站', count: trashCount, icon: Trash2 },
  ] as const;

  return (
    <div className={`min-h-screen w-full transition-colors duration-150 relative ${
      isDarkMode ? 'dark dither-bg-dark bg-black text-white' : 'dither-bg-light bg-neutral-100 text-black'
    }`}>
      
      {/* Toast Notification Hub */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-[200] border-4 p-4 font-mono font-bold text-xs uppercase tracking-wider flex items-center gap-3 shadow-[4px_4px_0_0_#000000] ${
              isDarkMode 
                ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' 
                : 'bg-white border-black text-black'
            }`}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1600px] mx-auto min-h-screen flex flex-col md:flex-row items-stretch p-4 md:p-6 lg:p-8 gap-6">
        
        {/* SIDEBAR NAVIGATION FRAME (Thick black sketch lines) */}
        <aside className={`md:w-72 shrink-0 border-4 border-black flex flex-col justify-between transition-colors relative shadow-[6px_6px_0_0_#000000] ${
          isDarkMode 
            ? 'bg-neutral-900 border-white text-white shadow-[6px_6px_0_0_white]' 
            : 'bg-white border-black text-black'
        }`}>
          <div>
            {/* Sidebar Logo Frame */}
            <div className={`p-6 border-b-4 border-black flex items-center justify-between ${isDarkMode ? 'border-white' : 'border-black'}`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 border-2 border-black dark:border-white bg-black dark:bg-white flex items-center justify-center text-white dark:text-black">
                  <Clipboard className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-mono font-extrabold tracking-tight">PixelClip</h1>
                  <p className="text-[10px] font-mono opacity-50 font-bold uppercase tracking-widest mt-0.5">像素剪切板</p>
                </div>
              </div>

              {/* Mobile Menu toggler */}
              <button 
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden border-2 p-1.5 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black cursor-pointer"
                title="展开选单"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </div>

            {/* Sidebar Tab Menu (Centers active state with 90% wide layout as requested!) */}
            <nav className={`flex-col gap-2 py-6 md:flex ${mobileMenuOpen ? 'flex' : 'hidden md:flex'}`}>
              {sidebarTabs.map((tab) => {
                const IconComponent = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`relative flex items-center justify-between py-3 px-4 font-mono font-bold text-xs uppercase tracking-wider mx-[5%] w-[90%] transition-colors duration-150 cursor-pointer ${
                      isActive 
                        ? 'bg-black text-white dark:bg-white dark:text-black' 
                        : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <IconComponent className="w-4.5 h-4.5" />
                      <span>{tab.label}</span>
                    </div>
                    <span className={`px-2 py-0.5 border text-[10px] ${
                      isActive 
                        ? 'border-white text-white dark:border-black dark:text-black' 
                        : 'border-neutral-300 dark:border-neutral-700 text-neutral-500'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer Controls */}
          <div className={`p-4 border-t-4 border-black flex flex-col gap-3 ${isDarkMode ? 'border-white' : 'border-black'} ${mobileMenuOpen ? 'flex' : 'hidden md:flex'}`}>
            <div className="grid grid-cols-2 gap-2">
              {/* Theme togglers */}
              <button
                type="button"
                onClick={() => setIsDarkMode(false)}
                className={`py-2 text-[10px] font-mono font-bold border-2 flex items-center justify-center gap-1 hover:bg-black hover:text-white transition-colors cursor-pointer ${
                  !isDarkMode 
                    ? 'bg-black text-white border-black' 
                    : 'border-neutral-700 text-neutral-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                浅色
              </button>
              
              <button
                type="button"
                onClick={() => setIsDarkMode(true)}
                className={`py-2 text-[10px] font-mono font-bold border-2 flex items-center justify-center gap-1 hover:bg-white hover:text-black transition-all cursor-pointer ${
                  isDarkMode 
                    ? 'bg-white text-black border-white' 
                    : 'border-neutral-300 text-neutral-500'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                深色
              </button>
            </div>

            {/* General Settings Button */}
            <button
              onClick={() => setIsSettingsOpen(true)}
              className={`w-full py-2.5 border-2 border-black dark:border-white font-mono font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer`}
            >
              <Settings className="w-4 h-4" />
              软件设置 config
            </button>
          </div>
        </aside>

        {/* CONTAINER CONTENT AREA ON THE RIGHT (Thick black sketch borders) */}
        <main className={`flex-1 border-4 border-black p-6 md:p-8 flex flex-col justify-between transition-colors relative shadow-[6px_6px_0_0_#000000] ${
          isDarkMode 
            ? 'bg-neutral-900 border-white text-white shadow-[6px_6px_0_0_white]' 
            : 'bg-white border-black text-black'
        }`}>
          <div className="w-full flex-1 flex flex-col">
            
            {/* MAIN HEADER: Search Box and Layout Toggle Options */}
            <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 mb-6 border-b-2 border-dashed border-neutral-400">
              <div>
                <h2 className="text-2xl font-mono font-extrabold flex items-center gap-2">
                  {sidebarTabs.find(t => t.id === activeTab)?.label}
                  <span className="text-xs font-mono font-medium opacity-60">
                    ({displayedClips.length} items)
                  </span>
                </h2>
                <p className="text-xs opacity-60 mt-1 font-mono">
                  {activeTab === 'history' && '实时监听系统的文字、CSS代码片段和网页素材，点击快速复制并复用。'}
                  {activeTab === 'pinned' && '在此管理高频高频剪贴片段，常驻置顶，永不被新流顶替。'}
                  {activeTab === 'drafts' && '在彻底发往别处之前，在此本地暂存构思碎片并随时快捷捕捉。'}
                  {activeTab === 'recycle' && '已废弃素材在这里自动保留 30 天，可随时打包永久抹除或整站恢复。'}
                </p>
              </div>

              {/* Filtering + Search Wrapper */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:w-auto">
                {/* Search Bar */}
                <div className="relative flex-1 sm:w-64">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="输入检索关键字..."
                    className={`w-full pl-9 pr-4 py-1.5 text-xs font-mono border-2 bg-transparent focus:outline-hidden ${
                      isDarkMode 
                        ? 'border-neutral-700 text-white focus:border-white' 
                        : 'border-black text-black focus:bg-neutral-50'
                    }`}
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-2.5 text-xs font-mono opacity-50 hover:opacity-100"
                    >
                      清空
                    </button>
                  )}
                </div>

                {/* View Arrangement controls (List, Grid, Columns/Masonry, Gallery) */}
                {activeTab !== 'drafts' && (
                  <div className="flex border-2 border-black dark:border-white font-mono shrink-0">
                    <button
                      onClick={() => setLayoutMode('list')}
                      className={`p-1.5 border-r border-black dark:border-white transition-all cursor-pointer ${
                        layoutMode === 'list' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                      title="严格纵向列表"
                    >
                      <LayoutList className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setLayoutMode('grid')}
                      className={`p-1.5 border-r border-black dark:border-white transition-all cursor-pointer ${
                        layoutMode === 'grid' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                      title="紧凑宫格"
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setLayoutMode('column')}
                      className={`p-1.5 border-r border-black dark:border-white transition-all cursor-pointer ${
                        layoutMode === 'column' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                      title="多列瀑布流"
                    >
                      <Columns3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setLayoutMode('gallery')}
                      className={`p-1.5 transition-all cursor-pointer ${
                        layoutMode === 'gallery' ? 'bg-black text-white dark:bg-white dark:text-black' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                      title="画廊图库模式"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </header>

            {/* TAB-SPECIFIC SUB-ELEMENTS */}
            
            {/* 1. HISTORY VIEW */}
            {activeTab === 'history' && (
              <div className="flex-1 flex flex-col gap-3">
                {/* Simulator widget for users */}
                <AddClipWidget onAddClip={handleAddClip} isDarkMode={isDarkMode} />

                {/* Subcategory selectors */}
                <div className="flex flex-wrap items-center gap-1.5 mb-4">
                  <span className="text-[10px] font-mono opacity-50 uppercase font-bold mr-2 tracking-wider">过滤类型:</span>
                  {[
                    { id: 'all', label: '全部数据' },
                    { id: 'text', label: '文本片段' },
                    { id: 'code', label: '程序代码' },
                    { id: 'link', label: '网页网址' },
                    { id: 'note', label: '便签备忘' },
                  ].map((subCat) => (
                    <button
                      key={subCat.id}
                      onClick={() => setSelectedSubCategory(subCat.id)}
                      className={`px-3 py-1 border font-mono text-[11px] font-bold transition-all cursor-pointer ${
                        selectedSubCategory === subCat.id
                          ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                          : 'hover:bg-neutral-200 dark:hover:bg-neutral-800 border-neutral-300 dark:border-neutral-700 opacity-85'
                      }`}
                    >
                      {subCat.label}
                    </button>
                  ))}
                </div>

                {/* Clips presentation grid depending on chosen LayoutMode */}
                {displayedClips.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-neutral-300 py-12 md:py-20 opacity-70">
                    <span className="w-16 h-16 border-4 border-dashed border-neutral-400 rounded-lg flex items-center justify-center text-neutral-400 mb-4">
                      <Clipboard className="w-8 h-8" />
                    </span>
                    <h3 className="font-mono text-sm font-bold">没有匹配的剪切记录</h3>
                    <p className="font-mono text-xs opacity-60 mt-1.5 max-w-xs">
                      目前没有找到该分类的记录页，可以点击上面的“录入新剪贴”录入新实例。
                    </p>
                  </div>
                ) : (
                  <div className={`
                    ${layoutMode === 'list' && 'flex flex-col gap-4'}
                    ${layoutMode === 'grid' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}
                    ${layoutMode === 'column' && 'columns-1 sm:columns-2 lg:columns-3 gap-6'}
                    ${layoutMode === 'gallery' && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'}
                  `}>
                    <AnimatePresence mode="popLayout">
                      {displayedClips.map((item) => (
                        <motion.div 
                          layout 
                          key={item.id}
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          transition={{ duration: 0.18 }}
                          className={layoutMode === 'column' ? 'break-inside-avoid shadow-xs' : ''}
                        >
                          <ClipboardCard 
                            item={item} 
                            layoutMode={layoutMode}
                            onCopy={handleCopyToClipboard}
                            onTogglePin={handleTogglePin}
                            onDelete={handleDeleteClip}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}

            {/* 2. PINNED VIEW */}
            {activeTab === 'pinned' && (
              <div className="flex-1 flex flex-col gap-4">
                <div className={`p-4 border-2 font-mono text-xs flex items-center gap-3 ${
                  isDarkMode ? 'border-amber-500 bg-amber-950/10' : 'border-neutral-800 bg-neutral-50'
                }`}>
                  <Pin className="w-5 h-5 text-amber-500 fill-amber-500 shrink-0" />
                  <p className="font-medium lead-relaxed">
                    置顶常驻：共置顶了 <b>{displayedClips.length}项</b> 核心物料。置顶素材常驻本地最前，一键一拷贝，保护不被后台流清理冲刷顶替。
                  </p>
                </div>

                {displayedClips.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center py-20 text-center border-2 border-dashed border-neutral-300 py-12 md:py-20 opacity-70">
                    <Pin className="w-10 h-10 text-neutral-400 mb-4" />
                    <h3 className="font-mono text-sm font-bold">没有已置顶的核心资产</h3>
                    <p className="font-mono text-xs opacity-60 mt-1.5 max-w-sm">
                      您可以前往“历史记录”页，点击卡片工具栏中的图钉（Pin）图标，添加常驻物料。
                    </p>
                  </div>
                ) : (
                  <div className={`
                    ${layoutMode === 'list' && 'flex flex-col gap-4'}
                    ${layoutMode === 'grid' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}
                    ${layoutMode === 'column' && 'columns-1 sm:columns-2 lg:columns-3 gap-6'}
                    ${layoutMode === 'gallery' && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'}
                  `}>
                    <AnimatePresence>
                      {displayedClips.map((item) => (
                        <motion.div 
                          layout 
                          key={item.id}
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                        >
                          <ClipboardCard 
                            item={item} 
                            layoutMode={layoutMode}
                            onCopy={handleCopyToClipboard}
                            onTogglePin={handleTogglePin}
                            onDelete={handleDeleteClip}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}

            {/* 3. DRAFTS VIEW AREA */}
            {activeTab === 'drafts' && (
              <div className="flex-1 flex flex-col">
                <DraftsWorkspace 
                  drafts={displayedClips}
                  onAddDraft={handleAddDraft}
                  onUpdateDraft={handleUpdateDraft}
                  onDeleteDraft={handleDeleteClip}
                  onCopyToClipboard={handleCopyToClipboard}
                  isDarkMode={isDarkMode}
                />
              </div>
            )}

            {/* 4. RECYCLE BIN VIEW */}
            {activeTab === 'recycle' && (
              <div className="flex-1 flex flex-col gap-4">
                
                {/* Trash Controls toolbar */}
                {displayedClips.length > 0 && (
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 p-4 border bg-neutral-50 dark:bg-neutral-950 dark:border-neutral-800">
                    <span className="font-mono text-xs font-semibold flex items-center gap-2 text-red-600 dark:text-red-400">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      当前防误删临时回收站含 {displayedClips.length} 个废弃物料。
                    </span>

                    <div className="flex gap-2 shrink-0">
                      <button 
                        onClick={handleRestoreAllTrash}
                        className="px-3 py-1.5 border border-black dark:border-white font-mono text-xs font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        一键还原记录
                      </button>
                      <button 
                        onClick={handleClearTrash}
                        className="px-3 py-1.5 bg-red-600 text-white font-mono text-xs font-bold hover:bg-red-700 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        彻底粉碎整站
                      </button>
                    </div>
                  </div>
                )}

                {displayedClips.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-neutral-300 py-16 opacity-70">
                    <div className="relative w-48 aspect-video border-2 border-slate-300 dark:border-slate-800 overflow-hidden bg-white dark:bg-black flex items-center justify-center mb-6">
                      <img 
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXu_hlKThvNaHboPBruUvpK2M_B997KEUtnDkjHsfzL9O86edS2K1w20cvVCFUT5Od9gd2nNlFFefZjc_UIbLvSTFvgjHBURofhn3NP_ivQLIGVuudRwfFSZwzZERw3vIajlpCQO_hosIUUYKB1WfHpQMPrgbuR1tIaz_0fuVTcFlU24q--9ep6_TNfCTa-ov7LSbhwM2a3DMtAoP24TYil-RRD5FiDN6ZnXWQKO0R4_QZyqTAASu0fYkYE5YTF3yHURmQ0PUq3-m00w" 
                        alt="Empty Trash Box Vector" 
                        className="w-full h-full object-cover grayscale contrast-125"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-neutral-900/10 pointer-events-none dither-bg-dark" />
                    </div>
                    <h3 className="font-mono text-sm font-bold text-neutral-800 dark:text-neutral-200">这里干干净净 (Empty Recycler)</h3>
                    <p className="font-mono text-xs opacity-60 mt-1 max-w-sm">
                      回收暂存站全空，近30天在此丢弃的剪贴、草稿都没有记录。
                    </p>
                  </div>
                ) : (
                  <div className={`
                    ${layoutMode === 'list' && 'flex flex-col gap-4'}
                    ${layoutMode === 'grid' && 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'}
                    ${layoutMode === 'column' && 'columns-1 sm:columns-2 lg:columns-3 gap-6'}
                    ${layoutMode === 'gallery' && 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'}
                  `}>
                    <AnimatePresence>
                      {displayedClips.map((item) => (
                        <motion.div 
                          layout
                          key={item.id}
                          className="deleted-strike-line block"
                        >
                          <ClipboardCard 
                            item={item} 
                            layoutMode={layoutMode}
                            onCopy={handleCopyToClipboard}
                            onTogglePin={handleTogglePin}
                            onDelete={handleDeleteClip}
                            onRestore={handleRestoreClip}
                            isInsideTrash={true}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Footer of the Clip Board Desk (System clock metrics) */}
          <footer className="mt-8 pt-4 border-t border-dotted border-neutral-400 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono opacity-60">
            <div className="flex flex-wrap items-center gap-3">
              <span>磁盘空间: {settings.storagePath}</span>
              <span className="hidden sm:inline">|</span>
              <span>备份远程: {settings.gitSyncUrl ? '已绑定' : '未连接'}</span>
            </div>
            <div>
              <span>快捷唤起: <kbd className="bg-neutral-200 dark:bg-neutral-800 dark:text-white border px-1.5 py-0.5 rounded-sm select-all">{settings.hotkey}</kbd></span>
            </div>
          </footer>
        </main>

      </div>

      {/* Settings Modal (Backdrop triggered setting form) */}
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={(s) => {
          setSettings(s);
          triggerToast("💾 系统参数配置应用成功！");
        }}
        onClearAllData={handleClearAllDatabase}
        isDarkMode={isDarkMode}
      />
    </div>
  );
}
