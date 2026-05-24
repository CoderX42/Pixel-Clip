import React, { useState } from 'react';
import { ClipType } from '../types';
import { Plus, Sparkles, Code, FileText, Link, HelpCircle, AlertCircle } from 'lucide-react';

interface AddClipWidgetProps {
  onAddClip: (type: ClipType, content: string, extra?: { title?: string; subtitle?: string; codeLanguage?: string }) => void;
  isDarkMode: boolean;
}

export default function AddClipWidget({ onAddClip, isDarkMode }: AddClipWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<ClipType>('text');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('JavaScript');
  const [error, setError] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      setError('内容不能为空！');
      return;
    }

    onAddClip(type, content, {
      title: title.trim() || undefined,
      subtitle: subtitle.trim() || undefined,
      codeLanguage: type === 'code' ? codeLanguage : undefined
    });

    // Reset Form
    setContent('');
    setTitle('');
    setSubtitle('');
    setError('');
    setIsOpen(false);
  };

  const handleQuickSimulate = (preset: 'text' | 'css' | 'link' | 'note') => {
    switch (preset) {
      case 'text':
        onAddClip('text', '像素野兽派交互规范：1. 强调极具张力的单线画框 layout；2. 去除所有不必要的渐变装饰。');
        break;
      case 'css':
        onAddClip('code', '.brutal-btn {\n  border: 4px solid #000;\n  box-shadow: 4px 4px 0px #000;\n}', { codeLanguage: 'CSS' });
        break;
      case 'link':
        onAddClip('link', 'https://github.com/google/google-api-javascript-client', {
          title: 'Google API JS Client',
          subtitle: 'An elegant library to integrate Google Workspace APIs and credentials.'
        });
        break;
      case 'note':
        onAddClip('note', '记得晚上7:00和产品团队核对备份同步功能接口！');
        break;
    }
  };

  return (
    <div className={`border-2 border-black p-4 mb-8 transition-shadow duration-150 ${
      isDarkMode 
        ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' 
        : 'bg-white border-black text-black shadow-[4px_4px_0_0_#000]'
    } font-sans`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-mono font-bold flex items-center gap-1.5 uppercase tracking-wide">
            <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
            模拟剪贴板写入 (Clip Simulator)
          </h3>
          <p className="text-xs opacity-60 mt-1">
            在系统后台未运行时，可以通过此处模拟触发复制事件或输入草稿碎片。
          </p>
        </div>

        <div className="flex flex-wrap gap-2 items-center">
          <button 
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`px-4 py-2 border-2 text-xs font-mono font-bold flex items-center gap-1 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors ${
              isOpen ? 'bg-black text-white dark:bg-white dark:text-black' : ''
            } ${isDarkMode ? 'border-white' : 'border-black'}`}
          >
            <Plus className="w-3.5 h-3.5" />
            {isOpen ? '收起面板' : '录入新剪贴'}
          </button>

          {/* Preset Buttons */}
          <span className="text-xs opacity-40 font-mono hidden sm:inline px-1">|</span>
          <div className="flex flex-wrap gap-1.5">
            <button 
              onClick={() => handleQuickSimulate('text')}
              className="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
            >
              + 文本示例
            </button>
            <button 
              onClick={() => handleQuickSimulate('css')}
              className="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
            >
              + CSS示例
            </button>
            <button 
              onClick={() => handleQuickSimulate('link')}
              className="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
            >
              + 链接示例
            </button>
            <button 
              onClick={() => handleQuickSimulate('note')}
              className="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
            >
              + 备忘示例
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <form onSubmit={handleAdd} className={`mt-4 pt-4 border-t border-dashed ${isDarkMode ? 'border-white/20' : 'border-black/20'} flex flex-col gap-4 animate-slide-down`}>
          {error && (
            <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-600 p-2 text-xs flex items-center gap-1 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column: Form Controls */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold font-mono">1. 选择剪贴类型 (Type)</label>
                <div className="flex border border-black dark:border-white">
                  {(['text', 'code', 'link', 'note'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => { setType(t); setError(''); }}
                      className={`flex-1 py-1.5 text-xs font-mono font-bold border-r last:border-r-0 border-black dark:border-white capitalize transition-all ${
                        type === t 
                          ? 'bg-black text-white dark:bg-white dark:text-black' 
                          : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                      }`}
                    >
                      {t === 'text' ? '文本' : t === 'code' ? '代码' : t === 'link' ? '链接' : '备忘'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Type Properties */}
              {type === 'code' && (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold font-mono">代码编程语言</label>
                  <select 
                    value={codeLanguage} 
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    className={`border p-1.5 text-xs font-mono ${isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'}`}
                  >
                    <option value="CSS">CSS</option>
                    <option value="JavaScript">JavaScript</option>
                    <option value="TypeScript">TypeScript</option>
                    <option value="HTML">HTML</option>
                    <option value="Rust">Rust</option>
                  </select>
                </div>
              )}

              {type === 'link' && (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold font-mono">链接页面标题 (Title)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Google AI Studio"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className={`border p-1.5 text-xs font-mono ${isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'}`}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold font-mono">网页摘要 (Description)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Build models with powerful API workspace."
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      className={`border p-1.5 text-xs font-mono ${isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'}`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Payload Box */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold font-mono">
                {type === 'text' ? '2. 录入主要文本内容' : type === 'code' ? '2. 粘贴程序片段' : type === 'link' ? '2. 粘贴完整网址 URL' : '2. 写入重要备忘事情'}
              </label>
              <textarea 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  type === 'text' 
                    ? '输入任何你想记录或者发送的信息...' 
                    : type === 'code'
                    ? 'function render() {\n  return <div>PixelClip</div>;\n}'
                    : type === 'link'
                    ? 'https://ai.google.dev/pricing'
                    : '本周三和工程师审查同步功能...'
                }
                rows={4}
                className={`flex-1 border p-2 text-xs font-mono ${
                  isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'
                }`}
              />
            </div>
          </div>

          <div className="flex justify-end mt-2">
            <button 
              type="submit"
              className={`px-5 py-2.5 border-2 text-xs font-bold font-mono uppercase tracking-wider active:translate-x-0.5 active:translate-y-0.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] dark:shadow-[3px_3px_0_0_white] ${
                isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black'
              }`}
            >
              模拟触发快捷键写入 / 保存
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
