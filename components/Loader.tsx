import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoaderProps {
  isCompact?: boolean;
}

const Loader: React.FC<LoaderProps> = ({ isCompact }) => {
  return (
    <div className="flex flex-col items-center justify-center z-10 relative">
        <div className="relative">
          {/* Animated glow */}
          <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full animate-pulse"></div>
          
          {/* Main Spinner */}
          <div className={`relative z-10 border-4 border-transparent border-t-primary border-r-secondary rounded-full animate-spin ${isCompact ? 'w-8 h-8' : 'w-16 h-16'}`}></div>
          
          {/* Inner Spinner */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-2 border-transparent border-b-highlight rounded-full animate-spin-slow ${isCompact ? 'w-4 h-4' : 'w-10 h-10'}`} style={{ animationDirection: 'reverse', animationDuration: '2s' }}></div>
        </div>
        
        <div className={`mt-6 flex flex-col items-center ${isCompact ? 'scale-75' : ''}`}>
           <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary animate-pulse">
              Analyzing Code
           </span>
           <div className="flex gap-1 mt-2">
             <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
             <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
             <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
           </div>
           <p className="text-xs text-muted mt-2">Generating optimal visualization...</p>
        </div>
    </div>
  );
};

export default Loader;