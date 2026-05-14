import { GoogleGenAI } from "@google/genai";
import { Word } from "../types";

// ===========================================================================
// 兩種模式：
//   1. 共用模式（預設）：呼叫 /api/gemini，由伺服器處理，有速率限制保護
//   2. 個人模式（進階）：使用者自己填 Gemini API Key，直接呼叫 Google
// ===========================================================================

const STORAGE_KEY = 'joy_gemini_key';
const MODE_KEY = 'joy_gemini_mode';  // 'shared' | 'personal'

export type AiMode = 'shared' | 'personal';

export const getMode = (): AiMode => {
  const m = localStorage.getItem(MODE_KEY);
  return m === 'personal' ? 'personal' : 'shared';
};

export const setMode = (mode: AiMode): void => {
  localStorage.setItem(MODE_KEY, mode);
};

export const getApiKey = (): string => {
  return localStorage.getItem(STORAGE_KEY) || '';
};

export const setApiKey = (key: string): void => {
  if (key) localStorage.setItem(STORAGE_KEY, key);
  else localStorage.removeItem(STORAGE_KEY);
};

export const hasPersonalKey = (): boolean => !!getApiKey();

// 是否可以使用 AI 功能
//  - 共用模式：永遠可以（伺服器有設 Key）
//  - 個人模式：必須有填 Key
export const canUseAi = (): boolean => {
  if (getMode() === 'shared') return true;
  return hasPersonalKey();
};


// ---------- 共用模式：呼叫 Serverless function ----------
async function fetchFromProxy(word: Word): Promise<string> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ english: word.english, chinese: word.chinese }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = data?.error || `伺服器回應錯誤 (${res.status})`;
      return `⚠️ ${msg}`;
    }

    const data = await res.json();
    return data?.text || '暫時無法產生內容。';
  } catch (e) {
    console.error('Proxy error:', e);
    return '⚠️ 連線錯誤，請檢查網路後再試。';
  }
}

// ---------- 個人模式：直接呼叫 Gemini ----------
async function fetchFromPersonalKey(word: Word): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return '⚠️ 尚未設定個人 Gemini API Key。';
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a friendly English teacher for Taiwanese elementary/middle school students (Joy English style).
      
      Target Word: "${word.english}" (${word.chinese}).

      Please provide:
      1. A simple English example sentence using this word.
      2. The Chinese translation of that sentence.
      3. A fun short tip or memory aid to help remember it (in Traditional Chinese).
      
      Keep it encouraging and short. Output in plain text with clear line breaks.`,
    });
    return response.text || '暫時無法產生內容。';
  } catch (error) {
    console.error('Gemini API Error:', error);
    return '⚠️ 發生錯誤，請檢查 API Key 是否有效或稍後再試。';
  }
}

export const generateStudyContent = async (word: Word): Promise<string> => {
  if (getMode() === 'personal') {
    return fetchFromPersonalKey(word);
  }
  return fetchFromProxy(word);
};
