import React, { useState, useEffect } from 'react';
import { ClipItem } from '../types';
import { 
  FileEdit, 
  Plus, 
  Trash2, 
  ClipboardCopy, 
  Sparkles, 
  Check, 
  Save, 
  FileText,
  Clock
} from 'lucide-react';

interface DraftsWorkspaceProps {
  drafts: ClipItem[];
  onAddDraft: (title: string, content: string) => void;
  onUpdateDraft: (id: string, updates: Partial<ClipItem>) => void;
  onDeleteDraft: (id: string) => void;
  onCopyToClipboard: (content: string) => void;
  isDarkMode: boolean;
}

export default function DraftsWorkspace({
  drafts,
  onAddDraft,
  onUpdateDraft,
  onDeleteDraft,
  onCopyToClipboard,
  isDarkMode
}: DraftsWorkspaceProps) {
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(
    drafts.length > 0 ? drafts[0].id : null
  );
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [isSaved, setIsSaved] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Synchronize on selected draft changed
  const activeDraft = drafts.find(d => d.id === selectedDraftId);

  useEffect(() => {
    if (activeDraft) {
      setEditTitle(activeDraft.title || '无标题草稿');
      setEditContent(activeDraft.content);
      setIsSaved(true);
    } else {
      setEditTitle('');
      setEditContent('');
      setIsSaved(true);
    }
  }, [selectedDraftId, activeDraft]);

  // Handle auto-save back to parent state
  useEffect(() => {
    if (!selectedDraftId || !activeDraft) return;

    // Check if there are real changes
    const titleChanged = editTitle !== (activeDraft.title || '');
    const contentChanged = editContent !== activeDraft.content;

    if (titleChanged || contentChanged) {
      setIsSaved(false);
      const timer = setTimeout(() => {
        onUpdateDraft(selectedDraftId, {
          title: editTitle,
          content: editContent,
          timestamp: '刚才',
          sizeInfo: `${editContent.length} 字`
        });
        setIsSaved(true);
      }, 800); // 800ms debounce auto-saving

      return () => clearTimeout(timer);
    }
  }, [editTitle, editContent, selectedDraftId]);

  const handleCreateNew = () => {
    const defaultTitle = `草稿 #${drafts.length + 1}`;
    onAddDraft(defaultTitle, '在这里写下初始段落或是要复制的代码...');
  };

  const handleCopyToSystem = () => {
    if (!editContent) return;
    onCopyToClipboard(editContent);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  return (
    <div className={`grid grid-cols-1 md:grid-cols-12 border-2 border-black max-h-[700px] shadow-[4px_4px_0_0_#000000] ${
      isDarkMode ? 'border-white bg-neutral-900 text-white shadow-[4px_4px_0_0_white]' : 'bg-white text-black'
    }`}>
      {/* Sidebar: Master Item Selector */}
      <div className={`col-span-1 md:col-span-4 border-b-2 md:border-b-0 md:border-r-2 border-black flex flex-col justify-between overflow-y-auto min-h-[260px] max-h-[300px] md:max-h-[600px] ${
        isDarkMode ? 'border-white bg-neutral-950' : 'bg-neutral-50'
      }`}>
        <div className="p-3 border-b-2 border-black dark:border-white flex justify-between items-center bg-white dark:bg-black">
          <span className="font-mono text-xs font-extrabold flex items-center gap-1.5 uppercase tracking-wide">
            <FileText className="w-4 h-4 text-black dark:text-white" />
            草稿列表 ({drafts.length})
          </span>
          <button 
            type="button"
            onClick={handleCreateNew}
            className={`p-1.5 border border-black dark:border-white flex items-center justify-center hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer`}
            title="添加空草稿"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 divide-y divide-dotted divide-neutral-400 overflow-y-auto">
          {drafts.length === 0 ? (
            <div className="p-6 text-center font-mono text-xs opacity-50">
              暂无任何草稿素材，点击上方加号立即新增草稿
            </div>
          ) : (
            drafts.map((d) => {
              const isActive = d.id === selectedDraftId;
              return (
                <button
                  key={d.id}
                  onClick={() => setSelectedDraftId(d.id)}
                  className={`w-full text-left p-3.5 transition-all text-xs flex flex-col gap-1 cursor-pointer ${
                    isActive 
                      ? 'bg-black text-white dark:bg-white dark:text-black font-extrabold' 
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="font-mono truncate flex-1">
                      {d.title || '无标题草稿'}
                    </span>
                    <span className={`text-[10px] scale-90 opacity-60 font-mono grow-0 shrink-0 ${isActive ? 'text-white dark:text-black' : ''}`}>
                      {d.timestamp}
                    </span>
                  </div>
                  <p className={`line-clamp-2 text-[11px] font-mono leading-normal-relaxed ${
                    isActive ? 'text-neutral-200 dark:text-neutral-800' : 'text-neutral-600 dark:text-neutral-300'
                  }`}>
                    {d.content || '(空内容)'}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Editor Main Canvas Interface */}
      <div className="col-span-1 md:col-span-8 flex flex-col justify-between p-4 md:p-6 bg-white dark:bg-neutral-900 min-h-[360px] md:h-[600px] overflow-hidden">
        {activeDraft ? (
          <div className="flex flex-col h-full justify-between gap-4">
            {/* Field Options Header */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-dashed dark:border-neutral-700 border-neutral-300">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border flex items-center gap-1 ${
                    isSaved ? 'text-emerald-700 border-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:border-emerald-300 dark:bg-emerald-950/20' : 'text-amber-700 border-amber-700 bg-amber-50 dark:text-amber-300 dark:border-amber-300 dark:bg-amber-950/20'
                  }`}>
                    <Clock className="w-3 h-3 animate-spin duration-1000" />
                    {isSaved ? '已自动保存' : '保存中...'}
                  </span>
                  <span className="text-[11px] font-mono opacity-60">
                    字数: {editContent.length} 字符
                  </span>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={handleCopyToSystem}
                    disabled={!editContent}
                    className={`px-3 py-1.5 border border-black dark:border-white font-mono text-xs font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                      copyFeedback ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-400 dark:text-neutral-900 dark:border-emerald-400' : ''
                    }`}
                  >
                    {copyFeedback ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> 已复制到剪存
                      </>
                    ) : (
                      <>
                        <ClipboardCopy className="w-3.5 h-3.5" /> 复制草稿段
                      </>
                    )}
                  </button>

                  <button 
                    onClick={() => {
                      onDeleteDraft(activeDraft.id);
                      setSelectedDraftId(drafts.length > 1 ? drafts.filter(x => x.id !== activeDraft.id)[0].id : null);
                    }}
                    className="px-3 py-1.5 border-2 border-red-600 text-red-600 dark:border-red-500 dark:text-red-500 font-mono text-xs font-bold hover:bg-red-600 hover:text-white dark:hover:bg-red-500 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    移入回收
                  </button>
                </div>
              </div>

              {/* Editable Areas */}
              <div className="flex flex-col gap-2">
                <input 
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="草稿标题..."
                  className="font-mono text-sm md:text-base font-bold bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 py-1.5 focus:outline-hidden focus:border-black dark:focus:border-white text-black dark:text-white"
                />
              </div>
            </div>

            {/* Editable Content Frame */}
            <div className="flex-1 flex flex-col">
              <textarea 
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="在此录入草稿段落，任何文字变化将即时在前端进行本地自动备份，您可以直接安全退出。点击复制即可捕捉至全局。"
                className="w-full flex-1 p-3 font-mono text-xs md:text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 focus:outline-hidden focus:border-black dark:focus:border-white resize-none text-black dark:text-white leading-relaxed"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center opacity-70">
            <span className="w-16 h-16 border-4 border-dashed border-neutral-400 rounded-lg flex items-center justify-center">
              <FileEdit className="w-8 h-8 opacity-60" />
            </span>
            <div>
              <h4 className="font-mono text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase">未选中任何草稿</h4>
              <p className="font-mono text-[11px] opacity-60 mt-1 max-w-sm">
                点击左侧列表添加按钮或选择已有记录，立即在轻量级防丢失草稿箱编写素材。
              </p>
            </div>
            <button 
              onClick={handleCreateNew}
              className={`px-4 py-2 border-2 text-xs font-mono font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors ${
                isDarkMode ? 'border-white' : 'border-black'
              }`}
            >
              全新创建草稿
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
