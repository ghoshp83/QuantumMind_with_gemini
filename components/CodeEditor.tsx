import React, { useRef, useEffect } from 'react';

interface CodeEditorProps {
  code: string;
  onChange: (code: string) => void;
  highlightLine?: number;
  language: string;
  onLanguageChange: (lang: string) => void;
}

const EXTENSIONS: Record<string, string> = {
  javascript: 'js',
  python: 'py',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
  csharp: 'cs',
  go: 'go',
  rust: 'rs',
  typescript: 'ts',
  ruby: 'rb',
  swift: 'swift',
  php: 'php'
};

const CodeEditor: React.FC<CodeEditorProps> = ({ 
  code, 
  onChange, 
  highlightLine, 
  language, 
  onLanguageChange 
}) => {
  const lines = code.split('\n');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.currentTarget.scrollTop;
    }
    if (overlayRef.current) {
      overlayRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  // Auto-scroll to highlighted line
  useEffect(() => {
    if (highlightLine && textareaRef.current) {
      const lineHeight = 24; // h-6 corresponds to 24px (1.5rem)
      const lineTop = (highlightLine - 1) * lineHeight;
      const containerHeight = textareaRef.current.clientHeight;
      
      // Calculate scroll position to center the highlighted line
      const scrollTarget = lineTop - containerHeight / 2 + lineHeight / 2;
      
      textareaRef.current.scrollTo({
        top: Math.max(0, scrollTarget),
        behavior: 'smooth'
      });
    }
  }, [highlightLine]);

  return (
    <div className="h-full flex flex-col bg-surface rounded-xl overflow-hidden shadow-lg border border-white/10">
      <div className="bg-dark/50 px-4 py-2 text-sm text-gray-400 border-b border-white/10 flex justify-between items-center">
        <span className="font-mono flex items-center gap-2">
          <span className="opacity-50">file:</span>
          algorithm.{EXTENSIONS[language] || 'txt'}
        </span>
        
        <div className="relative group">
          <select 
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="appearance-none bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded px-3 py-1 text-xs font-medium outline-none cursor-pointer transition-colors pr-8"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="typescript">TypeScript</option>
            <option value="csharp">C#</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
            <option value="ruby">Ruby</option>
          </select>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-primary/50">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6"/>
            </svg>
          </div>
        </div>
      </div>
      
      <div className="flex-1 relative font-mono text-sm">
        
        {/* Line Numbers */}
        <div 
          ref={lineNumbersRef}
          className="absolute top-0 left-0 bottom-0 w-12 bg-dark/30 text-gray-600 text-right pr-3 pt-4 select-none overflow-hidden"
        >
          {lines.map((_, i) => (
            <div key={i} className="leading-6 h-6 text-xs">{i + 1}</div>
          ))}
        </div>

        {/* Highlight Overlay */}
        <div 
            ref={overlayRef}
            className="absolute top-0 left-12 right-0 bottom-0 pt-4 pointer-events-none overflow-hidden"
        >
            {lines.map((_, i) => (
            <div 
                key={i} 
                className={`h-6 w-full transition-colors duration-200 ${
                highlightLine === i + 1 
                    ? 'bg-primary/20 border-l-2 border-primary' 
                    : 'transparent'
                }`}
            />
            ))}
        </div>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          className="absolute top-0 left-12 right-0 bottom-0 w-[calc(100%-3rem)] h-full bg-transparent text-gray-300 p-4 pt-4 leading-6 outline-none resize-none z-10 whitespace-pre overflow-auto"
          spellCheck={false}
          placeholder="Paste your code here..."
        />

      </div>
    </div>
  );
};

export default CodeEditor;