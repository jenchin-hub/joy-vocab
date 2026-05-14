import React, { useState, useEffect, useCallback } from 'react';
import { Word, QuizQuestion } from '../types';
import { WORD_LIST } from '../constants';
import { Trophy, AlertCircle, CheckCircle, ArrowRight, BookOpen, RefreshCw, Home } from 'lucide-react';
import StudyCard from './StudyCard';
import SpeakButton from './SpeakButton';
import { speak, getAutoSpeak } from '../services/speechService';

interface QuizGameProps {
  onExit: () => void;
  level: string;
}

const TOTAL_QUESTIONS = 20;

const QuizGame: React.FC<QuizGameProps> = ({ onExit, level }) => {
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showStudyCard, setShowStudyCard] = useState(false);
  
  const [questionNumber, setQuestionNumber] = useState(1);
  const [isGameOver, setIsGameOver] = useState(false);

  const levelWords = React.useMemo(() => {
    return WORD_LIST.filter(w => w.level === level);
  }, [level]);

  const generateQuestion = useCallback(() => {
    if (levelWords.length < 4) {
      console.error("Not enough words in this level to generate a quiz");
      return;
    }

    const targetIndex = Math.floor(Math.random() * levelWords.length);
    const targetWord = levelWords[targetIndex];

    const distractors = levelWords
      .filter(w => w.id !== targetWord.id)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);

    const options = [...distractors, targetWord].sort(() => 0.5 - Math.random());

    setCurrentQuestion({ targetWord, options });
    setSelectedId(null);
    setIsCorrect(null);

    // 出題時自動發音（若使用者有開）
    if (getAutoSpeak()) {
      // 延遲一點點，讓畫面先 render
      setTimeout(() => speak(targetWord.english), 250);
    }
  }, [levelWords]);

  useEffect(() => {
    generateQuestion();
  }, [generateQuestion]);

  const handleNextQuestion = () => {
    if (questionNumber >= TOTAL_QUESTIONS) {
      setIsGameOver(true);
    } else {
      setQuestionNumber(prev => prev + 1);
      generateQuestion();
    }
  };

  const handleOptionClick = (word: Word) => {
    if (selectedId || !currentQuestion) return;

    setSelectedId(word.id);
    const correct = word.id === currentQuestion.targetWord.id;
    setIsCorrect(correct);

    if (correct) {
      setScore(prev => prev + 10 + (streak * 2));
      setStreak(prev => prev + 1);
      // 答對時再次播放，加強記憶
      speak(currentQuestion.targetWord.english);
      setTimeout(() => {
        handleNextQuestion();
      }, 1200);
    } else {
      setStreak(0);
      // 答錯時用慢速播放正確的單字
      setTimeout(() => speak(currentQuestion.targetWord.english, { slow: true }), 300);
    }
  };

  if (isGameOver) {
    return (
      <div className="w-full max-w-md mx-auto flex flex-col h-full items-center justify-center p-6" style={{animation: 'fadeIn 0.5s ease-out'}}>
        <div className="bg-white rounded-3xl shadow-xl p-8 w-full text-center border-4 border-joyRed/10">
          <Trophy className="w-24 h-24 mx-auto text-joyYellow mb-6 drop-shadow-lg" />
          <h2 className="text-3xl font-black text-gray-800 mb-2">測驗完成!</h2>
          <p className="text-gray-500 mb-8 font-bold text-lg">{level} Level</p>
          
          <div className="bg-gray-50 rounded-xl p-6 mb-8">
            <p className="text-sm text-gray-400 uppercase font-bold tracking-wider mb-1">Final Score</p>
            <p className="text-5xl font-black text-joyRed">{score}</p>
          </div>

          <div className="space-y-3">
             <button 
              onClick={() => {
                setScore(0);
                setStreak(0);
                setQuestionNumber(1);
                setIsGameOver(false);
                generateQuestion();
              }}
              className="w-full bg-joyRed text-white py-4 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-red-700 transition"
            >
              <RefreshCw size={20} /> 再玩一次
            </button>
            <button 
              onClick={onExit}
              className="w-full bg-white border-2 border-gray-200 text-gray-600 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition"
            >
              <Home size={20} /> 回到主選單
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQuestion) return (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-joyRed mb-4"></div>
      <p>Loading Level {level}...</p>
    </div>
  );

  return (
    <div className="w-full max-w-md mx-auto flex flex-col h-full relative">
      {/* Stats Bar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm mb-4 border-2 border-gray-100">
        <div className="flex items-center gap-2">
          <div className="bg-yellow-100 p-2 rounded-full text-yellow-600">
            <Trophy size={20} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-bold uppercase">Score</p>
            <p className="font-black text-xl text-gray-800">{score}</p>
          </div>
        </div>
        <div className="flex flex-col items-end">
           <div className={`px-3 py-1 rounded-full font-bold text-xs mb-1 ${streak > 2 ? 'bg-orange-500 text-white animate-pulse' : 'bg-gray-100 text-gray-500'}`}>
             Streak: {streak} 🔥
           </div>
           <div className="text-xs font-bold text-joyBlue bg-blue-50 px-2 py-1 rounded">
             {level} - Q: {questionNumber} / {TOTAL_QUESTIONS}
           </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 text-center flex-grow flex flex-col justify-center relative overflow-hidden min-h-[240px]">
         <div className="absolute top-0 left-0 w-full h-2 bg-joyRed"></div>
         
         <span className="text-gray-400 font-medium mb-2 block min-h-[1.5rem]">
            {currentQuestion.targetWord.partOfSpeech || ' '}
         </span>
         <h2 className="text-4xl font-black text-gray-800 mb-4 break-words leading-tight">
            {currentQuestion.targetWord.english}
         </h2>
         
         {/* 大按鈕：聽發音 + 慢速 */}
         <div className="flex justify-center mb-3">
           <SpeakButton text={currentQuestion.targetWord.english} size="md" showSlow={true} />
         </div>
         
         <p className="text-gray-500 text-sm">請選擇正確的中文意思</p>
      </div>

      {/* Options Grid */}
      <div className="grid grid-cols-1 gap-3 mb-6">
        {currentQuestion.options.map((option) => {
          let btnClass = "p-4 rounded-xl border-2 font-bold text-lg transition-all duration-200 flex justify-between items-center shadow-sm active:scale-95";
          const isSelected = selectedId === option.id;
          const isTarget = option.id === currentQuestion.targetWord.id;

          if (selectedId) {
            if (isTarget) {
              btnClass += " bg-green-500 border-green-600 text-white";
            } else if (isSelected && !isTarget) {
              btnClass += " bg-red-500 border-red-600 text-white";
            } else {
              btnClass += " bg-gray-100 border-gray-200 text-gray-400 opacity-50";
            }
          } else {
            btnClass += " bg-white border-gray-200 text-gray-700 hover:border-joyRed hover:text-joyRed hover:bg-red-50";
          }

          return (
            <button
              key={option.id}
              onClick={() => handleOptionClick(option)}
              disabled={!!selectedId}
              className={btnClass}
            >
              <span>{option.chinese}</span>
              {selectedId && isTarget && <CheckCircle size={20} />}
              {selectedId && isSelected && !isTarget && <AlertCircle size={20} />}
            </button>
          );
        })}
      </div>

      <div className="min-h-[60px]">
      {selectedId && (
        <div className="flex gap-2" style={{animation: 'slideUp 0.3s ease-out'}}>
          {!isCorrect && (
             <button 
             onClick={() => setShowStudyCard(true)}
             className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-bold shadow-md flex items-center justify-center gap-2 hover:bg-blue-600"
           >
             <BookOpen className="w-5 h-5" /> 學習這個字
           </button>
          )}
          <button 
            onClick={handleNextQuestion}
            className="flex-1 bg-joyRed text-white py-3 rounded-xl font-bold shadow-md flex items-center justify-center gap-2 hover:bg-red-700"
          >
            {questionNumber >= TOTAL_QUESTIONS ? '查看結果' : '下一題'} <ArrowRight size={20} />
          </button>
        </div>
      )}
      
      {!selectedId && (
          <button onClick={onExit} className="w-full py-3 text-gray-400 text-sm hover:text-gray-600">
            回到主選單
          </button>
      )}
      </div>

      {showStudyCard && currentQuestion && (
        <StudyCard 
          word={currentQuestion.targetWord} 
          onClose={() => setShowStudyCard(false)} 
        />
      )}
    </div>
  );
};

export default QuizGame;
