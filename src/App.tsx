import React, { useState } from 'react';
import Header from './components/Header';
import MainMenu from './components/MainMenu';
import QuizGame from './components/QuizGame';
import WordList from './components/WordList';
import SettingsModal from './components/SettingsModal';
import { GameState } from './types';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentLevel, setCurrentLevel] = useState<string>('M1');
  const [showSettings, setShowSettings] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header onSettingsClick={() => setShowSettings(true)} />
      
      <main className="container mx-auto px-4 py-6 flex-grow flex flex-col max-w-2xl w-full">
        {gameState === GameState.MENU && (
          <MainMenu 
            setGameState={setGameState} 
            currentLevel={currentLevel}
            setCurrentLevel={setCurrentLevel}
          />
        )}
        
        {gameState === GameState.PLAYING && (
          <QuizGame 
            level={currentLevel}
            onExit={() => setGameState(GameState.MENU)} 
          />
        )}

        {gameState === GameState.STUDY && (
           <WordList 
             initialLevel={currentLevel}
             onBack={() => setGameState(GameState.MENU)} 
           />
        )}
      </main>

      <footer className="w-full py-4 text-center bg-gray-50 border-t border-gray-200/50 mt-auto">
        <p className="text-joyRed font-bold text-lg tracking-wide">
          南屯惠文文山校系
        </p>
      </footer>

      {showSettings && (
        <SettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
};

export default App;
