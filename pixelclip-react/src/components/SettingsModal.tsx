import React, { useState } from 'react';
import { AppSettings } from '../types';
import { X, ArrowLeft, Folder, RotateCw, Keyboard, Trash2, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onClearAllData: () => void;
  isDarkMode: boolean;
}

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onClearAllData,
  isDarkMode
}: SettingsModalProps) {
  const [autoStart, setAutoStart] = useState(settings.autoStart);
  const [storagePath, setStoragePath] = useState(settings.storagePath);
  const [isEditingPath, setIsEditingPath] = useState(false);
  const [gitSyncUrl, setGitSyncUrl] = useState(settings.gitSyncUrl);
  const [hotkey, setHotkey] = useState(settings.hotkey);
  const [isRecordingHotkey, setIsRecordingHotkey] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    onSaveSettings({
      autoStart,
      storagePath,
      gitSyncUrl,
      hotkey
    });
    setShowSavedFeedback(true);
    setTimeout(() => setShowSavedFeedback(false), 2000);
  };

  const handleKeyDownHotkey = (e: React.KeyboardEvent) => {
    if (!isRecordingHotkey) return;
    e.preventDefault();
    
    const modifiers = [];
    if (e.metaKey || e.ctrlKey) modifiers.push('Cmd');
    if (e.shiftKey) modifiers.push('Shift');
    if (e.altKey) modifiers.push('Alt');
    
    // Extract actual key
    const key = e.key === ' ' ? 'Space' : e.key;
    if (key && !['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
      modifiers.push(key.toUpperCase());
      setHotkey(modifiers.join(' + '));
      setIsRecordingHotkey(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className={`max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-black p-6 md:p-8 relative transition-shadow duration-150 shadow-[10px_10px_0_0_rgba(0,0,0,1)] ${
          isDarkMode 
            ? 'bg-neutral-900 border-white text-white shadow-[10px_10px_0_0_white]' 
            : 'bg-white border-black text-black'
        } font-sans`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <header className={`flex items-center justify-between border-b-2 pb-4 mb-6 ${isDarkMode ? 'border-white' : 'border-black'}`}>
          <div className="flex items-center gap-4">
            <button 
              aria-label="返回" 
              onClick={onClose}
              className={`w-10 h-10 flex items-center justify-center border-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors ${
                isDarkMode ? 'border-white' : 'border-black'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl md:text-2xl font-mono font-bold">软件设置</h1>
          </div>
          <div className="text-xs font-mono opacity-60">PixelClip v1.0</div>
        </header>

        {/* Modal Main Content */}
        <main className="flex flex-col gap-6 font-sans">
          {/* Section 1: General */}
          <section className="flex flex-col gap-4">
            <h2 className={`font-mono text-xs font-bold uppercase tracking-wider opacity-60`}>系统基础</h2>
            <div className="flex flex-col gap-4">
              {/* Auto Start Toggle */}
              <div className={`flex items-center justify-between border-b border-dotted pb-3 ${isDarkMode ? 'border-neutral-700' : 'border-neutral-300'}`}>
                <label className="text-sm font-medium cursor-pointer" htmlFor="toggle-auto-start">
                  开机自启 (Launch on Startup)
                </label>
                <button
                  id="toggle-auto-start"
                  role="checkbox"
                  aria-checked={autoStart}
                  onClick={() => setAutoStart(!autoStart)}
                  className={`w-12 h-6 border-2 flex items-center p-0.5 transition-colors duration-150 ${
                    isDarkMode ? 'border-white' : 'border-black'
                  } ${autoStart ? 'bg-black dark:bg-white' : 'bg-transparent'}`}
                >
                  <div className={`w-4 h-4 transition-transform duration-150 ${
                    autoStart 
                      ? 'translate-x-[22px] bg-white dark:bg-black' 
                      : 'translate-x-0 bg-black dark:bg-white'
                  }`} />
                </button>
              </div>

              {/* Custom Storage Path Input */}
              <div className={`flex flex-col gap-2 border-b border-dotted pb-4 ${isDarkMode ? 'border-neutral-700' : 'border-neutral-300'}`}>
                <label className="text-sm font-medium">自定义本地存储路径 (Storage Path)</label>
                <div className="flex gap-2 items-center">
                  <Folder className="w-5 h-5 shrink-0 opacity-60" />
                  {isEditingPath ? (
                    <input 
                      type="text" 
                      value={storagePath}
                      onChange={(e) => setStoragePath(e.target.value)}
                      onBlur={() => setIsEditingPath(false)}
                      autoFocus
                      className={`flex-1 font-mono text-xs border bg-transparent p-1 focus:outline-hidden ${
                        isDarkMode ? 'border-white text-white' : 'border-black'
                      }`}
                    />
                  ) : (
                    <span className="flex-1 font-mono text-xs truncate py-1 border-b border-transparent opacity-80">
                      {storagePath}
                    </span>
                  )}
                  <button 
                    onClick={() => setIsEditingPath(!isEditingPath)}
                    className={`px-3 py-1 border font-mono text-xs transition-colors hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black ${
                      isDarkMode ? 'border-white' : 'border-black'
                    }`}
                  >
                    {isEditingPath ? '确认' : '修改'}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Sync */}
          <section className="flex flex-col gap-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider opacity-60">同步密码 / 备份设置</h2>
            <div className="flex flex-col gap-2 pb-4 border-b border-dotted dark:border-neutral-700 border-neutral-300">
              <label className="text-sm font-medium">Git同步配置 (Repository URL)</label>
              <div className="flex gap-2 items-center">
                <RotateCw className="w-5 h-5 shrink-0 opacity-60" />
                <input 
                  type="text" 
                  value={gitSyncUrl}
                  onChange={(e) => setGitSyncUrl(e.target.value)}
                  placeholder="git@github.com:user/clips.git"
                  className={`flex-1 font-mono text-xs border-b bg-transparent py-1 focus:outline-hidden focus:border-b-2 ${
                    isDarkMode ? 'border-white text-white' : 'border-black'
                  }`}
                />
              </div>
              <p className="text-xs opacity-50">设置后可将剪贴历史和草稿异步进行 Git 分支备份与跨端备份。</p>
            </div>
          </section>

          {/* Section 3: Interactions */}
          <section className="flex flex-col gap-4">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider opacity-60">快捷交互</h2>
            <div className={`flex items-center justify-between border-b border-dotted pb-4 ${isDarkMode ? 'border-neutral-700' : 'border-neutral-300'}`}>
              <div className="flex flex-col">
                <span className="text-sm font-medium">唤醒剪面快捷键 (Global Hotkey)</span>
                <span className="text-xs font-mono opacity-60 mt-0.5">
                  {isRecordingHotkey ? '请在键盘上按下组合键...' : `当前设置: ${hotkey}`}
                </span>
              </div>
              <button 
                onClick={() => setIsRecordingHotkey(true)}
                onKeyDown={handleKeyDownHotkey}
                className={`px-4 py-2 border font-mono text-xs hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black flex items-center gap-2 ${
                  isRecordingHotkey ? 'bg-black text-white dark:bg-white dark:text-black animate-pulse' : ''
                } ${isDarkMode ? 'border-white' : 'border-black'}`}
              >
                <Keyboard className="w-4 h-4" />
                {isRecordingHotkey ? '捕获中' : '修改'}
              </button>
            </div>
          </section>

          {/* Save Action Controller */}
          <div className="flex justify-end gap-3 mt-2">
            {showSavedFeedback && (
              <span className="text-xs font-mono flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold self-center animate-bounce mr-2">
                <Check className="w-4 h-4" /> 已应用更改！
              </span>
            )}
            <button 
              onClick={handleSave}
              className={`px-5 py-2.5 border-2 text-sm font-bold font-mono active:translate-x-0.5 active:translate-y-0.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] dark:shadow-[3px_3px_0_0_white] dark:bg-white dark:text-black bg-black text-white hover:opacity-90 ${
                isDarkMode ? 'border-white' : 'border-black'
              }`}
            >
              应用保存
            </button>
          </div>

          {/* Section 4: Danger Zone */}
          <section className={`flex flex-col gap-4 mt-6 p-4 border-2 ${isDarkMode ? 'border-red-500 bg-red-950/20' : 'border-red-600 bg-red-50'}`}>
            <h2 className={`font-mono text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-red-400' : 'text-red-700'}`}>
              危险操作 (Danger Zone)
            </h2>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <p className="text-xs opacity-80 max-w-sm">
                彻底清除此端或本地浏览器中缓存的所有剪贴板历史记录、置顶素材及草稿。此操作不可逆。
              </p>
              
              {!showClearConfirm ? (
                <button 
                  onClick={() => setShowClearConfirm(true)}
                  className="px-4 py-2.5 border-2 border-red-600 text-xs font-mono font-bold text-red-600 hover:bg-red-600 hover:text-white transition-colors flex items-center justify-center gap-1 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                  数据打包清空
                </button>
              ) : (
                <div className="flex gap-2 shrink-0">
                  <button 
                    onClick={() => {
                      onClearAllData();
                      setShowClearConfirm(false);
                      onClose();
                    }}
                    className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold font-mono border-2 border-red-600 active:scale-95 hover:bg-red-700 hover:border-red-700"
                  >
                    确定清空
                  </button>
                  <button 
                    onClick={() => setShowClearConfirm(false)}
                    className="px-3 py-1.5 border-2 border-neutral-400 text-neutral-500 hover:text-black dark:hover:text-white dark:border-neutral-600 text-xs font-bold font-mono"
                  >
                    取消
                  </button>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
