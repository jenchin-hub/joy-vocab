// =============================================================
// 瀏覽器 TTS 發音服務
// 強化重點：
//   1. 自動挑選最好的英語語音（避免中文 voice 念英文走音）
//   2. iOS Safari 需要使用者手勢解鎖才能播放，第一次點之後就 OK
//   3. 提供慢速模式（給聽不清楚的學生）
//   4. 重複播放也不會疊
// =============================================================

const STORAGE_RATE_KEY = 'joy_speech_rate';
const STORAGE_AUTO_KEY = 'joy_speech_auto';

let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesLoaded = false;

const PREFERRED_VOICE_PATTERNS = [
  // 優先順序：高品質的美式英語
  /Google US English/i,
  /Google UK English Female/i,
  /Microsoft Aria/i,        // Win11
  /Microsoft Jenny/i,        // Win11
  /Microsoft Zira/i,         // Win10
  /Samantha/i,               // macOS / iOS
  /Karen/i,                  // 澳洲女聲
  /Daniel/i,                 // 英式
];

function pickBestVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const enVoices = voices.filter(v => v.lang.toLowerCase().startsWith('en'));
  if (!enVoices.length) return null;

  // 按偏好模式找
  for (const pattern of PREFERRED_VOICE_PATTERNS) {
    const found = enVoices.find(v => pattern.test(v.name));
    if (found) return found;
  }

  // 退而求其次：找 en-US 或 en-GB
  const us = enVoices.find(v => v.lang === 'en-US');
  if (us) return us;
  const gb = enVoices.find(v => v.lang === 'en-GB');
  if (gb) return gb;

  return enVoices[0];
}

export function initSpeech(): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) {
      voicesLoaded = true;
      return resolve();
    }
    const tryLoad = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length) {
        cachedVoice = pickBestVoice();
        voicesLoaded = true;
        resolve();
        return true;
      }
      return false;
    };
    if (tryLoad()) return;
    // Chrome 需要監聽 voiceschanged
    window.speechSynthesis.onvoiceschanged = () => {
      tryLoad();
    };
    // 保險：1.5 秒後就算沒收到事件也算完成
    setTimeout(() => {
      if (!voicesLoaded) {
        cachedVoice = pickBestVoice();
        voicesLoaded = true;
        resolve();
      }
    }, 1500);
  });
}

export function isSpeechSupported(): boolean {
  return 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function getRate(): number {
  const v = parseFloat(localStorage.getItem(STORAGE_RATE_KEY) || '0.9');
  return isNaN(v) ? 0.9 : v;
}

export function setRate(rate: number): void {
  localStorage.setItem(STORAGE_RATE_KEY, String(rate));
}

export function getAutoSpeak(): boolean {
  const v = localStorage.getItem(STORAGE_AUTO_KEY);
  return v === null ? true : v === '1';  // 預設開啟
}

export function setAutoSpeak(on: boolean): void {
  localStorage.setItem(STORAGE_AUTO_KEY, on ? '1' : '0');
}

export function speak(text: string, options?: { rate?: number; slow?: boolean }): void {
  if (!isSpeechSupported() || !text) return;

  try {
    // 取消正在播放的，避免疊音
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = options?.slow ? 0.6 : (options?.rate ?? getRate());
    utterance.pitch = 1;
    utterance.volume = 1;

    if (cachedVoice) {
      utterance.voice = cachedVoice;
    } else {
      // 第一次可能還沒載完，現查
      cachedVoice = pickBestVoice();
      if (cachedVoice) utterance.voice = cachedVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch (e) {
    console.warn('Speech error:', e);
  }
}

// 列出可用的英語語音（給設定畫面用）
export function listEnglishVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith('en'));
}
