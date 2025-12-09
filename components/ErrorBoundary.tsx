import React, { ErrorInfo, ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0F172A] text-white p-4 font-sans">
          <div className="max-w-lg w-full bg-[#1E293B] border border-red-500/20 rounded-xl p-8 shadow-2xl">
             <div className="flex items-center gap-3 mb-6 text-red-500">
               <AlertCircle size={32} />
               <h2 className="text-xl font-bold">Something went wrong</h2>
             </div>
             
             <p className="text-gray-300 mb-6 leading-relaxed">
               The application encountered an unexpected error while rendering. This is likely due to a temporary glitch or a compatibility issue.
             </p>
             
             <div className="bg-black/30 p-4 rounded-lg overflow-auto max-h-64 mb-6 border border-white/5">
               <p className="text-xs font-mono text-gray-500 mb-2">Error Details:</p>
               <code className="text-sm font-mono text-red-300 block break-words whitespace-pre-wrap">
                 {this.state.error?.message || 'Unknown Error'}
               </code>
             </div>
             
             <button 
               onClick={() => window.location.reload()}
               className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg font-semibold transition-colors shadow-lg shadow-indigo-500/20"
             >
               Reload Application
             </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}