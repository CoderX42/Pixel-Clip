<script setup lang="ts">
import { ref } from 'vue';
import { ClipType } from '../types';
import { Plus, Sparkles, AlertCircle } from 'lucide-vue-next';

const props = defineProps<{
  isDarkMode: boolean;
}>();

const emit = defineEmits<{
  (e: 'addClip', type: ClipType, content: string, extra?: { 
    title?: string; 
    subtitle?: string; 
    codeLanguage?: string;
    tags?: string[];
    source_app?: string;
    device_id?: string;
    ocr_text?: string;
  }): void;
}>();

const isOpen = ref(false);
const type = ref<ClipType>('text');
const content = ref('');
const title = ref('');
const subtitle = ref('');
const codeLanguage = ref('JavaScript');
const tagsInput = ref('');
const sourceApp = ref('Chrome');
const deviceId = ref('mac_studio');
const ocrText = ref('');
const error = ref('');

const handleAdd = () => {
  if (!content.value.trim()) {
    error.value = '内容不能为空！';
    return;
  }

  emit('addClip', type.value, content.value, {
    title: title.value.trim() || undefined,
    subtitle: subtitle.value.trim() || undefined,
    codeLanguage: type.value === 'code' ? codeLanguage.value : undefined,
    tags: tagsInput.value.trim() ? tagsInput.value.split(/[，,]/).map(t => t.trim()).filter(Boolean) : undefined,
    source_app: sourceApp.value,
    device_id: deviceId.value,
    ocr_text: type.value === 'image' ? ocrText.value.trim() || undefined : undefined
  });

  // Reset Form
  content.value = '';
  title.value = '';
  subtitle.value = '';
  tagsInput.value = '';
  ocrText.value = '';
  error.value = '';
  isOpen.value = false;
};

const handleQuickSimulate = (preset: 'text' | 'css' | 'link' | 'note') => {
  switch (preset) {
    case 'text':
      emit('addClip', 'text', '像素野兽派交互规范：1. 强调极具张力的单线画框 layout；2. 去除所有不必要的渐变装饰。', {
        tags: ['像素野兽', 'UI规范'],
        source_app: 'Notion',
        device_id: 'macbook_pro'
      });
      break;
    case 'css':
      emit('addClip', 'code', '.brutal-btn {\n  border: 4px solid #000;\n  box-shadow: 4px 4px 0px #000;\n}', { 
        codeLanguage: 'CSS',
        tags: ['CSS', '手绘画框'],
        source_app: 'VS Code',
        device_id: 'mac_studio'
      });
      break;
    case 'link':
      emit('addClip', 'link', 'https://github.com/google/google-api-javascript-client', {
        title: 'Google API JS Client',
        subtitle: 'An elegant library to integrate Google Workspace APIs and credentials.',
        tags: ['JS库', 'Github', '开发套件'],
        source_app: 'Chrome',
        device_id: 'mac_studio'
      });
      break;
    case 'note':
      emit('addClip', 'note', '记得晚上7:00和产品团队核对备份同步功能接口！', {
        tags: ['待办提醒', '核心重构'],
        source_app: 'Slack',
        device_id: 'karl_iphone'
      });
      break;
  }
};
</script>

<template>
  <div 
    class="border-2 border-black p-4 mb-8 transition-shadow duration-150 font-sans"
    :class="[
      isDarkMode 
        ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' 
        : 'bg-white border-black text-black shadow-[4px_4px_0_0_#000]'
    ]"
  >
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h3 class="text-sm font-mono font-bold flex items-center gap-1.5 uppercase tracking-wide">
          <Sparkles class="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
          模拟剪贴板写入 (Clip Simulator)
        </h3>
        <p class="text-xs opacity-60 mt-1">
          在系统后台未运行时，可以通过此处模拟触发复制事件或输入草稿碎片。
        </p>
      </div>

      <div class="flex flex-wrap gap-2 items-center">
        <button 
          type="button"
          @click="isOpen = !isOpen"
          class="px-4 py-2 border-2 text-xs font-mono font-bold flex items-center gap-1 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
          :class="[
            isOpen ? 'bg-black text-white dark:bg-white dark:text-black' : '',
            isDarkMode ? 'border-white' : 'border-black'
          ]"
        >
          <Plus class="w-3.5 h-3.5" />
          {{ isOpen ? '收起面板' : '录入新剪贴' }}
        </button>

        <!-- Preset Buttons -->
        <span class="text-xs opacity-40 font-mono hidden sm:inline px-1">|</span>
        <div class="flex flex-wrap gap-1.5">
          <button 
            @click="handleQuickSimulate('text')"
            class="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            + 文本示例
          </button>
          <button 
            @click="handleQuickSimulate('css')"
            class="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            + CSS示例
          </button>
          <button 
            @click="handleQuickSimulate('link')"
            class="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            + 链接示例
          </button>
          <button 
            @click="handleQuickSimulate('note')"
            class="px-2 py-1 text-[10px] font-mono border border-dashed hover:border-solid hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            + 备忘示例
          </button>
        </div>
      </div>
    </div>

    <Transition name="slide">
      <form v-if="isOpen" @submit.prevent="handleAdd" class="mt-4 pt-4 border-t border-dashed flex flex-col gap-4" :class="isDarkMode ? 'border-white/20' : 'border-black/20'">
        <div v-if="error" class="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-600 p-2 text-xs flex items-center gap-1 font-semibold">
          <AlertCircle class="w-4 h-4 shrink-0" />
          {{ error }}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Left Column: Form Controls -->
          <div class="flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold font-mono">1. 选择剪贴类型 (Type)</label>
              <div class="flex border border-black dark:border-white">
                <button
                  v-for="t in (['text', 'code', 'link', 'note'] as const)"
                  :key="t"
                  type="button"
                  @click="type = t; error = '';"
                  class="flex-1 py-1.5 text-xs font-mono font-bold border-r last:border-r-0 border-black dark:border-white capitalize transition-all cursor-pointer"
                  :class="[
                    type === t 
                      ? 'bg-black text-white dark:bg-white dark:text-black' 
                      : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  ]"
                >
                  {{ t === 'text' ? '文本' : t === 'code' ? '代码' : t === 'link' ? '链接' : '备忘' }}
                </button>
              </div>
            </div>

            <!-- Dynamic Type Properties -->
            <div v-if="type === 'code'" class="flex flex-col gap-1">
              <label class="text-xs font-bold font-mono">代码编程语言</label>
              <select 
                v-model="codeLanguage"
                class="border p-1.5 text-xs font-mono"
                :class="isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'"
              >
                <option value="CSS">CSS</option>
                <option value="JavaScript">JavaScript</option>
                <option value="TypeScript">TypeScript</option>
                <option value="HTML">HTML</option>
                <option value="Rust">Rust</option>
              </select>
            </div>

            <div v-if="type === 'link'" class="flex flex-col gap-2">
              <div class="flex flex-col gap-1">
                <label class="text-xs font-bold font-mono">链接页面标题 (Title)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Google AI Studio"
                  v-model="title"
                  class="border p-1.5 text-xs font-mono"
                  :class="isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'"
                />
              </div>
              <div class="flex flex-col gap-1">
                <label class="text-xs font-bold font-mono">网页摘要 (Description)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Build models with powerful API workspace."
                  v-model="subtitle"
                  class="border p-1.5 text-xs font-mono"
                  :class="isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'"
                />
              </div>
            </div>

            <!-- V2 Metadata: Tags -->
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold font-mono">自定义标签 (用逗号分割多个标签)</label>
              <input 
                type="text" 
                placeholder="e.g. 设计, 动画规范, 紧急"
                v-model="tagsInput"
                class="border p-1.5 text-xs font-mono"
                :class="isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'"
              />
            </div>
          </div>

          <!-- Right Column: Payload Box -->
          <div class="flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <label class="text-xs font-bold font-mono">
                {{ type === 'text' ? '2. 录入主要文本内容' : type === 'code' ? '2. 粘贴程序片段' : type === 'link' ? '2. 粘贴完整网址 URL' : '2. 写入重要备忘事情' }}
              </label>
              <textarea 
                v-model="content"
                :placeholder="
                  type === 'text' 
                    ? '输入任何你想记录或者发送的信息...' 
                    : type === 'code'
                    ? 'function render() {\n  return <div>PixelClip</div>;\n}'
                    : type === 'link'
                    ? 'https://ai.google.dev/pricing'
                    : '本周三和工程师审查同步功能...'
                "
                rows="4"
                class="w-full border p-2 text-xs font-mono"
                :class="[
                  isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'
                ]"
              />
            </div>

            <!-- V2 Metadata: App & Device info in side-by-side selectors -->
            <div class="grid grid-cols-2 gap-2">
              <div class="flex flex-col gap-1">
                <label class="text-[10px] font-bold font-mono uppercase opacity-75">来源应用 (Source App)</label>
                <select 
                  v-model="sourceApp"
                  class="border p-1 text-xs font-mono"
                  :class="isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'"
                >
                  <option value="Chrome">Chrome 浏览器</option>
                  <option value="VS Code">VS Code 代码编辑器</option>
                  <option value="Cursor">Cursor 编程神器</option>
                  <option value="Slack">Slack 工作区</option>
                  <option value="Figma">Figma 绘图平台</option>
                  <option value="Notion">Notion 品牌手册</option>
                  <option value="System">System 操作系统</option>
                </select>
              </div>

              <div class="flex flex-col gap-1">
                <label class="text-[10px] font-bold font-mono uppercase opacity-75">发出设备 (Device)</label>
                <select 
                  v-model="deviceId"
                  class="border p-1 text-xs font-mono"
                  :class="isDarkMode ? 'bg-neutral-800 text-white border-white' : 'bg-white text-black border-black'"
                >
                  <option value="mac_studio">Mac Studio Studio [Local]</option>
                  <option value="macbook_pro">MacBook Pro Laptop</option>
                  <option value="karl_iphone">Karl's iPhone 15 Pro</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end mt-2">
          <button 
            type="submit"
            class="px-5 py-2.5 border-2 text-xs font-bold font-mono uppercase tracking-wider active:translate-x-0.5 active:translate-y-0.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] dark:shadow-[3px_3px_0_0_white] cursor-pointer"
            :class="[
              isDarkMode ? 'bg-white text-black border-white' : 'bg-black text-white border-black'
            ]"
          >
            模拟触发快捷键写入 / 保存
          </button>
        </div>
      </form>
    </Transition>
  </div>
</template>

<style scoped>
.slide-enter-active,
.slide-leave-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  max-height: 400px;
  opacity: 1;
  overflow: hidden;
}
.slide-enter-from,
.slide-leave-to {
  max-height: 0;
  opacity: 0;
  margin-top: 0;
  padding-top: 0;
  border-top-width: 0;
}
</style>
