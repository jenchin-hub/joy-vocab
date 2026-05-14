import React, { useState } from 'react';
import { X, Key, ExternalLink, Users, User, Volume2, Settings as SettingsIcon } from 'lucide-react';
import { 
  getApiKey, 
  setApiKey, 
  getMode, 
  setMode, 
  type AiMode 
} from '../services/geminiService';
import { 
  getRate, 
  setRate, 
  getAutoSpeak, 
  setAutoSpeak,
  speak,
  isSpeechSupported,
} from '../services/speechService';

interface SettingsModalProps {
  onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose }) => {
  const [tab, setTab] = useState<'ai' | 'speech'>('speech');
  
  // AI 設定狀態
  const [mode, setLocalMode] = useState<AiMode>(getMode());
  const [keyInput, setKeyInput] = useState<string>(getApiKey());
  
  // 發音設定狀態
  const [rate, setLocalRate] = useState<number>(getRate());
  const [autoSpeak, setLocalAutoSpeak] = useState<boolean>(getAutoSpeak());
  
  const [saved, setSaved] = useState<boolean>(false);

  const handleSave = () => {
    // AI
    setMode(mode);
    if (mode === 'personal') {
      setApiKey(keyInput.trim());
    }
    // Speech
    setRate(rate);
    setAutoSpeak(autoSpeak);
    
    setSaved(true);
    setTimeout(() => onClose(), 700);
  };

  const handleTestSpeech = () => {
    speak('Hello! This is Joy English.', { rate });
  };

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-joyBlue p-4 flex justify-between items-center text-white">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <SettingsIcon size={20} /> 設定
          </h3>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition" aria-label="關閉">
            <X size={24} />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex border-b">
          <button
            onClick={() => setTab('speech')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
              tab === 'speech' 
                ? 'text-joyRed border-b-2 border-joyRed' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Volume2 size={16} /> 發音設定
          </button>
          <button
            onClick={() => setTab('ai')}
            className={`flex-1 py-3 font-bold text-sm flex items-center justify-center gap-2 transition-colors ${
              tab === 'ai' 
                ? 'text-joyRed border-b-2 border-joyRed' 
                : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Key size={16} /> AI 老師
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'speech' && (
            <div>
              {!isSpeechSupported() ? (
                <p className="text-orange-500 text-sm bg-orange-50 p-3 rounded-lg">
                  ⚠️ 你的瀏覽器不支援語音功能。建議改用 Chrome、Edge 或 Safari。
                </p>
              ) : (
                <>
                  {/* 自動發音 */}
                  <div className="mb-5">
                    <label className="flex items-center justify-between cursor-pointer">
                      <div>
                        <p className="font-bold text-gray-800">出題時自動發音</p>
                        <p className="text-xs text-gray-500 mt-1">每題出來時自動唸一次單字</p>
                      </div>
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={autoSpeak}
                          onChange={(e) => setLocalAutoSpeak(e.target.checked)}
                          className="sr-only"
                        />
                        <div className={`w-12 h-7 rounded-full transition-colors ${autoSpeak ? 'bg-joyRed' : 'bg-gray-300'}`}>
                          <div className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${autoSpeak ? 'translate-x-[22px]' : 'translate-x-0.5'}`}></div>
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* 語速 */}
                  <div className="mb-5">
                    <div className="flex justify-between items-center mb-2">
                      <p className="font-bold text-gray-800">語速</p>
                      <span className="text-sm text-joyRed font-bold">{rate.toFixed(1)}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="1.2"
                      step="0.1"
                      value={rate}
                      onChange={(e) => setLocalRate(parseFloat(e.target.value))}
                      className="w-full accent-joyRed"
                    />
                    <div className="flex justify-between text-xs text-gray-400 mt-1">
                      <span>慢 0.5</span>
                      <span>正常 1.0</span>
                      <span>快 1.2</span>
                    </div>
                  </div>

                  {/* 測試 */}
                  <button
                    onClick={handleTestSpeech}
                    className="w-full bg-joyBlue text-white py-3 rounded-xl font-bold shadow-md hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Volume2 size={18} /> 測試發音
                  </button>

                  <p className="text-xs text-gray-400 mt-4 leading-relaxed bg-gray-50 p-3 rounded-lg">
                    💡 提示：發音品質取決於你的裝置（手機/電腦）內建的語音引擎。iOS / macOS / Win11 通常比 Win10 / Android 自然。
                  </p>
                </>
              )}
            </div>
          )}

          {tab === 'ai' && (
            <div>
              <p className="text-sm text-gray-600 mb-3 font-bold">選擇 AI 來源</p>
              <div className="space-y-2 mb-5">
                <button
                  onClick={() => setLocalMode('shared')}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                    mode === 'shared' 
                      ? 'border-joyRed bg-red-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Users size={20} className={mode === 'shared' ? 'text-joyRed mt-1' : 'text-gray-400 mt-1'} />
                    <div className="flex-1">
                      <p className="font-bold text-gray-800">共用模式 <span className="text-xs text-green-600 ml-1">推薦</span></p>
                      <p className="text-xs text-gray-500 mt-1">直接使用，不用設定。有人數限制保護。</p>
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setLocalMode('personal')}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all ${
                    mode === 'personal' 
                      ? 'border-joyRed bg-red-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <User size={20} className={mode === 'personal' ? 'text-joyRed mt-1' : 'text-gray-400 mt-1'} />
                    <div className="flex-1">
                      <p className="font-bold text-gray-800">個人模式 <span className="text-xs text-gray-400 ml-1">進階</span></p>
                      <p className="text-xs text-gray-500 mt-1">用你自己的 API Key，不消耗共用額度。</p>
                    </div>
                  </div>
                </button>
              </div>

              {mode === 'personal' && (
                <div className="border-t pt-4 mt-2">
                  <ol className="text-xs text-gray-600 mb-3 space-y-1 list-decimal list-inside bg-blue-50 p-3 rounded-lg">
                    <li>
                      前往{' '}
                      <a 
                        href="https://aistudio.google.com/apikey" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-joyBlue underline inline-flex items-center gap-1"
                      >
                        Google AI Studio <ExternalLink size={10} />
                      </a>
                    </li>
                    <li>建立 API key 後貼到下方</li>
                  </ol>
                  <input 
                    type="password"
                    placeholder="貼上你的 Gemini API Key..."
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-joyBlue focus:ring-2 focus:ring-blue-100 outline-none transition-all mb-2 font-mono text-sm"
                  />
                  <p className="text-xs text-gray-400 mb-3">
                    🔒 Key 只會存在你的瀏覽器本機，不會傳到伺服器。
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="p-4 border-t bg-gray-50">
          <button 
            onClick={handleSave}
            className={`w-full text-white py-3 rounded-xl font-bold shadow-md transition-colors ${saved ? 'bg-green-500' : 'bg-joyRed hover:bg-red-700'}`}
          >
            {saved ? '✓ 已儲存' : '儲存設定'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
