<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { AppSettings } from '../types';
import { ArrowLeft, Folder, RotateCw, Keyboard, Trash2, Check } from 'lucide-vue-next';
import { setAutostart, isAutostartEnabled } from '../services/tauri';

const props = defineProps<{
  isOpen: boolean;
  settings: AppSettings;
  isDarkMode: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', settings: AppSettings): void;
  (e: 'clearAllData'): void;
}>();

// Custom directive for focusing input
const vFocus = {
  mounted: (el: HTMLInputElement) => el.focus()
};

// Local form states
const autoStart = ref(props.settings.autoStart);
const storagePath = ref(props.settings.storagePath);
const isEditingPath = ref(false);
const gitSyncUrl = ref(props.settings.gitSyncUrl);
const hotkey = ref(props.settings.hotkey);
const syncInterval = ref(props.settings.syncInterval);
const serverUrl = ref(props.settings.serverUrl);
const enableAutomaticListen = ref(props.settings.enableAutomaticListen);
const isRecordingHotkey = ref(false);
const showClearConfirm = ref(false);
const showSavedFeedback = ref(false);

// Load actual autostart status from OS on mount
onMounted(async () => {
  try {
    autoStart.value = await isAutostartEnabled();
  } catch (e) {
    console.error('[Settings] Failed to get autostart status:', e);
  }
});

// Sync initial values when modal opens
watch(() => props.isOpen, async (newVal) => {
  if (newVal) {
    autoStart.value = props.settings.autoStart;
    storagePath.value = props.settings.storagePath;
    gitSyncUrl.value = props.settings.gitSyncUrl;
    hotkey.value = props.settings.hotkey;
    syncInterval.value = props.settings.syncInterval;
    serverUrl.value = props.settings.serverUrl;
    enableAutomaticListen.value = props.settings.enableAutomaticListen;
    isRecordingHotkey.value = false;
    showClearConfirm.value = false;
    showSavedFeedback.value = false;
    try {
      autoStart.value = await isAutostartEnabled();
    } catch (e) {
      // ignore
    }
  }
});

const handleSave = async () => {
  // Apply autostart setting via Tauri
  try {
    await setAutostart(autoStart.value);
  } catch (e) {
    console.error('[Settings] Failed to set autostart:', e);
  }

  emit('save', {
    autoStart: autoStart.value,
    storagePath: storagePath.value,
    gitSyncUrl: gitSyncUrl.value,
    hotkey: hotkey.value,
    syncInterval: syncInterval.value,
    serverUrl: serverUrl.value,
    enableAutomaticListen: enableAutomaticListen.value,
    darkMode: props.isDarkMode,
  });
  showSavedFeedback.value = true;
  setTimeout(() => {
    showSavedFeedback.value = false;
  }, 2000);
};

const handleKeyDownHotkey = (e: KeyboardEvent) => {
  if (!isRecordingHotkey.value) return;
  e.preventDefault();
  
  const modifiers: string[] = [];
  if (e.metaKey || e.ctrlKey) modifiers.push('Cmd');
  if (e.shiftKey) modifiers.push('Shift');
  if (e.altKey) modifiers.push('Alt');
  
  const key = e.key === ' ' ? 'Space' : e.key;
  if (key && !['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
    modifiers.push(key.toUpperCase());
    hotkey.value = modifiers.join(' + ');
    isRecordingHotkey.value = false;
  }
};

const handleClear = () => {
  emit('clearAllData');
  showClearConfirm.value = false;
  emit('close');
};
</script>

<template>
  <Transition name="fade">
    <div 
      v-if="isOpen"
      class="fixed inset-0 bg-black/60 backdrop-blur-xs z-[100] flex items-center justify-center p-4"
      @click="emit('close')"
    >
      <div 
        class="max-w-2xl w-full max-h-[90vh] overflow-y-auto border-4 border-black p-6 md:p-8 relative transition-shadow duration-150 shadow-[10px_10px_0_0_rgba(0,0,0,1)] font-sans"
        :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[10px_10px_0_0_white]' : 'bg-white border-black text-black'"
        @click.stopPropagation
      >
        <!-- Modal Header -->
        <header class="flex items-center justify-between border-b-2 pb-4 mb-6" :class="isDarkMode ? 'border-white' : 'border-black'">
          <div class="flex items-center gap-4">
            <button 
              aria-label="返回" 
              @click="emit('close')"
              class="w-10 h-10 flex items-center justify-center border-2 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
              :class="isDarkMode ? 'border-white' : 'border-black'"
            >
              <ArrowLeft class="w-5 h-5" />
            </button>
            <h1 class="text-xl md:text-2xl font-mono font-bold">软件设置</h1>
          </div>
          <div class="text-xs font-mono opacity-60">PixelClip v1.0</div>
        </header>

        <!-- Modal Main Content -->
        <main class="flex flex-col gap-6 font-sans">
          <!-- Section 1: General -->
          <section class="flex flex-col gap-4">
            <h2 class="font-mono text-xs font-bold uppercase tracking-wider opacity-60">系统基础</h2>
            <div class="flex flex-col gap-4">
              <!-- Auto Start Toggle -->
              <div class="flex items-center justify-between border-b border-dotted pb-3" :class="isDarkMode ? 'border-neutral-700' : 'border-neutral-300'">
                <label class="text-sm font-medium cursor-pointer" for="toggle-auto-start">
                  开机自启 (Launch on Startup)
                </label>
                <button
                  id="toggle-auto-start"
                  role="checkbox"
                  :aria-checked="autoStart"
                  @click="autoStart = !autoStart"
                  class="w-12 h-6 border-2 flex items-center p-0.5 transition-colors duration-150"
                  :class="[
                    isDarkMode ? 'border-white' : 'border-black',
                    autoStart ? 'bg-black dark:bg-white' : 'bg-transparent'
                  ]"
                >
                  <div class="w-4 h-4 transition-transform duration-150" :class="[
                    autoStart ? 'translate-x-[22px] bg-white dark:bg-black' : 'translate-x-0 bg-black dark:bg-white'
                  ]" />
                </button>
              </div>

              <!-- Custom Storage Path Input -->
              <div class="flex flex-col gap-2 border-b border-dotted pb-4" :class="isDarkMode ? 'border-neutral-700' : 'border-neutral-300'">
                <label class="text-sm font-medium">自定义本地存储路径 (Storage Path)</label>
                <div class="flex gap-2 items-center">
                  <Folder class="w-5 h-5 shrink-0 opacity-60" />
                  <input 
                    v-if="isEditingPath"
                    type="text" 
                    v-model="storagePath"
                    @blur="isEditingPath = false"
                    v-focus
                    class="flex-1 font-mono text-xs border bg-transparent p-1 focus:outline-hidden"
                    :class="isDarkMode ? 'border-white text-white' : 'border-black'"
                  />
                  <span v-else class="flex-1 font-mono text-xs truncate py-1 border-b border-transparent opacity-80">
                    {{ storagePath }}
                  </span>
                  <button 
                    @click="isEditingPath = !isEditingPath"
                    class="px-3 py-1 border font-mono text-xs transition-colors hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black"
                    :class="isDarkMode ? 'border-white' : 'border-black'"
                  >
                    {{ isEditingPath ? '确认' : '修改' }}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <!-- Section 2: Sync -->
          <section class="flex flex-col gap-4">
            <h2 class="font-mono text-xs font-bold uppercase tracking-wider opacity-60">同步密码 / 备份设置</h2>
            <div class="flex flex-col gap-2 pb-4 border-b border-dotted" :class="isDarkMode ? 'border-neutral-700' : 'border-neutral-300'">
              <label class="text-sm font-medium">Git同步配置 (Repository URL)</label>
              <div class="flex gap-2 items-center">
                <RotateCw class="w-5 h-5 shrink-0 opacity-60" />
                <input 
                  type="text" 
                  v-model="gitSyncUrl"
                  placeholder="git@github.com:user/clips.git"
                  class="flex-1 font-mono text-xs border-b bg-transparent py-1 focus:outline-hidden focus:border-b-2"
                  :class="isDarkMode ? 'border-white text-white' : 'border-black'"
                />
              </div>
              <p class="text-xs opacity-50">设置后可将剪贴历史和草稿异步进行 Git 分支备份与跨端备份。</p>
            </div>
          </section>

          <!-- Section 3: Interactions -->
          <section class="flex flex-col gap-4">
            <h2 class="font-mono text-xs font-bold uppercase tracking-wider opacity-60">快捷交互</h2>
            <div class="flex items-center justify-between border-b border-dotted pb-4" :class="isDarkMode ? 'border-neutral-700' : 'border-neutral-300'">
              <div class="flex flex-col">
                <span class="text-sm font-medium">唤醒剪面快捷键 (Global Hotkey)</span>
                <span class="text-xs font-mono opacity-60 mt-0.5">
                  {{ isRecordingHotkey ? '请在键盘上按下组合键...' : `当前设置: ${hotkey}` }}
                </span>
              </div>
              <button 
                @click="isRecordingHotkey = true"
                @keydown="handleKeyDownHotkey"
                class="px-4 py-2 border font-mono text-xs hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black flex items-center gap-2"
                :class="[
                  isRecordingHotkey ? 'bg-black text-white dark:bg-white dark:text-black animate-pulse' : '',
                  isDarkMode ? 'border-white' : 'border-black'
                ]"
              >
                <Keyboard class="w-4 h-4" />
                {{ isRecordingHotkey ? '捕获中' : '修改' }}
              </button>
            </div>
          </section>

          <!-- Save Action Controller -->
          <div class="flex justify-end gap-3 mt-2">
            <span v-if="showSavedFeedback" class="text-xs font-mono flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold self-center animate-bounce mr-2">
              <Check class="w-4 h-4" /> 已应用更改！
            </span>
            <button 
              @click="handleSave"
              class="px-5 py-2.5 border-2 text-sm font-bold font-mono active:translate-x-0.5 active:translate-y-0.5 shadow-[3px_3px_0_0_rgba(0,0,0,1)] dark:shadow-[3px_3px_0_0_white] dark:bg-white dark:text-black bg-black text-white hover:opacity-90"
              :class="isDarkMode ? 'border-white' : 'border-black'"
            >
              应用保存
            </button>
          </div>

          <!-- Section 4: Danger Zone -->
          <section class="flex flex-col gap-4 mt-6 p-4 border-2" :class="isDarkMode ? 'border-red-500 bg-red-950/20' : 'border-red-600 bg-red-50'">
            <h2 class="font-mono text-xs font-bold uppercase tracking-wider" :class="isDarkMode ? 'text-red-400' : 'text-red-700'">
              危险操作 (Danger Zone)
            </h2>
            <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
              <p class="text-xs opacity-80 max-w-sm">
                彻底清除此端或本地浏览器中缓存的所有剪贴板历史记录、置顶素材及草稿。此操作不可逆。
              </p>
              
              <button 
                v-if="!showClearConfirm"
                @click="showClearConfirm = true"
                class="px-4 py-2.5 border-2 border-red-600 text-xs font-mono font-bold text-red-600 hover:bg-red-600 hover:text-white transition-colors flex items-center justify-center gap-1 shrink-0"
              >
                <Trash2 class="w-4 h-4" />
                数据打包清空
              </button>
              <div v-else class="flex gap-2 shrink-0">
                <button 
                  @click="handleClear"
                  class="px-3 py-1.5 bg-red-600 text-white text-xs font-bold font-mono border-2 border-red-600 active:scale-95 hover:bg-red-700 hover:border-red-700"
                >
                  确定清空
                </button>
                <button 
                  @click="showClearConfirm = false"
                  class="px-3 py-1.5 border-2 border-neutral-400 text-neutral-500 hover:text-black dark:hover:text-white dark:border-neutral-600 text-xs font-bold font-mono"
                >
                  取消
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.15s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
