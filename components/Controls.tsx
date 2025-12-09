import React from 'react';
import { Play, Pause, SkipBack, SkipForward, Rewind, FastForward } from 'lucide-react';

interface ControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onStepForward: () => void;
  onStepBack: () => void;
  onReset: () => void;
  progress: number; // 0 to 100
  totalSteps: number;
  currentStep: number;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

const Controls: React.FC<ControlsProps> = ({ 
  isPlaying, 
  onPlayPause, 
  onStepForward, 
  onStepBack, 
  onReset,
  progress,
  totalSteps,
  currentStep,
  speed,
  onSpeedChange
}) => {
  return (
    <div className="bg-surface border-t border-white/10 p-4 flex items-center justify-between relative z-20">
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-dark/50">
        <div 
          className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300" 
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex items-center space-x-2 text-sm text-muted font-mono w-1/4">
        <span>Step {currentStep} / {totalSteps}</span>
      </div>

      <div className="flex items-center space-x-4">
        <button onClick={onReset} className="p-2 hover:bg-white/10 rounded-full text-muted hover:text-main transition-colors" title="Reset">
           <Rewind size={20} />
        </button>
        <button onClick={onStepBack} className="p-2 hover:bg-white/10 rounded-full text-muted hover:text-main transition-colors disabled:opacity-50" disabled={currentStep <= 1}>
           <SkipBack size={20} />
        </button>
        <button 
          onClick={onPlayPause} 
          className="p-4 bg-primary hover:bg-primary/90 rounded-full text-white shadow-lg shadow-primary/30 transition-all transform hover:scale-105 active:scale-95"
        >
           {isPlaying ? <Pause fill="currentColor" size={24} /> : <Play fill="currentColor" size={24} className="ml-1" />}
        </button>
        <button onClick={onStepForward} className="p-2 hover:bg-white/10 rounded-full text-muted hover:text-main transition-colors disabled:opacity-50" disabled={currentStep >= totalSteps}>
           <SkipForward size={20} />
        </button>
      </div>

      <div className="flex items-center space-x-4 w-1/4 justify-end">
        <span className="text-xs text-muted font-bold uppercase tracking-wider hidden md:inline">Speed</span>
        <input 
          type="range" 
          min="100" 
          max="2000" 
          step="100"
          value={2100 - speed} // Invert so right is faster
          onChange={(e) => onSpeedChange(2100 - parseInt(e.target.value))}
          className="w-24 accent-secondary h-1.5 bg-dark rounded-lg appearance-none cursor-pointer"
        />
      </div>
    </div>
  );
};

export default Controls;