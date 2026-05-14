import React, { useState } from 'react';
import { WORD_LIST, LEVELS } from '../constants';
import { Word } from '../types';
import StudyCard from './StudyCard';
import SpeakButton from './SpeakButton';
import { Search, ArrowLeft, Filter } from 'lucide-react';

interface WordListProps {
  onBack: () => void;
  initialLevel: string;
}

const WordList: React.FC<WordListProps> = ({ onBack, initialLevel }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWord, setSelectedWord] = useState<Word | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<string>(initialLevel);
  const [showLevelMenu, setShowLevelMenu] = useState(false);

  const filteredWords = WORD_LIST.filter(w => 
    w.level === selectedLevel &&
    (w.english.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.chinese.includes(searchTerm))
  );

  return (
    <div className="flex flex-col h-full max-w-md mx-auto w-full relative">
      <div className="flex items-center gap-2 mb-4 p-1">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600" aria-label="返回">
          <ArrowLeft size={24} />
        </button>
        <div className="relative flex-grow">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="搜尋單字..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 focus:border-joyRed focus:ring-2 focus:ring-red-100 outline-none transition-all"
          />
        </div>
        <button 
          onClick={() => setShowLevelMenu(!showLevelMenu)}
          className={`p-2 rounded-xl border transition-colors ${showLevelMenu ? 'bg-joyRed text-white border-joyRed' : 'bg-white border-gray-200 text-gray-600'}`}
        >
          <span className="font-bold text-sm">{selectedLevel}</span>
        </button>
      </div>

      {showLevelMenu && (
        <div className="absolute top-16 right-0 left-0 bg-white border border-gray-100 shadow-xl rounded-2xl p-4 z-20 grid grid-cols-4 gap-2" style={{animation: 'fadeIn 0.2s ease-out'}}>
          {LEVELS.map(lvl => (
             <button
               key={lvl}
               onClick={() => {
                 setSelectedLevel(lvl);
                 setShowLevelMenu(false);
               }}
               className={`py-2 rounded-lg text-sm font-bold ${selectedLevel === lvl ? 'bg-joyRed text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
             >
               {lvl}
             </button>
          ))}
        </div>
      )}

      <div className="flex-grow overflow-y-auto pb-20 space-y-2">
        <div className="px-1 mb-2 text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
          <span>Level {selectedLevel} - {filteredWords.length} Words</span>
          <span className="text-blue-400 text-[10px] font-normal">點 🔊 聽發音 · 點單字看詳細</span>
        </div>
        
        {filteredWords.map(word => (
          <div 
            key={word.id}
            className="bg-white p-3 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center hover:shadow-md transition active:bg-gray-50"
          >
            <div 
              onClick={() => setSelectedWord(word)}
              className="flex-grow flex justify-between items-center cursor-pointer pr-3"
            >
              <div className="flex flex-col">
                <span className="font-bold text-lg text-gray-800">{word.english}</span>
                {word.partOfSpeech && (
                   <span className="text-xs text-gray-400 inline-block bg-gray-100 px-1.5 rounded self-start mt-1">{word.partOfSpeech}</span>
                )}
              </div>
              <span className="text-gray-600 font-medium text-right text-sm">{word.chinese}</span>
            </div>
            <SpeakButton text={word.english} variant="circle" size="md" />
          </div>
        ))}
        
        {filteredWords.length === 0 && (
          <div className="text-center text-gray-400 mt-10 flex flex-col items-center">
             <Filter className="mb-2 opacity-20" size={48} />
             <p>沒有找到單字</p>
             <p className="text-xs mt-1">試試看切換其他級數？</p>
          </div>
        )}
      </div>

      {selectedWord && (
        <StudyCard word={selectedWord} onClose={() => setSelectedWord(null)} />
      )}
    </div>
  );
};

export default WordList;
