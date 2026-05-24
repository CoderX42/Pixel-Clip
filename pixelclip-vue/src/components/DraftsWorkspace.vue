<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { ClipItem } from '../types';
import { 
  FileEdit, 
  Plus, 
  Trash2, 
  ClipboardCopy, 
  Check, 
  FileText,
  Clock
} from 'lucide-vue-next';

const props = defineProps<{
  drafts: ClipItem[];
  isDarkMode: boolean;
}>();

const emit = defineEmits<{
  (e: 'addDraft', title: string, content: string): void;
  (e: 'updateDraft', id: string, updates: Partial<ClipItem>): void;
  (e: 'deleteDraft', id: string): void;
  (e: 'copyToClipboard', content: string): void;
}>();

const selectedDraftId = ref<string | null>(
  props.drafts.length > 0 ? props.drafts[0].id : null
);
const editTitle = ref('');
const editContent = ref('');
const isSaved = ref(true);
const copyFeedback = ref(false);

// Find active draft
const activeDraft = computed(() => {
  return props.drafts.find(d => d.id === selectedDraftId.value);
});

// Guard selected draft fallback if draft count updates or deletions happen
watch(() => props.drafts, (newDrafts) => {
  if (selectedDraftId.value && !newDrafts.find(d => d.id === selectedDraftId.value)) {
    selectedDraftId.value = newDrafts.length > 0 ? newDrafts[0].id : null;
  } else if (!selectedDraftId.value && newDrafts.length > 0) {
    selectedDraftId.value = newDrafts[0].id;
  }
}, { deep: true });

// Synchronize values when active draft changes
watch(activeDraft, (newDraft) => {
  if (newDraft) {
    editTitle.value = newDraft.title || '无标题草稿';
    editContent.value = newDraft.content;
    isSaved.value = true;
  } else {
    editTitle.value = '';
    editContent.value = '';
    isSaved.value = true;
  }
}, { immediate: true });

// Debounced auto-save handler on keyboard typing changes
let saveTimer: ReturnType<typeof setTimeout> | null = null;

const onFieldChanged = () => {
  const currentDraft = activeDraft.value;
  if (!selectedDraftId.value || !currentDraft) return;

  const titleChanged = editTitle.value !== (currentDraft.title || '');
  const contentChanged = editContent.value !== currentDraft.content;

  if (titleChanged || contentChanged) {
    isSaved.value = false;
    
    if (saveTimer) clearTimeout(saveTimer);
    
    saveTimer = setTimeout(() => {
      emit('updateDraft', selectedDraftId.value!, {
        title: editTitle.value,
        content: editContent.value,
        timestamp: '刚才',
        sizeInfo: `${editContent.value.length} 字`
      });
      isSaved.value = true;
    }, 800);
  }
};

const handleCreateNew = () => {
  const defaultTitle = `草稿 #${props.drafts.length + 1}`;
  emit('addDraft', defaultTitle, '在这里写下初始段落或是要复制的代码...');
};

const handleCopyToSystem = () => {
  if (!editContent.value) return;
  emit('copyToClipboard', editContent.value);
  copyFeedback.value = true;
  setTimeout(() => {
    copyFeedback.value = false;
  }, 2000);
};

const handleDeleteClick = () => {
  if (!activeDraft.value) return;
  const targetId = activeDraft.value.id;
  
  // Find next draft ID to select after deletion
  const remaining = props.drafts.filter(x => x.id !== targetId);
  const nextId = remaining.length > 0 ? remaining[0].id : null;
  
  emit('deleteDraft', targetId);
  selectedDraftId.value = nextId;
};
</script>

<template>
  <div 
    class="grid grid-cols-1 md:grid-cols-12 border-2 border-black max-h-[700px] shadow-[4px_4px_0_0_#000000]"
    :class="[
      isDarkMode ? 'border-white bg-neutral-900 text-white shadow-[4px_4px_0_0_white]' : 'bg-white text-black'
    ]"
  >
    <!-- Sidebar Selector -->
    <div 
      class="col-span-1 md:col-span-4 border-b-2 md:border-b-0 md:border-r-2 border-black flex flex-col justify-between overflow-y-auto min-h-[260px] max-h-[300px] md:max-h-[600px]"
      :class="isDarkMode ? 'border-white bg-neutral-950' : 'bg-neutral-50'"
    >
      <div class="p-3 border-b-2 border-black dark:border-white flex justify-between items-center bg-white dark:bg-black">
        <span class="font-mono text-xs font-extrabold flex items-center gap-1.5 uppercase tracking-wide">
          <FileText class="w-4 h-4" :class="isDarkMode ? 'text-white' : 'text-black'" />
          草稿列表 ({{ drafts.length }})
        </span>
        <button 
          type="button"
          @click="handleCreateNew"
          class="p-1.5 border border-black dark:border-white flex items-center justify-center hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
          title="添加空草稿"
        >
          <Plus class="w-4 h-4" />
        </button>
      </div>

      <div class="flex-1 divide-y divide-dotted divide-neutral-400 overflow-y-auto">
        <div v-if="drafts.length === 0" class="p-6 text-center font-mono text-xs opacity-50">
          暂无任何草稿素材，点击上方加号立即新增草稿
        </div>
        <template v-else>
          <button
            v-for="d in drafts"
            :key="d.id"
            @click="selectedDraftId = d.id"
            class="w-full text-left p-3.5 transition-all text-xs flex flex-col gap-1 cursor-pointer"
            :class="[
              d.id === selectedDraftId 
                ? 'bg-black text-white dark:bg-white dark:text-black font-extrabold' 
                : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
            ]"
          >
            <div class="flex justify-between items-start gap-2">
              <span class="font-mono truncate flex-1">
                {{ d.title || '无标题草稿' }}
              </span>
              <span 
                class="text-[10px] scale-90 opacity-60 font-mono grow-0 shrink-0"
                :class="d.id === selectedDraftId ? 'text-white dark:text-black' : ''"
              >
                {{ d.timestamp }}
              </span>
            </div>
            <p 
              class="line-clamp-2 text-[11px] font-mono leading-normal-relaxed"
              :class="[
                d.id === selectedDraftId 
                  ? 'text-neutral-200 dark:text-neutral-800' 
                  : 'text-neutral-600 dark:text-neutral-300'
              ]"
            >
              {{ d.content || '(空内容)' }}
            </p>
          </button>
        </template>
      </div>
    </div>

    <!-- Editor Main Canvas -->
    <div class="col-span-1 md:col-span-8 flex flex-col justify-between p-4 md:p-6 bg-white dark:bg-neutral-900 min-h-[360px] md:h-[600px] overflow-hidden">
      <div v-if="activeDraft" class="flex flex-col h-full justify-between gap-4">
        <!-- Header Actions -->
        <div class="flex flex-col gap-3">
          <div class="flex flex-col sm:flex-row justify-between sm:items-center gap-2 pb-3 border-b border-dashed dark:border-neutral-700 border-neutral-300">
            <div class="flex items-center gap-2">
              <span 
                class="px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border flex items-center gap-1"
                :class="[
                  isSaved 
                    ? 'text-emerald-700 border-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:border-emerald-300 dark:bg-emerald-950/20' 
                    : 'text-amber-700 border-amber-700 bg-amber-50 dark:text-amber-300 dark:border-amber-300 dark:bg-amber-950/20'
                ]"
              >
                <Clock class="w-3 h-3" :class="!isSaved && 'animate-spin'" />
                {{ isSaved ? '已自动保存' : '保存中...' }}
              </span>
              <span class="text-[11px] font-mono opacity-60">
                字数: {{ editContent.length }} 字符
              </span>
            </div>

            <div class="flex gap-2">
              <button 
                @click="handleCopyToSystem"
                :disabled="!editContent"
                class="px-3 py-1.5 border border-black dark:border-white font-mono text-xs font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                :class="copyFeedback ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-400 dark:text-neutral-900 dark:border-emerald-400' : ''"
              >
                <Check v-if="copyFeedback" class="w-3.5 h-3.5" />
                <ClipboardCopy v-else class="w-3.5 h-3.5" />
                {{ copyFeedback ? '已复制到剪存' : '复制草稿段' }}
              </button>

              <button 
                @click="handleDeleteClick"
                class="px-3 py-1.5 border-2 border-red-600 text-red-600 dark:border-red-500 dark:text-red-500 font-mono text-xs font-bold hover:bg-red-600 hover:text-white dark:hover:bg-red-500 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Trash2 class="w-3.5 h-3.5" />
                移入回收
              </button>
            </div>
          </div>

          <!-- Title Edit input -->
          <div class="flex flex-col gap-2">
            <input 
              type="text"
              v-model="editTitle"
              @input="onFieldChanged"
              placeholder="草稿标题..."
              class="font-mono text-sm md:text-base font-bold bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 py-1.5 focus:outline-hidden focus:border-black dark:focus:border-white text-black dark:text-white"
            />
          </div>
        </div>

        <!-- Editable Area -->
        <div class="flex-1 flex flex-col">
          <textarea 
            v-model="editContent"
            @input="onFieldChanged"
            placeholder="在此录入草稿段落，任何文字变化将即时在前端进行本地自动备份，您可以直接安全退出。点击复制即可捕捉至全局。"
            class="w-full flex-1 p-3 font-mono text-xs md:text-sm bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-800 focus:outline-hidden focus:border-black dark:focus:border-white resize-none text-black dark:text-white leading-relaxed"
          />
        </div>
      </div>
      
      <!-- No selected state fallback -->
      <div v-else class="flex flex-col items-center justify-center h-full gap-4 text-center opacity-70">
        <span class="w-16 h-16 border-4 border-dashed border-neutral-400 rounded-lg flex items-center justify-center">
          <FileEdit class="w-8 h-8 opacity-60" />
        </span>
        <div>
          <h4 class="font-mono text-xs font-bold text-neutral-800 dark:text-neutral-200 uppercase">未选中任何草稿</h4>
          <p class="font-mono text-[11px] opacity-60 mt-1 max-w-sm">
            点击左侧列表添加按钮或选择已有记录，立即在轻量级防丢失草稿箱编写素材。
          </p>
        </div>
        <button 
          @click="handleCreateNew"
          class="px-4 py-2 border-2 text-xs font-mono font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
          :class="isDarkMode ? 'border-white' : 'border-black'"
        >
          全新创建草稿
        </button>
      </div>
    </div>
  </div>
</template>
