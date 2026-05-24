import React, { useState } from 'react';
import { ClipItem } from '../types';
import { 
  Pin, 
  PinOff, 
  Trash2, 
  Copy, 
  ExternalLink, 
  Code, 
  FileText, 
  Image as ImageIcon, 
  Link as LinkIcon, 
  ArrowUpRight, 
  Check, 
  RotateCcw,
  Sparkles
} from 'lucide-react';

interface ClipboardCardProps {
  item: ClipItem;
  layoutMode: 'list' | 'grid' | 'column' | 'gallery';
  onCopy: (content: string) => void;
  onTogglePin: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore?: (id: string) => void;
  isInsideTrash?: boolean;
}

export default function ClipboardCard({
  item,
  layoutMode,
  onCopy,
  onTogglePin,
  onDelete,
  onRestore,
  isInsideTrash = false
}: ClipboardCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCopy(item.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  // Determine width based on layout
  let cardClass = "";
  if (layoutMode === 'list') {
    cardClass = "w-full";
  } else if (layoutMode === 'grid') {
    cardClass = "min-h-[160px] flex flex-col justify-between";
  } else if (layoutMode === 'column') {
    cardClass = "break-inside-avoid mb-6 w-full";
  } else if (layoutMode === 'gallery') {
    cardClass = "aspect-square flex flex-col justify-between overflow-hidden";
  }

  // Icon selector based on type
  const getTypeIcon = () => {
    switch (item.type) {
      case 'code': return <Code className="w-4 h-4 text-black dark:text-black" />;
      case 'image': return <ImageIcon className="w-4 h-4 text-black dark:text-black" />;
      case 'link': return <LinkIcon className="w-4 h-4 text-black dark:text-black" />;
      case 'note': return <Pin className="w-4 h-4 text-black dark:text-black fill-neutral-600" />;
      default: return <FileText className="w-4 h-4 text-black dark:text-black" />;
    }
  };

  const getTypeLabel = () => {
    switch (item.type) {
      case 'code': return item.codeLanguage || '代码';
      case 'image': return '图片';
      case 'link': return '链接';
      case 'note': return '备忘';
      default: return '文本';
    }
  };

  return (
    <article 
      className={`sketch-card border-2 border-black flex flex-col group relative transition-all duration-200 shadow-[4px_4px_0_0_#000000] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#000000] bg-white text-black text-left ${cardClass}`}
    >
      {/* Decorative Pinned Corner Icon for pinned state */}
      {!isInsideTrash && item.pinned && layoutMode === 'list' && (
        <div className="absolute -top-3 -right-3 bg-black text-white w-7 h-7 flex items-center justify-center transform rotate-12 border-2 border-black z-10 font-mono shadow-sm">
          <Pin className="w-4 h-4 text-white fill-white" />
        </div>
      )}

      {/* Card Header (Authentic Dithered / high-contrast styled header) */}
      <div className="px-4 py-2 bg-neutral-100 border-b-2 border-black flex justify-between items-center bg-linear-to-b from-neutral-50 to-neutral-200">
        <div className="flex items-center gap-1.5 bg-white px-2 py-0.5 border border-black font-mono text-[10px] font-bold uppercase tracking-tight">
          {getTypeIcon()}
          <span>{getTypeLabel()}</span>
        </div>

        {/* Toolbar (Visible standard or on hover in grid grids for fidelity) */}
        <div className="flex gap-1 bg-white px-1 py-0.5 border border-black font-mono">
          {isInsideTrash ? (
            <>
              {onRestore && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onRestore(item.id); }}
                  className="p-1 hover:bg-black hover:text-white transition-colors"
                  title="恢复到原版页面"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                className="p-1 hover:bg-red-600 hover:text-white text-red-600 transition-colors"
                title="永久擦除"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              {/* Copy control */}
              <button 
                onClick={handleCopyClick}
                className={`p-1 hover:bg-black hover:text-white transition-colors ${copied ? 'bg-emerald-600 text-white' : ''}`}
                title="一键复制到系统"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

              {/* Toggle Clip Pinned */}
              <button 
                onClick={(e) => { e.stopPropagation(); onTogglePin(item.id); }}
                className="p-1 hover:bg-black hover:text-white transition-colors"
                title={item.pinned ? "取消置顶" : "置顶常驻"}
              >
                {item.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
              </button>

              {/* Move to Recycle Bin */}
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                className="p-1 hover:bg-red-500 hover:text-white transition-colors"
                title="移至回收站"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Specific Material Layout Rendering based on type */}
      <div className="p-4 flex-1 bg-white flex flex-col justify-between overflow-hidden relative">
        {/* Subtle background pixel dither on hover */}
        <div className="absolute inset-0 bg-neutral-900/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none dither-bg-dark" />

        {/* Content switch */}
        <div className="z-10 w-full overflow-hidden">
          {item.type === 'text' && (
            <p className={`font-mono text-xs text-neutral-800 break-words font-medium leading-relaxed ${
              layoutMode === 'grid' || layoutMode === 'gallery' ? 'line-clamp-3' : 'line-clamp-6'
            }`}>
              {item.content}
            </p>
          )}

          {item.type === 'code' && (
            <div className="w-full text-left font-mono text-[11px] leading-relaxed bg-neutral-50 border border-neutral-200 p-2.5 overflow-x-auto select-all max-h-48">
              <pre className="text-black"><code>{item.content}</code></pre>
            </div>
          )}

          {item.type === 'image' && (
            <div className="flex flex-col gap-2 w-full">
              {item.imageUrl ? (
                <div className="relative w-full aspect-video border border-black bg-neutral-100 overflow-hidden shrink-0">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title || "Clip Image"} 
                    className="w-full h-full object-cover grayscale contrast-125 hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  {/* Digital Brutalist retro shader */}
                  <div className="absolute inset-0 bg-neutral-900/10 pointer-events-none mix-blend-multiply dither-bg-dark" />
                </div>
              ) : (
                <div className="w-full h-24 border border-dashed border-neutral-400 bg-neutral-50 flex items-center justify-center font-mono text-xs opacity-60">
                  <ImageIcon className="w-6 h-6 mr-2" /> 无预览图
                </div>
              )}
              {item.title && (
                <span className="font-mono text-[11px] truncate block opacity-80 mt-1">
                  文件名: {item.title}
                </span>
              )}
            </div>
          )}

          {item.type === 'link' && (
            <div className="flex flex-col gap-2 w-full">
              {item.title && (
                <h4 className="font-mono text-xs font-bold text-black group-hover:underline underline-offset-2 flex items-center gap-1">
                  {item.title}
                  <ArrowUpRight className="w-3 h-3 text-neutral-500 inline shrink-0" />
                </h4>
              )}
              {item.subtitle && (
                <p className="text-[11px] text-neutral-600 line-clamp-2 leading-relaxed">
                  {item.subtitle}
                </p>
              )}
              <a 
                href={item.content}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block font-mono text-[11px] text-neutral-800 bg-neutral-100 border border-black px-2 py-1 w-fit hover:bg-black hover:text-white transition-colors truncate max-w-full"
              >
                {item.content}
              </a>
            </div>
          )}

          {item.type === 'note' && (
            <div className="flex flex-col justify-center py-4 text-center">
              <p className="font-mono text-sm md:text-base font-bold text-black leading-snug tracking-tight">
                {item.content}
              </p>
            </div>
          )}
        </div>

        {/* Copy confirmation banner trigger */}
        {copied && (
          <div className="absolute inset-x-0 bottom-0 bg-black text-white px-2 py-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase font-bold tracking-wider animate-slide-up z-20">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" /> 已拷贝到剪贴板！
          </div>
        )}
      </div>

      {/* Card Footer (Metadata timeline) */}
      <div className="px-4 py-1.5 border-t border-dashed border-black font-mono text-[10px] text-neutral-600 flex justify-between items-center bg-neutral-50">
        <span>{item.timestamp}</span>
        {isInsideTrash && item.remainingDays !== undefined ? (
          <span className="text-red-600 font-bold">剩余 {item.remainingDays} 天</span>
        ) : (
          <span>{item.sizeInfo || (item.content ? `${item.content.length} 字符` : '')}</span>
        )}
      </div>
    </article>
  );
}
