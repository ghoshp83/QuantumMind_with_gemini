import React, { useState } from 'react';
import { X, ChevronRight, Check } from 'lucide-react';

interface TutorialOverlayProps {
  onClose: () => void;
}

const steps = [
  {
    title: "Welcome to QuantumMind",
    description: "Transforms your algorithm code into stunning 3D interactive visualizations using AI. Let's show you around!",
    target: "header"
  },
  {
    title: "Write or Choose Algorithms",
    description: "Use the editor to write your own code, or select from our library of examples ranging from Easy to Hard.",
    target: "editor"
  },
  {
    title: "Compare & Race",
    description: "Switch to 'Comparison Mode' to run two algorithms side-by-side and see who wins the race!",
    target: "mode-switch"
  },
  {
    title: "Interactive Visualization",
    description: "Control the playback, switch between 2D/3D views, and read AI-generated explanations for every step.",
    target: "visualizer"
  }
];

const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-surface border border-white/10 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden relative animate-slide-up">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 h-1 bg-dark w-full">
           <div 
             className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-300"
             style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
           ></div>
        </div>

        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-muted hover:text-main transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-8 pt-10 text-center">
           <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
              <span className="font-mono text-2xl font-bold">{currentStep + 1}</span>
           </div>
           
           <h2 className="text-2xl font-bold text-main mb-3">{steps[currentStep].title}</h2>
           <p className="text-muted leading-relaxed mb-8">
             {steps[currentStep].description}
           </p>

           <button 
             onClick={handleNext}
             className="w-full py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
           >
             {currentStep === steps.length - 1 ? (
               <>Get Started <Check size={18} /></>
             ) : (
               <>Next Step <ChevronRight size={18} /></>
             )}
           </button>
        </div>
        
        <div className="bg-dark/30 p-4 flex justify-center gap-2">
           {steps.map((_, i) => (
             <div 
               key={i} 
               className={`w-2 h-2 rounded-full transition-colors ${i === currentStep ? 'bg-primary' : 'bg-white/10'}`}
             />
           ))}
        </div>
      </div>
    </div>
  );
};

export default TutorialOverlay;