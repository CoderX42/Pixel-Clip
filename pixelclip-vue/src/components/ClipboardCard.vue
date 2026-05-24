<script setup lang="ts">
import { ref } from 'vue';
import { ClipItem } from '../types';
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
  Sparkles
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
}>();

const copied = ref(false);

const handleCopyClick = () => {
  emit('copy', props.item.content);
  copied.value = true;
  setTimeout(() => {
    copied.value = false;
  }, 1800);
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
