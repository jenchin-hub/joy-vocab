import React, { useState, useEffect } from 'react';
import { Word } from '../types';
import { generateStudyContent } from '../services/geminiService';
import { speak, getAutoSpeak } from '../services/speechService';
import { BookOpen, Sparkles, X } from 'lucide-react';
import SpeakButton from './SpeakButton';

interface StudyCardProps {
  word: Word;
  onClose: () => void;
}

const StudyCard: React.FC<StudyCardProps> = ({ word, onClose }) => {
  const [aiContent, setAiContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 打開單字卡時自動發音一次
  useEffect(() => {
    if (getAutoSpeak()) {
      const t = setTimeout(() => speak(word.english), 300);
      return () => clearTimeout(t);
    }
  }, [word.english]);

  const handleAskAI = async () => {
    setLoading(true);
    const content = await generateStudyContent(word);
    setAiContent(content);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        style={{animation: 'fadeIn 0.3s ease-out'}}
      >
        <div className="bg-joyRed p-4 flex justify-between items-center text-white">
          <h3 className="font-bold text-xl flex items-center gap-2">
            <BookOpen size={20} /> 單字卡
          </h3>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition" aria-label="關閉">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center text-center">
          {word.partOfSpeech && (
             <span className="text-gray-500 text-lg font-medium mb-1">{word.partOfSpeech}</span>
          )}
          <h2 className="text-5xl font-bold text-gray-800 mb-3">{word.english}</h2>
          <p className="text-2xl text-joyRed font-bold mb-4">{word.chinese}</p>

          {/* 大顆的發音按鈕區（含正常 + 慢速） */}
          <div className="flex justify-center mb-6">
            <SpeakButton text={word.english} size="md" showSlow={true} />
          </div>

          {/* AI Section */}
          <div className="w-full bg-gray-50 rounded-xl p-4 min-h-[150px] border border-gray-100 relative">
            {!aiContent && !loading && (
              <div className="flex flex-col items-center justify-center h-full text-gray-400">
                <p className="mb-3 text-sm">想更了解這個字嗎？</p>
                <button 
                  onClick={handleAskAI}
                  className="flex items-center gap-2 bg-gradient-to-r from-joyYellow to-yellow-400 text-gray-800 px-6 py-2 rounded-full font-bold shadow-md hover:scale-105 transition-transform"
                >
                  <Sparkles size={18} /> 佳音 AI 老師講解
                </button>
              </div>
            )}

            {loading && (
              <div className="flex items-center justify-center h-full py-6">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-joyRed"></div>
              </div>
            )}

            {aiContent && (
              <div className="text-left text-gray-700 text-sm leading-relaxed whitespace-pre-line">
                {aiContent}
              </div>
            )}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50">
           <button onClick={onClose} className="w-full py-3 text-gray-500 font-bold hover:text-gray-700">
             關閉 Close
           </button>
        </div>
      </div>
    </div>
  );
};

export default StudyCard;
