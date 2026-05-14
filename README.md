# Joy English Vocab Master 🎯 v3

佳音英語 Magic Joy 1-16 單字練習系統  
南屯惠文文山校系

> 1,352 個單字 · M1~M16 · 測驗 · 單字列表 · AI 老師 · **完整發音支援**

---

## ✨ v3 新增功能

- 🔊 **大顆的「聽發音」按鈕**，到處都看得到
- 🐢 **慢速發音**，幫聽不清楚的學生
- ⚡ **自動發音**：出題、答對、開單字卡時自動唸
- ⚙️ **發音設定**：可調語速、開關自動發音
- 🌍 **自動挑選最佳英語語音**（避免中文 voice 念英文走音）
- 📚 **單字列表每筆都有獨立 🔊 圓鈕**

---

## 🚀 部署到 Vercel

跟之前一樣的步驟，不需要新增任何環境變數，發音功能是純前端的。

```
1. push 到 GitHub  →  2. Vercel Import  →  3. Deploy
```

---

## 🔧 升級舊版的方法

如果你已經部署過 v2，升級流程：

1. 解壓縮 `joy-english-vocab-site-v3.zip`
2. 進到你的 GitHub repo
3. **新增的檔案**（需手動上傳）：
   - `src/services/speechService.ts`
   - `src/components/SpeakButton.tsx`
   - `src/components/SettingsModal.tsx`
4. **更新的檔案**（會自動覆蓋）：
   - `src/App.tsx`
   - `src/main.tsx`
   - `src/components/QuizGame.tsx`
   - `src/components/StudyCard.tsx`
   - `src/components/WordList.tsx`
5. **可以刪掉的舊檔案**：
   - `src/components/ApiKeyModal.tsx`（已合併到 SettingsModal）
6. 上傳完 Commit → Vercel 會自動部署

---

## 🎵 發音功能細節

### 為什麼用瀏覽器 TTS？

完全免費、零延遲、不消耗任何 API 配額。缺點是品質取決於使用者裝置：

| 裝置 | 音質 |
|------|------|
| iPhone / iPad | ⭐⭐⭐⭐⭐ 非常自然 |
| macOS | ⭐⭐⭐⭐⭐ 非常自然 |
| Windows 11 | ⭐⭐⭐⭐ 好 |
| Android (Google) | ⭐⭐⭐⭐ 好 |
| Windows 10 | ⭐⭐⭐ 中等 |
| 部分舊瀏覽器 | ⭐⭐ 機械感較重 |

### 自動發音時機

| 時機 | 預設行為 |
|------|---------|
| 測驗出題 | 自動發音（可關閉） |
| 答對 | 再次發音強化記憶 |
| 答錯 | 慢速發音正確答案 |
| 打開單字卡 | 自動發音 |

### 如果未來想升級到高品質 TTS

可以改用 Google Cloud Text-to-Speech（每月 100 萬字元免費）。  
參考路徑：在 `api/speech.ts` 加一個 Serverless function，前端改呼叫該 endpoint。

---

## 📁 專案結構（v3）

```
joy-english-vocab-site/
├── api/
│   └── gemini.ts             # AI 老師 (Serverless function)
├── src/
│   ├── App.tsx
│   ├── main.tsx              # 啟動時預載語音
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── MainMenu.tsx
│   │   ├── QuizGame.tsx      # ⭐ 加入發音
│   │   ├── StudyCard.tsx     # ⭐ 加入發音
│   │   ├── WordList.tsx      # ⭐ 每筆有 🔊 圓鈕
│   │   ├── SpeakButton.tsx   # 🆕 通用發音按鈕
│   │   └── SettingsModal.tsx # 🆕 整合設定 (AI + 發音)
│   └── services/
│       ├── geminiService.ts
│       └── speechService.ts  # 🆕 TTS 服務
├── vercel.json
├── vite.config.ts
└── package.json
```

---

© Joy English 佳音英語 · 南屯惠文文山校系
