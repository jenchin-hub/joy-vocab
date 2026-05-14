import React from 'react';
import { Settings } from 'lucide-react';

interface HeaderProps {
  onSettingsClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onSettingsClick }) => {
  return (
    <header className="bg-white shadow-md w-full sticky top-0 z-40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-2xl">
        <div className="flex items-center gap-2">
          <div className="bg-joyRed text-white font-black text-lg px-3 py-1 rounded-lg shadow">JOY</div>
          <span className="text-gray-800 font-bold text-base hidden sm:inline">English 佳音英語</span>
        </div>
        <button 
          onClick={onSettingsClick}
          className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors" 
          title="設定 API Key"
          aria-label="設定"
        >
          <Settings size={22} />
        </button>
      </div>
      <div className="h-1 bg-joyRed w-full"></div>
    </header>
  );
};

export default Header;
