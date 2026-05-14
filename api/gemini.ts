// Vercel Serverless Function: /api/gemini
// 把 Gemini API Key 鎖在伺服器，加上多層速率限制保護
//
// 環境變數需要設定（在 Vercel 的 Project Settings → Environment Variables）:
//   GEMINI_API_KEY = 你的 Google Gemini API Key

interface RateLimitBucket {
  ipBuckets: Map<string, number[]>;  // 每個 IP 的呼叫時間戳記
  globalMinute: number[];             // 全站每分鐘的呼叫時間戳記
  globalDay: { count: number; resetAt: number };
}

// 注意：Serverless function 是無狀態的，每次冷啟動會重置這些數字。
// 對於 100 人規模的學校情境，這個保護已經足夠（再加上 Google 那邊的硬性限制）。
// 如需嚴格全域限制，可加 Upstash Redis（也有免費版）。
const bucket: RateLimitBucket = {
  ipBuckets: new Map(),
  globalMinute: [],
  globalDay: { count: 0, resetAt: Date.now() + 24 * 60 * 60 * 1000 },
};

// 限制參數（適合 100 人規模、留有緩衝）
const LIMITS = {
  PER_IP_PER_MINUTE: 8,        // 每個 IP 每分鐘最多 8 次
  GLOBAL_PER_MINUTE: 60,       // 全站每分鐘最多 60 次 (Gemini 免費上限 15/分，但我們有冷啟動分散)
  GLOBAL_PER_DAY: 1200,        // 全站每天最多 1200 次 (Gemini 免費上限 1500/天，留緩衝)
};

function cleanOldEntries(arr: number[], windowMs: number): number[] {
  const cutoff = Date.now() - windowMs;
  return arr.filter(t => t > cutoff);
}

function checkRateLimit(ip: string): { ok: boolean; reason?: string; retryAfter?: number } {
  const now = Date.now();

  // 1. 每日重置
  if (now > bucket.globalDay.resetAt) {
    bucket.globalDay = { count: 0, resetAt: now + 24 * 60 * 60 * 1000 };
  }
  if (bucket.globalDay.count >= LIMITS.GLOBAL_PER_DAY) {
    const retryAfter = Math.ceil((bucket.globalDay.resetAt - now) / 1000);
    return { ok: false, reason: '今天 AI 老師的使用次數已達上限，明天再來！', retryAfter };
  }

  // 2. 全站每分鐘
  bucket.globalMinute = cleanOldEntries(bucket.globalMinute, 60_000);
  if (bucket.globalMinute.length >= LIMITS.GLOBAL_PER_MINUTE) {
    return { ok: false, reason: '目前使用人數較多，請 30 秒後再試。', retryAfter: 30 };
  }

  // 3. 單一 IP 每分鐘
  let ipTimes = bucket.ipBuckets.get(ip) || [];
  ipTimes = cleanOldEntries(ipTimes, 60_000);
  if (ipTimes.length >= LIMITS.PER_IP_PER_MINUTE) {
    return { ok: false, reason: '你呼叫太快囉！請稍等一下再試。', retryAfter: 20 };
  }

  // 通過所有檢查 → 記錄這次呼叫
  ipTimes.push(now);
  bucket.ipBuckets.set(ip, ipTimes);
  bucket.globalMinute.push(now);
  bucket.globalDay.count++;

  // 清理太舊的 IP buckets（避免記憶體累積）
  if (bucket.ipBuckets.size > 500) {
    for (const [k, v] of bucket.ipBuckets) {
      if (cleanOldEntries(v, 60_000).length === 0) {
        bucket.ipBuckets.delete(k);
      }
    }
  }

  return { ok: true };
}

function getClientIp(req: any): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string') return xff.split(',')[0].trim();
  return req.headers['x-real-ip'] || 'unknown';
}

export default async function handler(req: any, res: any) {
  // CORS（同網域呼叫不需要，但保留以防萬一）
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // 檢查 API Key 是否有設定
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ 
      error: '⚙️ 伺服器尚未設定 Gemini API Key，請聯絡管理員。' 
    });
  }

  // 速率限制
  const ip = getClientIp(req);
  const rateCheck = checkRateLimit(ip);
  if (!rateCheck.ok) {
    if (rateCheck.retryAfter) {
      res.setHeader('Retry-After', String(rateCheck.retryAfter));
    }
    return res.status(429).json({ error: rateCheck.reason });
  }

  // 取得請求內容
  const { english, chinese } = req.body || {};
  if (!english || !chinese) {
    return res.status(400).json({ error: '缺少必要參數' });
  }

  // 輸入長度限制（避免被塞長文字當 token 攻擊）
  if (english.length > 50 || chinese.length > 50) {
    return res.status(400).json({ error: '參數過長' });
  }

  const prompt = `You are a friendly English teacher for Taiwanese elementary/middle school students (Joy English style).

Target Word: "${english}" (${chinese}).

Please provide:
1. A simple English example sentence using this word.
2. The Chinese translation of that sentence.
3. A fun short tip or memory aid to help remember it (in Traditional Chinese).

Keep it encouraging and short. Output in plain text with clear line breaks.`;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    const geminiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error('Gemini API error:', geminiRes.status, errText);
      return res.status(502).json({ 
        error: 'AI 服務暫時無法回應，請稍後再試。' 
      });
    }

    const data: any = await geminiRes.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '暫時無法產生內容。';

    return res.status(200).json({ text });
  } catch (e) {
    console.error('Server error:', e);
    return res.status(500).json({ error: '發生未知錯誤，請稍後再試。' });
  }
}
