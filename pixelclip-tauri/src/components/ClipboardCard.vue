<script setup lang="ts">
import { ref } from 'vue';
import { ClipItem } from '../types';
import { copyToClipboard } from '../services/clipboard';
import {
  Pin,
  PinOff,
  Trash2,
  Copy,
  Code,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  ArrowUpRight,
  Check,
  RotateCcw,
  Sparkles,
  Tag as TagIcon,
  Laptop,
  Smartphone,
  Eye,
  Hash
} from 'lucide-vue-next';

const props = withDefaults(defineProps<{
  item: ClipItem;
  layoutMode: 'list' | 'grid' | 'column' | 'gallery';
  isInsideTrash?: boolean;
}>(), {
  isInsideTrash: false
});

const emit = defineEmits<{
  (e: 'copy', content: string): void;
  (e: 'togglePin', id: string): void;
  (e: 'delete', id: string): void;
  (e: 'restore', id: string): void;
  (e: 'filterTag', tag: string): void;
}>();

const copied = ref(false);
const showOcr = ref(false);
const ocrCopied = ref(false);

const handleCopyClick = () => {
  emit('copy', props.item.content);
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 1800);
};

const handleCopyOcr = async () => {
  if (!props.item.ocr_text) return;
  try {
    await copyToClipboard(props.item.ocr_text);
    ocrCopied.value = true;
    setTimeout(() => {
      ocrCopied.value = false;
    }, 1800);
  } catch (err) {
    console.error(err);
  }
};

// Determine type label
const getTypeLabel = () => {
  switch (props.item.type) {
    case 'code': return props.item.codeLanguage || '代码';
    case 'image': return '图片';
    case 'link': return '链接';
    case 'note': return '备忘';
    default: return '文本';
  }
};
</script>

<template>
  <article 
    class="sketch-card border-2 border-black flex flex-col group relative transition-all duration-200 shadow-[4px_4px_0_0_#000000] hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_#000000] bg-white text-black text-left"
    :class="[
      layoutMode === 'list' && 'w-full',
      layoutMode === 'grid' && 'min-h-[160px] flex flex-col justify-between',
      layoutMode === 'column' && 'break-inside-avoid mb-6 w-full',
      layoutMode === 'gallery' && 'aspect-square flex flex-col justify-between overflow-hidden'
    ]"
  >
    <!-- Decorative Pinned Corner Icon for pinned state -->
    <div 
      v-if="!isInsideTrash && item.pinned && layoutMode === 'list'"
      class="absolute -top-3 -right-3 bg-black text-white w-7 h-7 flex items-center justify-center transform rotate-12 border-2 border-black z-10 font-mono shadow-sm"
    >
      <Pin class="w-4 h-4 text-white fill-white" />
    </div>

    <!-- Card Header -->
    <div class="px-4 py-2 bg-neutral-100 border-b-2 border-black flex justify-between items-center bg-gradient-to-b from-neutral-50 to-neutral-200">
      <div class="flex items-center gap-1.5 bg-white px-2 py-0.5 border border-black font-mono text-[10px] font-bold uppercase tracking-tight">
        <Code v-if="item.type === 'code'" class="w-4 h-4 text-black" />
        <ImageIcon v-else-if="item.type === 'image'" class="w-4 h-4 text-black" />
        <LinkIcon v-else-if="item.type === 'link'" class="w-4 h-4 text-black" />
        <Pin v-else-if="item.type === 'note'" class="w-4 h-4 text-black fill-neutral-600" />
        <FileText v-else class="w-4 h-4 text-black" />
        
        <span>{{ getTypeLabel() }}</span>
      </div>

      <!-- Toolbar -->
      <div class="flex gap-1 bg-white px-1 py-0.5 border border-black font-mono">
        <template v-if="isInsideTrash">
          <button 
            @click.stop="emit('restore', item.id)"
            class="p-1 hover:bg-black hover:text-white transition-colors cursor-pointer"
            title="恢复到原版页面"
          >
            <RotateCcw class="w-3.5 h-3.5" />
          </button>
          <button 
            @click.stop="emit('delete', item.id)"
            class="p-1 hover:bg-red-600 hover:text-white text-red-600 transition-colors cursor-pointer"
            title="永久擦除"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </template>
        
        <template v-else>
          <!-- Copy control -->
          <button 
            @click.stop="handleCopyClick"
            class="p-1 hover:bg-black hover:text-white transition-colors cursor-pointer"
            :class="copied && 'bg-emerald-600 text-white hover:bg-emerald-700'"
            title="一键复制到系统"
          >
            <Check v-if="copied" class="w-3.5 h-3.5" />
            <Copy v-else class="w-3.5 h-3.5" />
          </button>

          <!-- Toggle Clip Pinned -->
          <button 
            @click.stop="emit('togglePin', item.id)"
            class="p-1 hover:bg-black hover:text-white transition-colors cursor-pointer"
            title="item.pinned ? '取消置顶' : '置顶常驻'"
          >
            <PinOff v-if="item.pinned" class="w-3.5 h-3.5" />
            <Pin v-else class="w-3.5 h-3.5" />
          </button>

          <!-- Move to Recycle Bin -->
          <button 
            @click.stop="emit('delete', item.id)"
            class="p-1 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
            title="移至回收站"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </template>
      </div>
    </div>

    <!-- Card Content -->
    <div class="p-4 flex-1 bg-white flex flex-col justify-between overflow-hidden relative">
      <!-- Subtle background pixel dither on hover -->
      <div class="absolute inset-0 bg-neutral-900/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none dither-bg-dark" />

      <!-- Metadata row: Originating device and source application -->
      <div class="z-10 flex items-center gap-1 text-[9px] font-mono text-neutral-500 mb-2.5 pb-2 border-b border-dashed border-neutral-200">
        <Laptop v-if="!item.device_id?.includes('iphone')" class="w-3 h-3 text-neutral-400 shrink-0" />
        <Smartphone v-else class="w-3 h-3 text-neutral-400 shrink-0" />
        <span class="font-bold underline text-neutral-700 capitalize shrink-0 select-all">{{ item.device_id || 'mac_studio' }}</span>
        <span class="opacity-40 select-none">•</span>
        <span class="bg-neutral-100 dark:bg-neutral-200 border text-neutral-700 border-neutral-300 px-1 py-0.2 select-none select-all">{{ item.source_app || 'System' }}</span>
        <span v-if="item.content_hash" class="ml-auto opacity-70 flex items-center gap-0.5" title="SHA-256 Checksum key">
          <Hash class="w-2.5 h-2.5" /> {{ item.content_hash }}
        </span>
      </div>

      <div class="z-10 w-full overflow-hidden">
        <!-- Text Type -->
        <p 
          v-if="item.type === 'text'"
          class="font-mono text-xs text-neutral-800 break-words font-medium leading-relaxed"
          :class="[
            (layoutMode === 'grid' || layoutMode === 'gallery') ? 'line-clamp-3' : 'line-clamp-6'
          ]"
        >
          {{ item.content }}
        </p>

        <!-- Code Type -->
        <div 
          v-else-if="item.type === 'code'"
          class="w-full text-left font-mono text-[11px] leading-relaxed bg-neutral-50 border border-neutral-200 p-2.5 overflow-x-auto select-all max-h-48"
        >
          <pre class="text-black"><code>{{ item.content }}</code></pre>
        </div>

        <!-- Image Type -->
        <div v-else-if="item.type === 'image'" class="flex flex-col gap-2 w-full">
          <div v-if="item.imageUrl" class="relative w-full aspect-video border border-black bg-neutral-100 overflow-hidden shrink-0">
            <img 
              :src="item.imageUrl" 
              :alt="item.title || 'Clip Image'" 
              class="w-full h-full object-cover grayscale contrast-125 hover:scale-105 transition-transform duration-300"
              referrerpolicy="no-referrer"
            />
            <!-- Digital Brutalist retro shader -->
            <div class="absolute inset-0 bg-neutral-900/10 pointer-events-none mix-blend-multiply dither-bg-dark" />
          </div>
          <div v-else class="w-full h-24 border border-dashed border-neutral-400 bg-neutral-50 flex items-center justify-center font-mono text-xs opacity-60">
            <ImageIcon class="w-6 h-6 mr-2" /> 无预览图
          </div>
          <span v-if="item.title" class="font-mono text-[11px] truncate block opacity-80 mt-1">
            文件名: {{ item.title }}
          </span>
        </div>

        <!-- Link Type -->
        <div v-else-if="item.type === 'link'" class="flex flex-col gap-2 w-full">
          <h4 v-if="item.title" class="font-mono text-xs font-bold text-black group-hover:underline underline-offset-2 flex items-center gap-1">
            {{ item.title }}
            <ArrowUpRight class="w-3 h-3 text-neutral-500 inline shrink-0" />
          </h4>
          <p v-if="item.subtitle" class="text-[11px] text-neutral-600 line-clamp-2 leading-relaxed">
            {{ item.subtitle }}
          </p>
          <a 
            :href="item.content"
            target="_blank"
            rel="noreferrer"
            class="mt-1 inline-block font-mono text-[11px] text-neutral-800 bg-neutral-100 border border-black px-2 py-1 w-fit hover:bg-black hover:text-white transition-colors truncate max-w-full"
          >
            {{ item.content }}
          </a>
        </div>

        <!-- Note Type -->
        <div v-else-if="item.type === 'note'" class="flex flex-col justify-center py-4 text-center">
          <p class="font-mono text-sm md:text-base font-bold text-black leading-snug tracking-tight">
            {{ item.content }}
          </p>
        </div>

        <!-- OCR Panel for image clips -->
        <div v-if="item.type === 'image' && item.ocr_text" class="mt-3.5 border-2 border-dashed border-black p-2 font-mono text-[10px] bg-neutral-50">
          <button 
            type="button"
            @click.stop="showOcr = !showOcr"
            class="w-full flex items-center justify-between font-extrabold uppercase tracking-wider text-black cursor-pointer border-0 bg-transparent py-0.5"
          >
            <span class="flex items-center gap-1.5">
              <Eye class="w-3.5 h-3.5" /> 📝 OCR 智能文本识别
            </span>
            <span>{{ showOcr ? '▲ 收起 CLOSE' : '▼ 提取 EXTRACT' }}</span>
          </button>
          <div v-if="showOcr" class="mt-2 pt-2 border-t border-dashed border-black text-neutral-800 text-left relative">
            <p class="whitespace-pre-wrap select-all bg-white border border-black p-2 leading-relaxed text-[11px] font-medium text-black">
              {{ item.ocr_text }}
            </p>
            <button 
              type="button"
              @click.stop="handleCopyOcr"
              class="mt-1.5 w-full py-1.5 text-center bg-black hover:bg-neutral-800 text-white transition-colors text-[9px] font-bold tracking-widest uppercase cursor-pointer border-0"
            >
              {{ ocrCopied ? '✓ 已复制 OCR 识别文本' : '📋 复制识别到的文本' }}
            </button>
          </div>
        </div>

        <!-- Tags List display tags click-to-filter -->
        <div v-if="item.tags && item.tags.length > 0" class="flex flex-wrap gap-1 mt-3.5 z-10">
          <button 
            v-for="tag in item.tags" 
            :key="tag"
            @click.stop="emit('filterTag', tag)"
            class="flex items-center gap-0.5 px-2 py-0.5 bg-neutral-100 hover:bg-black hover:text-white dark:hover:bg-neutral-900 border border-neutral-300 hover:border-black font-mono text-[9px] font-bold tracking-tight cursor-pointer transition-colors"
          >
            <TagIcon class="w-2 text-neutral-500" />
            #{{ tag }}
          </button>
        </div>

      </div>

      <!-- Copy confirmation banner -->
      <div 
        v-if="copied"
        class="absolute inset-x-0 bottom-0 bg-black text-white px-2 py-1 flex items-center justify-center gap-1 font-mono text-[10px] uppercase font-bold tracking-wider animate-slide-up z-20"
      >
        <Sparkles class="w-3.5 h-3.5 text-yellow-300" /> 已拷贝到剪贴板！
      </div>
    </div>

    <!-- Card Footer -->
    <div class="px-4 py-1.5 border-t border-dashed border-black font-mono text-[10px] text-neutral-600 flex justify-between items-center bg-neutral-50">
      <span>{{ item.timestamp }}</span>
      <span v-if="isInsideTrash && item.remainingDays !== undefined" class="text-red-600 font-bold">
        剩余 {{ item.remainingDays }} 天
      </span>
      <span v-else>
        {{ item.sizeInfo || (item.content ? `${item.content.length} 字符` : '') }}
      </span>
    </div>
  </article>
</template>
