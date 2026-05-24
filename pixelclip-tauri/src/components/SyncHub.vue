<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ClipItem, DeviceProfile, SyncLog, ConflictRecord } from '../types';
import { 
  Laptop, 
  Smartphone, 
  Network, 
  RefreshCw, 
  AlertTriangle, 
  Plus, 
  Trash2, 
  GitCommit, 
  Terminal, 
  ArrowRight, 
  Lock, 
  Check, 
  Database,
  Unplug
} from 'lucide-vue-next';

const props = defineProps<{
  isDarkMode: boolean;
  clips: ClipItem[];
}>();

const emit = defineEmits<{
  (e: 'simulateMobileClip', clip: ClipItem): void;
  (e: 'updateClip', id: string, updated: Partial<ClipItem>): void;
  (e: 'triggerToast', msg: string): void;
}>();

// 1. Interactive Device List
const devices = ref<DeviceProfile[]>([
  { id: 'dev-1', name: 'Karl Studio (Local)', platform: 'macos', last_sync_at: '刚刚', isLocal: true },
  { id: 'dev-2', name: 'Karl’s iPhone 15 Pro', platform: 'ios', last_sync_at: '2分钟前' },
  { id: 'dev-3', name: 'Karl’s iPad Pro', platform: 'ios', last_sync_at: '1小时前' },
  { id: 'dev-4', name: 'Karl’s Windows PC', platform: 'windows', last_sync_at: '昨日' }
]);

// 2. Technical Terminal emulator logs
const logs = ref<SyncLog[]>([
  { id: '1', time: '15:40:12', type: 'info', message: 'PasteFlow Sync Engine Version 2.0.0-GA initialized' },
  { id: '2', time: '15:40:13', type: 'success', message: 'Local SQL database SQLite / FTS5 indexed properly' },
  { id: '3', time: '15:41:00', type: 'info', message: 'Websocket connected to ws://127.0.0.1:3000/sync/stream...' },
  { id: '4', time: '15:41:02', type: 'success', message: 'Peer handshake secure. 3 devices synchronized successfully' }
]);

const appendLog = (type: 'info' | 'success' | 'warn' | 'error', message: string) => {
  const timeStr = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  logs.value.unshift({
    id: String(Date.now()),
    time: timeStr,
    type,
    message
  });
};

// 3. Simulated Conflict Area
const currentConflict = ref<ConflictRecord | null>(null);

const handleSimulateConflict = () => {
  if (props.clips.length === 0) {
    emit('triggerToast', '⚠️ 剪切板暂无内容，请先录入历史或加载预置数据！');
    return;
  }
  
  const targetClip = props.clips[0]; // pick the most recent clip
  
  const simulatedRemote: ClipItem = JSON.parse(JSON.stringify(targetClip));
  simulatedRemote.content = targetClip.content + '\n\n-- [Karl iPhone远程冲突覆盖修改] --';
  simulatedRemote.timestamp = '刚刚 (iPhone)';
  simulatedRemote.sizeInfo = simulatedRemote.type === 'text' ? `${simulatedRemote.content.length} 字` : simulatedRemote.sizeInfo;
  simulatedRemote.device_id = 'karl_iphone';
  simulatedRemote.source_app = 'Safari';

  currentConflict.value = {
    id: `conflict-${Date.now()}`,
    localItem: targetClip,
    remoteItem: simulatedRemote
  };

  appendLog('warn', `DETECTED MERGE CONFLICT on item [${targetClip.id.substring(0, 8)}] between 'Local' and 'karl_iphone' !`);
  emit('triggerToast', '⚡ 检测到多端同步文件版本冲突，请解决！');
};

const handleResolveConflict = (resolution: 'local' | 'remote') => {
  if (!currentConflict.value) return;

  const clipId = currentConflict.value.localItem.id;

  if (resolution === 'local') {
    // Keep local, so do nothing to the app's clips array content except maybe logging
    appendLog('success', `Conflict resolved: Kept local copy for item [${clipId.substring(0, 8)}]`);
    emit('triggerToast', '✓ 解析成功：保留了本地 Studio 版本！');
  } else {
    // Overwrite local with remote
    const remoteContent = currentConflict.value.remoteItem.content;
    const remoteSize = currentConflict.value.remoteItem.sizeInfo;
    emit('updateClip', clipId, {
      content: remoteContent,
      sizeInfo: remoteSize,
      device_id: 'karl_iphone',
      source_app: 'Safari',
      fullDateTime: new Date().toLocaleString()
    });
    appendLog('success', `Conflict resolved: Applied remote edits from karl_iphone for item [${clipId.substring(0, 8)}]`);
    emit('triggerToast', '✓ 解析成功：应用了 iPhone 远程修改版本！');
  }

  currentConflict.value = null;
};

// 4. Mobile Clipboard input simulators
const handleSimulateMobileCopy = (platform: 'android' | 'ios' | 'macos') => {
  const randomTexts = [
    { content: 'git commit -m "feat: upgrade to pasteflow v2.0 - fts5 instant clipboard indexed"', tags: ['Git', 'v2-dev'], app: 'Terminal', type: 'code', lang: 'Bash' },
    { content: '数字野兽派美学以简单的矩形边线取代阴影与圆角，呈现最纯粹的数字工具交互感。', tags: ['野兽派', '美学'], app: 'Chrome', type: 'text', lang: undefined },
    { content: 'https://github.com/google/genai-js', tags: ['Github', 'Gemini'], app: 'Safari', type: 'link', lang: undefined },
    { content: '购买一包纯黑签字笔，准备物理手绘素描板草皮。', tags: ['购物单'], app: '备忘录', type: 'note', lang: undefined }
  ];

  const randomIdx = Math.floor(Math.random() * randomTexts.length);
  const picked = randomTexts[randomIdx];

  const timeStr = '今天 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const hashKey = Math.random().toString(16).substring(2, 8);

  const device = platform === 'ios' ? 'karl_iphone' : platform === 'android' ? 'karl_android_tablet' : 'karl_macbook';

  const simulatedClip: ClipItem = {
    id: `sync-sim-${Date.now()}`,
    type: picked.type as any,
    content: picked.content,
    title: picked.type === 'link' ? 'Google GenAI SDK Library' : undefined,
    subtitle: picked.type === 'link' ? 'Advanced Typescript API gateway for AI studios.' : undefined,
    codeLanguage: picked.lang,
    timestamp: timeStr,
    fullDateTime: new Date().toLocaleString(),
    sizeInfo: picked.type === 'text' ? `${picked.content.length} 字` : picked.type === 'code' ? '1 Lines' : '同步数据',
    pinned: false,
    isDraft: false,
    isDeleted: false,
    tags: picked.tags,
    source_app: picked.app,
    device_id: device,
    content_hash: hashKey
  };

  emit('simulateMobileClip', simulatedClip);
  appendLog('info', `Sync message received from [${device}] via WebSocket: "${picked.content.substring(0, 30)}..."`);
  emit('triggerToast', `📱 来自 ${device} 的剪切板数据同步成功！`);
};

// 5. Simulated Add Device
const newDeviceName = ref('');
const newDevicePlatform = ref<'macos' | 'windows' | 'ios' | 'android'>('ios');
const isAddingDevice = ref(false);

const handleAddDevice = () => {
  if (!newDeviceName.value.trim()) return;

  devices.value.push({
    id: `dev-${Date.now()}`,
    name: newDeviceName.value.trim(),
    platform: newDevicePlatform.value,
    last_sync_at: '刚刚'
  });

  appendLog('success', `Successfully provisioned cryptographic sync keys for device "${newDeviceName.value}"`);
  emit('triggerToast', `✨ 设备 ${newDeviceName.value} 成功注册进入同步链！`);

  newDeviceName.value = '';
  isAddingDevice.value = false;
};

const handleRemoveDevice = (id: string, name: string) => {
  devices.value = devices.value.filter(d => d.id !== id);
  appendLog('warn', `Unlinked sync key from node: [${name}]`);
  emit('triggerToast', `🗑️ 已断开设备 ${name} 的连接`);
};
</script>

<template>
  <div class="flex-1 flex flex-col gap-6 text-left">
    
    <!-- Header info -->
    <div 
      class="p-4 border-2 font-mono text-xs flex items-center justify-between gap-3"
      :class="isDarkMode ? 'border-sky-500 bg-sky-950/10 text-white' : 'border-black bg-neutral-50 text-black'"
    >
      <div class="flex items-center gap-3">
        <Network class="w-6 h-6 text-sky-500 animate-pulse shrink-0" />
        <div>
          <h4 class="font-extrabold text-sm uppercase">多端同步中心 (Sync Control Center v2)</h4>
          <p class="opacity-80 mt-1">
            采用 SQLite + 客户端 Git 存储备份及本地局域网 WebSocket 混合架构。此端可零摩擦管理密钥、解密节点并在各群组间派发复制流。
          </p>
        </div>
      </div>
      <div class="hidden sm:flex items-center gap-2 bg-black text-white px-2.5 py-1 text-[10px] font-bold border border-white shrink-0">
        <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
        同步服务器已连接
      </div>
    </div>

    <!-- MAIN TWO COLUMN SIMULATION BOX -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      
      <!-- COLUMN left: Registered nodes & Device Simulators (7 Cols) -->
      <div class="lg:col-span-7 flex flex-col gap-6">
        
        <!-- Connected nodes panel -->
        <div 
          class="border-2 p-4 flex flex-col gap-3 shadow-[4px_4px_0_0_#000]"
          :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' : 'bg-white border-black text-black'"
        >
          <div class="flex items-center justify-between border-b pb-2" :class="isDarkMode ? 'border-neutral-700' : 'border-black'">
            <h3 class="font-mono text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
              <Database class="w-4 h-4 text-sky-500" /> Authorized Nodes (可信多端设备)
            </h3>
            <button 
              @click="isAddingDevice = !isAddingDevice"
              class="px-2.5 py-1 border border-black dark:border-white font-mono text-[10px] font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
            >
              {{ isAddingDevice ? '取消' : '➕ 注册新设备' }}
            </button>
          </div>

          <!-- Add Device drawer -->
          <div v-if="isAddingDevice" class="p-3 border-2 border-dashed border-neutral-400 bg-neutral-50 dark:bg-neutral-800 text-black dark:text-white flex flex-col gap-3">
            <h4 class="font-mono text-[10px] font-bold uppercase">🔐 绑定新设备客户端密钥</h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div class="flex flex-col gap-1">
                <span class="text-[9px] font-mono font-bold opacity-60">设备名称 (Device Hostname)</span>
                <input 
                  type="text" 
                  placeholder="e.g. Karl-iPhone-SE"
                  v-model="newDeviceName"
                  class="p-1 px-2 border border-black bg-white text-black text-xs font-mono"
                />
              </div>
              <div class="flex flex-col gap-1">
                <span class="text-[9px] font-mono font-bold opacity-60">系统平台 (Platform)</span>
                <select 
                  v-model="newDevicePlatform"
                  class="p-1 border border-black bg-white text-black text-xs font-mono"
                >
                  <option value="ios">Apple iOS</option>
                  <option value="macos">Apple macOS</option>
                  <option value="android">Google Android</option>
                  <option value="windows">Microsoft Windows</option>
                </select>
              </div>
            </div>
            <button 
              @click="handleAddDevice"
              class="w-full py-1.5 bg-black text-white hover:bg-neutral-800 text-xs font-mono font-bold uppercase tracking-widest cursor-pointer border-0"
            >
              🔒 确认生成同步密钥并配对
            </button>
          </div>

          <!-- Nodes List -->
          <div class="flex flex-col gap-1.5 mt-2">
            <div 
              v-for="dev in devices" 
              :key="dev.id"
              class="flex items-center justify-between p-2.5 border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 hover:bg-neutral-50 dark:hover:bg-neutral-800"
            >
              <div class="flex items-center gap-3">
                <div class="p-2 border border-black dark:border-white bg-white dark:bg-neutral-900 rounded-sm">
                  <Laptop v-if="dev.platform === 'macos' || dev.platform === 'windows'" class="w-4 h-4 text-black dark:text-white" />
                  <Smartphone v-else class="w-4 h-4 text-black dark:text-white" />
                </div>
                <div>
                  <div class="font-mono text-xs font-bold leading-none flex items-center gap-1.5">
                    {{ dev.name }}
                    <span v-if="dev.isLocal" class="bg-black text-white dark:bg-white dark:text-black py-0.2 px-1 text-[8px] font-medium tracking-wide uppercase select-none">本机 local</span>
                  </div>
                  <div class="font-mono text-[9px] text-neutral-500 mt-1">
                    系统: <span class="uppercase font-semibold text-neutral-600 dark:text-neutral-400">{{ dev.platform }}</span> | 上次同步: {{ dev.last_sync_at }}
                  </div>
                </div>
              </div>
              
              <button 
                v-if="!dev.isLocal"
                @click="handleRemoveDevice(dev.id, dev.name)"
                class="p-1 hover:bg-red-600 hover:text-white text-neutral-400 hover:border-red-600 border border-transparent transition-colors cursor-pointer rounded-xs"
                title="移除配对"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Simulation Tools panel -->
        <div 
          class="border-2 p-4 flex flex-col gap-4 shadow-[4px_4px_0_0_#000]"
          :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' : 'bg-white border-black text-black'"
        >
          <div class="border-b pb-2" :class="isDarkMode ? 'border-neutral-700' : 'border-black'">
            <h3 class="font-mono text-xs font-bold uppercase tracking-wide flex items-center gap-1.5">
              <RefreshCw class="w-4 h-4 text-emerald-500" /> Multi-Platform Event Simulators (跨多端复制仿真测试)
            </h3>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button 
              @click="handleSimulateMobileCopy('ios')"
              class="p-3 border-2 border-black dark:border-white font-mono flex flex-col items-center justify-center text-center hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-colors cursor-pointer bg-transparent"
            >
              <Smartphone class="w-6 h-6 text-indigo-500 mb-1.5" />
              <span class="text-[11px] font-bold leading-none">iPhone 复制</span>
              <span class="text-[9px] opacity-60 mt-1 leading-relaxed">模拟 iOS 端文本写入</span>
            </button>

            <button 
              @click="handleSimulateMobileCopy('android')"
              class="p-3 border-2 border-black dark:border-white font-mono flex flex-col items-center justify-center text-center hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-colors cursor-pointer bg-transparent"
            >
              <Smartphone class="w-6 h-6 text-emerald-500 mb-1.5" />
              <span class="text-[11px] font-bold leading-none">Android 复制</span>
              <span class="text-[9px] opacity-60 mt-1 leading-relaxed">模拟 安卓平板 写入</span>
            </button>

            <button 
              @click="handleSimulateMobileCopy('macos')"
              class="p-3 border-2 border-black dark:border-white font-mono flex flex-col items-center justify-center text-center hover:bg-black dark:hover:bg-white hover:text-white dark:hover:text-black transition-colors cursor-pointer bg-transparent"
            >
              <Laptop class="w-6 h-6 text-sky-500 mb-1.5" />
              <span class="text-[11px] font-bold leading-none">MacBook 离线同步</span>
              <span class="text-[9px] opacity-60 mt-1 leading-relaxed">模拟 另一台Mac 写入</span>
            </button>
          </div>

          <div class="pt-3 border-t border-dashed border-neutral-300 dark:border-neutral-800 text-left">
            <h4 class="font-mono text-[10px] font-bold uppercase mb-2">⚡ 模拟高级局域网或 Git 数据冲突</h4>
            <p class="text-[11px] opacity-75 leading-relaxed">
              当本地 Studio 端修改了某些剪贴内容，与此同时 iPhone 端恰好也对其进行了同步并推送备份修改，系统将截获该冲突版本阻断自动覆写。
            </p>
            <button 
              @click="handleSimulateConflict"
              class="mt-3 px-4 py-2 bg-amber-500 text-black border-2 border-black font-mono text-xs font-bold uppercase tracking-wider hover:bg-amber-600 transition-colors cursor-pointer"
            >
              ⚡ 模拟触发多端同步冲突 (Merge Conflict)
            </button>
          </div>
        </div>

      </div>

      <!-- COLUMN right: Conflict resolution & Console terminal logs (5 Cols) -->
      <div class="lg:col-span-5 flex flex-col gap-6 items-stretch">
        
        <!-- Active merger conflicts -->
        <div 
          class="border-2 p-4 flex flex-col gap-3 shadow-[4px_4px_0_0_#000]"
          :class="isDarkMode ? 'bg-neutral-900 border-white text-white shadow-[4px_4px_0_0_white]' : 'bg-white border-black text-black'"
        >
          <div class="border-b pb-2 flex items-center justify-between" :class="isDarkMode ? 'border-neutral-700' : 'border-black'">
            <h3 class="font-mono text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 text-amber-600 dark:text-amber-500 animate-pulse">
              <AlertTriangle class="w-4 h-4" /> Sync Version Lock (文件锁冲突解析)
            </h3>
            <span v-if="currentConflict" class="bg-red-600 text-white px-2 py-0.5 text-[8px] font-bold uppercase shrink-0">1 Critical Conflict</span>
            <span v-else class="bg-emerald-600 text-white px-2 py-0.5 text-[8px] font-bold uppercase shrink-0">0 Conflicts</span>
          </div>

          <!-- If no active conflict -->
          <div v-if="!currentConflict" class="py-12 flex flex-col items-center justify-center text-center opacity-60">
            <Check class="w-8 h-8 text-neutral-400 mb-2.5" />
            <h5 class="font-mono text-xs font-bold">暂无活动文件冲突</h5>
            <p class="font-mono text-[10px] opacity-70 mt-1 max-w-xs">
              多端双向哈希一致，Git 存储库分支和 WebSocket 同步缓存处于完美的 Rebase 状态。
            </p>
          </div>

          <!-- Conflict detected board -->
          <div v-else class="flex flex-col gap-3">
            <div class="p-2 border border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400 font-mono text-[10px] uppercase font-bold text-center">
              ⚠️ Conflict on Block [{{ currentConflict.localItem.id.substring(0,8) }}]
            </div>

            <!-- Version box side by side comparison -->
            <div class="flex flex-col gap-2.5 text-xs font-mono">
              <!-- Local -->
              <div class="p-2.5 border-2 border-black dark:border-white bg-neutral-50 flex flex-col gap-1.5">
                <div class="flex items-center justify-between text-[9px] font-bold">
                  <span class="text-neutral-500 uppercase">Version A: Local (本机)</span>
                  <span class="bg-black text-white px-1 py-0.2">Mac Studio</span>
                </div>
                <p class="text-neutral-900 max-h-16 overflow-y-auto text-left leading-relaxed text-[10px] break-all border-t border-dashed border-neutral-300 pt-1">
                  {{ currentConflict.localItem.content }}
                </p>
                <button 
                  @click="handleResolveConflict('local')"
                  class="mt-1.5 w-full py-1 text-center bg-transparent hover:bg-black hover:text-white border border-black dark:border-white font-mono text-[9px] font-bold uppercase cursor-pointer"
                >
                  ✓ 保留本地 Studio 编辑版本
                </button>
              </div>

              <!-- Remote -->
              <div class="p-2.5 border-2 border-amber-600 dark:border-amber-400 bg-amber-500/5 flex flex-col gap-1.5">
                <div class="flex items-center justify-between text-[9px] font-bold">
                  <span class="text-amber-600 dark:text-amber-400 uppercase">Version B: Remote (云端 iPhone)</span>
                  <span class="bg-amber-600 text-white px-1 py-0.2">iPhone 15</span>
                </div>
                <p class="text-neutral-900 dark:text-white max-h-16 overflow-y-auto text-left leading-relaxed text-[10px] break-all border-t border-dashed border-amber-300 pt-1">
                  {{ currentConflict.remoteItem.content }}
                </p>
                <button 
                  @click="handleResolveConflict('remote')"
                  class="mt-1.5 w-full py-1 text-center bg-amber-600 hover:bg-amber-700 text-white border border-amber-600 font-mono text-[9px] font-bold uppercase cursor-pointer"
                >
                  ✓ 覆写为云端 iPhone 新修改
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- System live console term logs -->
        <div 
          class="border-2 flex-1 flex flex-col justify-between shadow-[4px_4px_0_0_#000] min-h-[240px] overflow-hidden"
          :class="isDarkMode ? 'bg-neutral-950 border-white shadow-[4px_4px_0_0_white]' : 'bg-black border-black text-white'"
        >
          <div class="px-3 py-2 border-b flex items-center justify-between bg-neutral-900 border-neutral-700 select-none">
            <h4 class="font-mono text-[10px] font-extrabold uppercase tracking-widest text-neutral-400 flex items-center gap-1.5">
              <Terminal class="w-3.5 h-3.5 text-emerald-500 animate-pulse" /> Live Synchronizer Log Console
            </h4>
            <div class="flex gap-1.5">
              <span class="w-2 h-2 rounded-full bg-red-500"></span>
              <span class="w-2 h-2 rounded-full bg-yellow-500"></span>
              <span class="w-2 h-2 rounded-full bg-green-500"></span>
            </div>
          </div>

          <!-- Console logging lines list -->
          <div class="p-3 font-mono text-[9px] flex-1 overflow-y-auto flex flex-col gap-2 max-h-[240px] min-h-[160px] text-left">
            <div 
              v-for="log in logs" 
              :key="log.id"
              class="flex items-start gap-1.5 leading-relaxed"
            >
              <span class="text-neutral-500 shrink-0">[{{ log.time }}]</span>
              <span 
                class="shrink-0 font-bold uppercase font-mono mr-1" 
                :class="[
                  log.type === 'success' && 'text-emerald-400',
                  log.type === 'warn' && 'text-amber-400',
                  log.type === 'error' && 'text-red-400',
                  log.type === 'info' && 'text-sky-400'
                ]"
              >
                {{ log.type }}
              </span>
              <span class="text-neutral-200 break-all select-all">{{ log.message }}</span>
            </div>
          </div>
          
          <div class="p-2 border-t border-neutral-800 bg-neutral-900/40 text-[9px] text-neutral-500 font-mono flex items-center justify-between select-none">
            <span>Node: mac_studio.local | WS: Active</span>
            <button 
              @click="logs = []"
              class="hover:text-white bg-transparent text-[8px] font-bold uppercase tracking-widest border-0 p-0 hover:underline cursor-pointer"
            >
              Clear Logs
            </button>
          </div>
        </div>

      </div>

    </div>

  </div>
</template>
