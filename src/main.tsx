import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initSpeech } from './services/speechService';

// 啟動時先預載 TTS 語音清單（Chrome 需要這一步）
initSpeech().catch(() => { /* ignore */ });

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
