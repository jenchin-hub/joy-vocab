import React, { useState, useEffect } from 'react';
import { GameState } from '../types';
import { Play, Book, Check, Sparkles } from 'lucide-react';
import { LEVELS } from '../constants';
import { canUseAi, getMode } from '../services/geminiService';

interface MainMenuProps {
  setGameState: (state: GameState) => void;
  currentLevel: string;
  setCurrentLevel: (level: string) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ setGameState, currentLevel, setCurrentLevel }) => {
  const [aiReady, setAiReady] = useState(canUseAi());
  const [mode, setMode] = useState(getMode());

  useEffect(() => {
    setAiReady(canUseAi());
    setMode(getMode());
    const onFocus = () => {
      setAiReady(canUseAi());
      setMode(getMode());
    };
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center flex-grow p-4 text-center" style={{animation: 'fadeIn 0.5s ease-out'}}>
      
      <div className="mb-8">
        <h1 className="text-4xl font-black text-gray-800 mb-2 tracking-tight">
          Joy <span className="text-joyRed">Vocab</span> Master
        </h1>
        <p className="text-gray-500 text-lg font-medium">Magic Joy 1-16 單字挑戰</p>
      </div>

      <div className="w-full max-w-md mb-8">
        <p className="text-left text-sm text-gray-400 font-bold mb-2 ml-1">選擇級數 Select Level:</p>
        <div className="grid grid-cols-4 gap-2 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              onClick={() => setCurrentLevel(lvl)}
              className={`relative py-2 rounded-lg text-sm font-bold transition-all duration-200
                ${currentLevel === lvl 
                  ? 'bg-joyRed text-white shadow-md scale-105' 
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                }`}
            >
              {lvl}
              {currentLevel === lvl && (
                <div className="absolute -top-1 -right-1 bg-joyYellow text-joyRed rounded-full p-0.5 shadow-sm">
                  <Check size={10} strokeWidth={4} />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full max-w-xs space-y-4">
        <button
          onClick={() => setGameState(GameState.PLAYING)}
          className="w-full bg-joyRed text-white text-xl font-bold py-4 px-8 rounded-2xl shadow-lg shadow-red-200 transform transition hover:scale-105 hover:shadow-xl flex items-center justify-center gap-3"
        >
          <Play fill="currentColor" />
          開始測驗 ({currentLevel})
          <span className="text-xs bg-white/20 px-2 py-0.5 rounded text-white ml-auto">Play</span>
        </button>

        <button
          onClick={() => setGameState(GameState.STUDY)}
          className="w-full bg-white text-joyBlue border-2 border-joyBlue text-xl font-bold py-4 px-8 rounded-2xl shadow-md transform transition hover:scale-105 flex items-center justify-center gap-3"
        >
          <Book />
          單字列表
          <span className="text-xs bg-joyBlue/10 px-2 py-0.5 rounded text-joyBlue ml-auto">Study</span>
        </button>
      </div>

      <div className="mt-12 text-xs text-gray-400 flex flex-col items-center gap-1">
        {aiReady ? (
          <p className="text-green-600 flex items-center gap-1 font-bold">
            <Sparkles size={12} /> AI 老師已啟用 {mode === 'personal' ? '(個人 Key)' : '(共用)'}
          </p>
        ) : (
          <p className="text-orange-500 flex items-center gap-1">
            ⚙ 請點右上角設定 AI 老師
          </p>
        )}
        <p>Powered by Google Gemini AI</p>
        <p>© Joy English 佳音英語</p>
      </div>
    </div>
  );
};

export default MainMenu;
