import React, { useState } from 'react';
import { Volume2, Turtle } from 'lucide-react';
import { speak, isSpeechSupported } from '../services/speechService';

interface SpeakButtonProps {
  text: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'pill' | 'circle';
  showSlow?: boolean;
}

const SpeakButton: React.FC<SpeakButtonProps> = ({ 
  text, 
  size = 'md', 
  variant = 'pill',
  showSlow = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  if (!isSpeechSupported()) return null;

  const handleSpeak = (slow: boolean = false) => {
    setIsPlaying(true);
    speak(text, { slow });
    // 動畫提示用 (TTS 沒有可靠的結束事件回呼，估算一個時間)
    const ms = Math.max(800, text.length * 90);
    setTimeout(() => setIsPlaying(false), ms);
  };

  const sizeClasses = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
    lg: 'h-14 px-6 text-base',
  };

  const iconSize = size === 'lg' ? 22 : size === 'md' ? 18 : 14;

  if (variant === 'circle') {
    const circleSize = size === 'lg' ? 'w-14 h-14' : size === 'md' ? 'w-10 h-10' : 'w-8 h-8';
    return (
      <button
        onClick={(e) => { e.stopPropagation(); handleSpeak(false); }}
        className={`${circleSize} flex items-center justify-center rounded-full bg-joyBlue text-white shadow-md hover:bg-blue-700 active:scale-90 transition-all ${isPlaying ? 'animate-pulse' : ''}`}
        title="發音"
        aria-label={`播放 ${text} 的發音`}
      >
        <Volume2 size={iconSize} />
      </button>
    );
  }

  return (
    <div className="inline-flex gap-2">
      <button
        onClick={(e) => { e.stopPropagation(); handleSpeak(false); }}
        className={`${sizeClasses[size]} inline-flex items-center justify-center gap-2 rounded-full bg-joyBlue text-white shadow-md hover:bg-blue-700 active:scale-95 transition-all font-bold ${isPlaying ? 'animate-pulse' : ''}`}
        aria-label={`播放 ${text} 的發音`}
      >
        <Volume2 size={iconSize} />
        <span>聽發音</span>
      </button>
      {showSlow && (
        <button
          onClick={(e) => { e.stopPropagation(); handleSpeak(true); }}
          className={`${sizeClasses[size]} inline-flex items-center justify-center gap-2 rounded-full bg-white text-joyBlue border-2 border-joyBlue shadow-sm hover:bg-blue-50 active:scale-95 transition-all font-bold`}
          aria-label={`慢速播放 ${text}`}
          title="慢速發音"
        >
          <Turtle size={iconSize} />
          <span>慢速</span>
        </button>
      )}
    </div>
  );
};

export default SpeakButton;
