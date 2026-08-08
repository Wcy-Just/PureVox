// PureVox 播放交互偏好
// 歌曲列表"播放音乐"手势：双击（默认）或单击
// 通过 Tauri invoke 保存到 exe 同目录 data/playback.json

import { reactive } from 'vue';
import { loadDataFile, saveDataFile } from '@/stores/storage';

export type PlayMode = 'double' | 'single';

export const playPrefs = reactive({
  playMode: 'double' as PlayMode,
});

const FILE_NAME = 'playback';
const DOUBLE_CLICK_WINDOW = 350; // ms，窗口内的第二次单击视为双击的一部分，忽略

let loaded = false;

export async function loadPlayPrefs(): Promise<void> {
  if (loaded) return;
  loaded = true;
  const data = await loadDataFile<Partial<{ playMode: PlayMode }>>(FILE_NAME);
  if (data && (data.playMode === 'double' || data.playMode === 'single')) {
    playPrefs.playMode = data.playMode;
  }
}

export async function savePlayPrefs(): Promise<void> {
  await saveDataFile(FILE_NAME, { playMode: playPrefs.playMode });
}

/// 播放手势判定（每处调用各持有一份，跨组件互不干扰）：
/// - double 模式：仅双击触发
/// - single 模式：单击触发，双击的第二击（350ms 窗口内）被忽略，避免重复播放
export function createPlayGesture() {
  let lastActionAt = 0;

  function shouldPlayOnClick(): boolean {
    if (playPrefs.playMode !== 'single') return false;
    const now = Date.now();
    if (now - lastActionAt < DOUBLE_CLICK_WINDOW) return false;
    lastActionAt = now;
    return true;
  }

  function shouldPlayOnDblClick(): boolean {
    return playPrefs.playMode === 'double';
  }

  return { shouldPlayOnClick, shouldPlayOnDblClick };
}