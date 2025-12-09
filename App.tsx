import React, { useState, useEffect, useCallback, useRef } from 'react';
import CodeEditor from './components/CodeEditor';
import Visualizer from './components/Visualizer';
import Controls from './components/Controls';
import ComplexityChart from './components/ComplexityChart';
import TutorialOverlay from './components/TutorialOverlay';
import { SAMPLE_ALGORITHMS, ALGORITHM_DIFFICULTY } from './constants';
import { analyzeCodeAndGenerateSteps, hasApiKey } from './services/geminiService';
import { AlgorithmAnalysis, Step, AlgorithmType } from './types';
import { 
  Play, Activity, Box, Info, Sparkles, AlertCircle, AlertTriangle, 
  BookOpen, Zap, GraduationCap, Lightbulb, Swords, Trophy,
  Moon, Sun, Share2, Save, Download, Keyboard, HelpCircle
} from 'lucide-react';

function App() {
  // State for Primary Algorithm
  const [code, setCode] = useState<string>(SAMPLE_ALGORITHMS.quicksort || "");
  const [language, setLanguage] = useState<string>("javascript");
  const [analysis, setAnalysis] = useState<AlgorithmAnalysis | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // State for Secondary Algorithm (Comparison Mode)
  const [isComparisonMode, setIsComparisonMode] = useState(false);
  const [secondCode, setSecondCode] = useState<string>(SAMPLE_ALGORITHMS.bubbleSort || "");
  const [secondLanguage, setSecondLanguage] = useState<string>("javascript");
  const [secondAnalysis, setSecondAnalysis] = useState<AlgorithmAnalysis | null>(null);
  const [currentStepIndex2, setCurrentStepIndex2] = useState(0);

  // Global State
  const [activeTab, setActiveTab] = useState<'primary' | 'secondary'>('primary');
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1000);
  const [is3D, setIs3D] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isApiKeyMissing, setIsApiKeyMissing] = useState(false);
  
  // UI Features
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [showTutorial, setShowTutorial] = useState(false);
  const [explanationMode, setExplanationMode] = useState<'beginner' | 'intermediate' | 'expert'>('intermediate');

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Initialize
  useEffect(() => {
    // Check API Key
    if (!hasApiKey()) {
      setIsApiKeyMissing(true);
      setError("Configuration Error: Gemini API Key is missing. The application requires 'process.env.API_KEY' to be set.");
    }

    // Check Tutorial seen status
    const tutorialSeen = localStorage.getItem('qm_tutorial_seen');
    if (!tutorialSeen) {
      setShowTutorial(true);
    }

    // Check URL params for shared code
    const params = new URLSearchParams(window.location.search);
    const sharedCode = params.get('code');
    if (sharedCode) {
      try {
        setCode(atob(sharedCode));
      } catch (e) {
        console.error("Failed to decode shared code");
      }
    }
  }, []);

  // Theme Toggle
  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in textarea
      if ((e.target as HTMLElement).tagName === 'TEXTAREA') return;

      switch(e.code) {
        case 'Space':
          e.preventDefault();
          setIsPlaying(prev => !prev);
          break;
        case 'ArrowRight':
          stepForward();
          break;
        case 'ArrowLeft':
          stepBack();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [analysis, secondAnalysis]);

  // Saving / Sharing
  const saveAlgorithm = () => {
    const name = prompt("Enter a name for this algorithm:");
    if (name) {
      const saved = JSON.parse(localStorage.getItem('qm_saved_algos') || '{}');
      saved[name] = code;
      localStorage.setItem('qm_saved_algos', JSON.stringify(saved));
      alert("Algorithm saved locally!");
    }
  };

  const shareVisualization = () => {
    const encoded = btoa(code);
    const url = `${window.location.origin}${window.location.pathname}?code=${encoded}`;
    navigator.clipboard.writeText(url);
    alert("Shareable link copied to clipboard!");
  };

  const handleVisualize = async () => {
    if (isApiKeyMissing) return;

    setIsLoading(true);
    setError(null);
    setAnalysis(null);
    setSecondAnalysis(null);

    try {
      if (!code.trim()) throw new Error("Please enter code for Algorithm 1.");
      if (isComparisonMode && !secondCode.trim()) throw new Error("Please enter code for Algorithm 2.");

      const randomInput = Array.from({ length: 8 }, () => Math.floor(Math.random() * 50) + 1);

      const p1 = analyzeCodeAndGenerateSteps(code, isComparisonMode ? randomInput : undefined);
      
      let p2 = Promise.resolve(null as AlgorithmAnalysis | null);
      if (isComparisonMode) {
          p2 = analyzeCodeAndGenerateSteps(secondCode, randomInput);
      }

      const [result1, result2] = await Promise.all([p1, p2]);

      if (!result1) throw new Error("Failed to analyze primary algorithm.");
      setAnalysis(result1);
      
      if (isComparisonMode && result2) {
          setSecondAnalysis(result2);
      }

      setCurrentStepIndex(0);
      setCurrentStepIndex2(0);
      setIsPlaying(false);

    } catch (err: any) {
      console.error("Analysis Error:", err);
      setError(err.message || "An unexpected error occurred during analysis");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadExample = () => {
    try {
      const keys = Object.keys(SAMPLE_ALGORITHMS) as Array<keyof typeof SAMPLE_ALGORITHMS>;
      const randomKey = keys[Math.floor(Math.random() * keys.length)];
      
      if (activeTab === 'primary') {
          setCode(SAMPLE_ALGORITHMS[randomKey]);
          setLanguage("javascript");
      } else {
          setSecondCode(SAMPLE_ALGORITHMS[randomKey]);
          setSecondLanguage("javascript");
      }
      
      if (isComparisonMode) {
         setAnalysis(null);
         setSecondAnalysis(null);
      } else {
         setAnalysis(null);
      }
      setIsPlaying(false);
      setError(null);
    } catch (e) {
      console.error("Error loading example:", e);
    }
  };

  // Playback Logic
  const stepForward = useCallback(() => {
    let canMove1 = false;
    let canMove2 = false;

    if (analysis && analysis.steps && currentStepIndex < analysis.steps.length - 1) {
        setCurrentStepIndex(prev => prev + 1);
        canMove1 = true;
    }

    if (isComparisonMode && secondAnalysis && secondAnalysis.steps && currentStepIndex2 < secondAnalysis.steps.length - 1) {
        setCurrentStepIndex2(prev => prev + 1);
        canMove2 = true;
    }

    if (!canMove1 && !canMove2) {
        setIsPlaying(false);
    }
  }, [analysis, secondAnalysis, currentStepIndex, currentStepIndex2, isComparisonMode]);

  const stepBack = () => {
    if (currentStepIndex > 0) setCurrentStepIndex(prev => prev - 1);
    if (isComparisonMode && currentStepIndex2 > 0) setCurrentStepIndex2(prev => prev - 1);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(stepForward, speed);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, speed, stepForward]);

  const currentStep1: Step | undefined = analysis?.steps?.[currentStepIndex];
  const currentStep2: Step | undefined = secondAnalysis?.steps?.[currentStepIndex2];

  const getWinner = () => {
      if (!analysis || !secondAnalysis) return null;
      if (analysis.steps.length < secondAnalysis.steps.length) return "algo1";
      if (secondAnalysis.steps.length < analysis.steps.length) return "algo2";
      return "tie";
  };
  const winner = getWinner();

  const currentAlgorithmValue = Object.keys(SAMPLE_ALGORITHMS).find(
    key => SAMPLE_ALGORITHMS[key as keyof typeof SAMPLE_ALGORITHMS] === code
  ) || "custom";

  const handleAlgorithmChange = (val: string) => {
    if (val === "custom") {
        const newCode = "// Paste your custom algorithm here...";
        if (activeTab === 'primary') setCode(newCode);
        else setSecondCode(newCode);
        setLanguage("javascript");
    } else {
        const selected = SAMPLE_ALGORITHMS[val as keyof typeof SAMPLE_ALGORITHMS];
        if (selected) {
            if (activeTab === 'primary') setCode(selected);
            else setSecondCode(selected);
            setLanguage("javascript");
        }
    }
    if (activeTab === 'primary') setAnalysis(null);
    else setSecondAnalysis(null);
  };

  return (
    <div className="flex flex-col h-screen bg-dark text-main overflow-hidden font-sans transition-colors duration-300">
      
      {showTutorial && <TutorialOverlay onClose={() => {
        setShowTutorial(false);
        localStorage.setItem('qm_tutorial_seen', 'true');
      }} />}

      {/* Top Navigation */}
      <header className="h-16 bg-surface border-b border-white/10 flex items-center justify-between px-6 z-20 shadow-md flex-shrink-0 transition-colors duration-300">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-primary to-secondary p-2 rounded-lg shadow-lg shadow-primary/20">
            <Box size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-tight">
            QuantumMind
          </h1>
        </div>

        <div className="flex items-center space-x-3">
          {/* Controls */}
          <div className="flex items-center bg-dark/50 rounded-lg p-1 border border-white/5">
              <button 
                onClick={() => {
                    setIsComparisonMode(!isComparisonMode);
                    setAnalysis(null);
                    setSecondAnalysis(null);
                }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-all font-medium ${isComparisonMode ? 'bg-amber-500/20 text-amber-500' : 'text-muted hover:text-main'}`}
                title="Toggle Race Mode"
              >
                <Swords size={16} />
                <span className="hidden md:inline">{isComparisonMode ? 'Race Mode' : 'Single Mode'}</span>
              </button>

              <div className="w-px h-4 bg-white/10 mx-1"></div>

              <select 
                className="bg-transparent text-sm outline-none text-main px-2 cursor-pointer hover:text-primary transition-colors"
                onChange={(e) => handleAlgorithmChange(e.target.value)}
                value={currentAlgorithmValue}
              >
                <option value="custom">Custom Code</option>
                <optgroup label="Sorting">
                    <option value="quicksort">Quick Sort</option>
                    <option value="mergesort">Merge Sort</option>
                    <option value="bubbleSort">Bubble Sort</option>
                    <option value="radixSort">Radix Sort</option>
                    <option value="countingSort">Counting Sort</option>
                </optgroup>
                <optgroup label="Search">
                    <option value="binarySearch">Binary Search</option>
                </optgroup>
                <optgroup label="Dynamic Programming">
                    <option value="fibonacci">Fibonacci</option>
                    <option value="knapsack">Knapsack</option>
                </optgroup>
                <optgroup label="Graph">
                    <option value="kruskalMST">Kruskal's MST</option>
                    <option value="primMST">Prim's MST</option>
                </optgroup>
                <optgroup label="Backtracking">
                    <option value="nQueens">N-Queens</option>
                    <option value="sudokuSolver">Sudoku</option>
                </optgroup>
              </select>

              {/* Difficulty Badge */}
              {currentAlgorithmValue !== 'custom' && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ml-2 border ${
                   ALGORITHM_DIFFICULTY[currentAlgorithmValue] === 'Easy' ? 'text-green-500 border-green-500/30 bg-green-500/10' :
                   ALGORITHM_DIFFICULTY[currentAlgorithmValue] === 'Medium' ? 'text-amber-500 border-amber-500/30 bg-amber-500/10' :
                   'text-red-500 border-red-500/30 bg-red-500/10'
                }`}>
                  {ALGORITHM_DIFFICULTY[currentAlgorithmValue]}
                </span>
              )}
          </div>

          <div className="h-6 w-px bg-white/10"></div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button onClick={handleLoadExample} className="p-2 text-muted hover:text-primary transition-colors" title="Random Example">
                <Sparkles size={18} />
            </button>
            <button onClick={shareVisualization} className="p-2 text-muted hover:text-primary transition-colors" title="Share Visualization">
                <Share2 size={18} />
            </button>
            <button onClick={() => setShowTutorial(true)} className="p-2 text-muted hover:text-primary transition-colors" title="Help">
                <HelpCircle size={18} />
            </button>
            <button onClick={toggleTheme} className="p-2 text-muted hover:text-primary transition-colors" title="Toggle Theme">
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        
        {/* API Key Missing Overlay */}
        {isApiKeyMissing && (
            <div className="absolute top-0 left-0 right-0 z-50 bg-red-900/90 text-white px-6 py-3 flex items-center justify-center gap-3 backdrop-blur-sm border-b border-red-500/50 shadow-xl animate-fade-in">
                <AlertTriangle className="text-red-400 fill-current" size={24} />
                <div className="flex flex-col">
                    <span className="font-bold text-lg">System Configuration Error</span>
                    <span className="text-sm text-red-100">The <code>API_KEY</code> environment variable is missing. Please configure your Gemini API Key.</span>
                </div>
            </div>
        )}

        {/* Left Panel: Code & Complexity */}
        <div className="w-5/12 flex flex-col border-r border-white/10 bg-surface/50 transition-colors duration-300">
           
           {/* Code Tabs (Comparison Mode) */}
           {isComparisonMode && (
               <div className="flex border-b border-white/10">
                   <button 
                     onClick={() => setActiveTab('primary')}
                     className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'primary' ? 'border-primary text-main bg-white/5' : 'border-transparent text-muted hover:text-main'}`}
                   >
                     <div className="w-2 h-2 rounded-full bg-primary"></div>
                     Algorithm 1
                   </button>
                   <button 
                     onClick={() => setActiveTab('secondary')}
                     className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 border-b-2 transition-colors ${activeTab === 'secondary' ? 'border-secondary text-main bg-white/5' : 'border-transparent text-muted hover:text-main'}`}
                   >
                     <div className="w-2 h-2 rounded-full bg-secondary"></div>
                     Algorithm 2
                   </button>
               </div>
           )}

           {/* Complexity Card */}
           {((activeTab === 'primary' && analysis) || (activeTab === 'secondary' && secondAnalysis)) && (
            <div className="p-4 border-b border-white/10 bg-surface/30 backdrop-blur-sm animate-fade-in flex-shrink-0">
              <div className="flex justify-between items-start mb-2">
                <div>
                   <h2 className="text-base font-semibold text-main flex items-center gap-2">
                     <Activity size={16} className={activeTab === 'primary' ? 'text-primary' : 'text-secondary'}/> 
                     {(activeTab === 'primary' ? analysis?.name : secondAnalysis?.name) || "Unknown"}
                   </h2>
                </div>
                <div className="font-mono text-muted text-sm font-bold">
                   {(activeTab === 'primary' ? analysis?.timeComplexity?.average : secondAnalysis?.timeComplexity?.average) || "N/A"}
                </div>
              </div>
              <ComplexityChart complexity={(activeTab === 'primary' ? analysis?.timeComplexity?.average : secondAnalysis?.timeComplexity?.average) || "O(n)"} />
            </div>
           )}

           {/* Code Editor */}
           <div className="flex-1 p-4 overflow-hidden flex flex-col min-h-0 relative group">
              {/* Save/Load Overlay Buttons */}
              <div className="absolute top-6 right-8 z-10 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                 <button onClick={saveAlgorithm} className="p-1.5 bg-surface border border-white/10 rounded-md text-muted hover:text-primary shadow-lg" title="Save Code">
                    <Save size={14} />
                 </button>
              </div>

              <CodeEditor 
                code={activeTab === 'primary' ? code : secondCode} 
                onChange={activeTab === 'primary' ? setCode : setSecondCode}
                highlightLine={activeTab === 'primary' ? currentStep1?.codeLine : currentStep2?.codeLine}
                language={activeTab === 'primary' ? language : secondLanguage}
                onLanguageChange={(l) => activeTab === 'primary' ? setLanguage(l) : setSecondLanguage(l)}
              />
              <button 
                onClick={handleVisualize}
                disabled={isLoading || isApiKeyMissing}
                className={`mt-4 w-full py-3 rounded-lg font-semibold shadow-lg transition-all flex items-center justify-center gap-2 flex-shrink-0
                    ${isApiKeyMissing 
                        ? 'bg-gray-700 text-gray-500 cursor-not-allowed shadow-none' 
                        : isComparisonMode 
                           ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-orange-500 hover:to-amber-500 shadow-orange-500/20 text-white'
                           : 'bg-gradient-to-r from-primary to-indigo-600 hover:from-indigo-500 hover:to-primary shadow-indigo-500/20 text-white'
                    }
                `}
              >
                {isLoading ? (
                  <>
                     <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                     <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    {isComparisonMode ? <Swords size={18} /> : <Play size={18} />} 
                    {isComparisonMode ? "Race Algorithms" : "Visualize Algorithm"}
                  </>
                )}
              </button>
              
              {/* Error Display */}
              {error && (
                <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-3 flex-shrink-0 animate-fade-in">
                  <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
                  <div className="overflow-hidden">
                    <h4 className="text-red-400 font-medium text-sm">Error</h4>
                    <p className="text-red-400/80 text-xs mt-1 break-words">{error}</p>
                  </div>
                </div>
              )}
           </div>
        </div>

        {/* Right Panel: Visualization & Explanation */}
        <div className="w-7/12 flex flex-col bg-gradient-to-b from-dark to-surface relative min-h-0 transition-colors duration-300">
           
           {/* Visualizer Canvas Area */}
           <div className={`flex-1 relative overflow-hidden p-4 min-h-0 grid ${isComparisonMode ? 'grid-rows-2 gap-2' : 'grid-rows-1'}`}>
              
              {/* Visualizer 1 */}
              <div className="relative flex flex-col">
                  {isComparisonMode && (
                      <div className="absolute top-2 left-2 z-10 flex items-center gap-2 px-2 py-1 bg-black/40 backdrop-blur rounded text-xs text-gray-300 border border-white/10">
                          <div className="w-2 h-2 rounded-full bg-primary"></div>
                          {analysis?.name || "Algorithm 1"}
                          <span className="font-mono text-white ml-2">{currentStepIndex}/{analysis?.steps.length || 0}</span>
                      </div>
                  )}
                  <div className="flex-1 bg-surface/30 rounded-xl border border-white/5 overflow-hidden">
                      <Visualizer 
                        state={currentStep1?.state} 
                        type={analysis?.type || AlgorithmType.Sorting} 
                        is3D={is3D}
                        isLoading={isLoading && activeTab === 'primary'} // Show loader if primary is active
                        isCompact={isComparisonMode}
                      />
                  </div>
              </div>

              {/* Visualizer 2 (Comparison Mode) */}
              {isComparisonMode && (
                  <div className="relative flex flex-col">
                      <div className="absolute top-2 left-2 z-10 flex items-center gap-2 px-2 py-1 bg-black/40 backdrop-blur rounded text-xs text-gray-300 border border-white/10">
                          <div className="w-2 h-2 rounded-full bg-secondary"></div>
                          {secondAnalysis?.name || "Algorithm 2"}
                          <span className="font-mono text-white ml-2">{currentStepIndex2}/{secondAnalysis?.steps.length || 0}</span>
                      </div>
                      <div className="flex-1 bg-surface/30 rounded-xl border border-white/5 overflow-hidden">
                           <Visualizer 
                            state={currentStep2?.state} 
                            type={secondAnalysis?.type || AlgorithmType.Sorting} 
                            is3D={is3D}
                            isLoading={isLoading && activeTab === 'secondary'} // Show loader only if we are waiting
                            isCompact={isComparisonMode}
                          />
                      </div>
                  </div>
              )}
           </div>

           {/* Matchup Bar */}
           {isComparisonMode && analysis && secondAnalysis && !isLoading && (
               <div className="px-6 py-2 bg-surface/50 border-t border-white/5 flex items-center justify-between text-xs font-mono">
                   <div className="flex items-center gap-2 text-primary font-bold">
                       <span>Steps: {analysis.steps.length}</span>
                       {winner === 'algo1' && <Trophy size={14} className="text-yellow-400" />}
                   </div>
                   <div className="flex items-center gap-2 text-muted">
                       <span className="uppercase tracking-widest font-bold">VS</span>
                   </div>
                   <div className="flex items-center gap-2 text-secondary font-bold">
                       {winner === 'algo2' && <Trophy size={14} className="text-yellow-400" />}
                       <span>Steps: {secondAnalysis.steps.length}</span>
                   </div>
               </div>
           )}

           {/* Explanation Panel */}
           {!isComparisonMode ? (
             currentStep1 ? (
               <div className="bg-surface border-t border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] z-10 flex flex-col max-h-[40%] overflow-hidden transition-all duration-300">
                 <div className="flex items-center justify-between px-6 py-2 border-b border-white/5 bg-black/20">
                   <div className="flex space-x-1">
                     {[
                       { id: 'beginner', label: 'Beginner', icon: BookOpen },
                       { id: 'intermediate', label: 'Intermediate', icon: Zap },
                       { id: 'expert', label: 'Expert', icon: GraduationCap }
                     ].map((mode) => (
                       <button
                         key={mode.id}
                         onClick={() => setExplanationMode(mode.id as any)}
                         className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                           explanationMode === mode.id 
                             ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                             : 'text-muted hover:text-main hover:bg-white/5'
                         }`}
                       >
                         <mode.icon size={12} />
                         {mode.label}
                       </button>
                     ))}
                   </div>
                   
                   {/* Hint for keyboard */}
                   <div className="hidden md:flex items-center gap-2 text-[10px] text-muted opacity-60">
                     <span className="flex items-center gap-1"><Keyboard size={10} /> Shortcuts: Space (Play), Arrows (Step)</span>
                   </div>
                 </div>

                 <div className="p-6 overflow-y-auto custom-scrollbar">
                   <div className="flex items-start gap-4">
                     <div className="bg-gradient-to-br from-primary/20 to-secondary/20 p-2.5 rounded-xl border border-white/5 shrink-0">
                       <Info size={24} className="text-primary" />
                     </div>
                     <div className="flex-1 space-y-3">
                       <h3 className="font-semibold text-main text-lg tracking-tight leading-none">
                         {currentStep1.description}
                       </h3>
                       <p className="text-muted text-sm leading-relaxed animate-fade-in">
                         {typeof currentStep1.explanation === 'object' 
                            ? currentStep1.explanation[explanationMode] 
                            : currentStep1.explanation}
                       </p>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                          {currentStep1.analogy && (
                              <div className="bg-amber-500/10 border border-amber-500/20 p-3 rounded-lg">
                                  <h5 className="text-amber-500 text-xs font-bold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                      <Lightbulb size={12}/> Analogy
                                  </h5>
                                  <p className="text-muted text-xs italic">"{currentStep1.analogy}"</p>
                              </div>
                          )}
                       </div>
                     </div>
                   </div>
                 </div>
               </div>
             ) : (
                !isLoading && (
                    <div className="bg-surface border-t border-white/10 p-8 flex items-center justify-center text-muted text-sm flex-col gap-2">
                        <Box className="opacity-20" size={40} />
                        <p>Visualization controls will appear here.</p>
                    </div>
                )
             )
           ) : (
             <div className="bg-surface border-t border-white/10 p-4">
                 <div className="flex items-center justify-center gap-4 text-xs text-muted mb-2">
                     <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary"></div> {analysis?.name || "Algo 1"}</span>
                     <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-secondary"></div> {secondAnalysis?.name || "Algo 2"}</span>
                 </div>
             </div>
           )}

           {/* Playback Controls */}
           <Controls 
             isPlaying={isPlaying}
             onPlayPause={() => setIsPlaying(!isPlaying)}
             onStepForward={stepForward}
             onStepBack={stepBack}
             onReset={() => {
                setIsPlaying(false);
                setCurrentStepIndex(0);
                setCurrentStepIndex2(0);
             }}
             progress={analysis?.steps ? ((currentStepIndex + 1) / analysis.steps.length) * 100 : 0}
             totalSteps={analysis?.steps?.length || 0}
             currentStep={currentStepIndex + 1}
             speed={speed}
             onSpeedChange={setSpeed}
           />
        </div>

      </main>
    </div>
  );
}

export default App;