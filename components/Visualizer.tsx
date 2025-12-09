import React from 'react';
import { VisualizationState, AlgorithmType } from '../types';
import { Box } from 'lucide-react';
import Loader from './Loader';

interface VisualizerProps {
  state: VisualizationState | undefined;
  type: AlgorithmType;
  is3D: boolean;
  isLoading?: boolean;
  isCompact?: boolean; // New prop for side-by-side mode
}

const Visualizer: React.FC<VisualizerProps> = ({ state, type, is3D, isLoading, isCompact = false }) => {
  // Common container with 3D perspective - reduced padding if compact
  const containerClass = `h-full w-full flex items-center justify-center ${isCompact ? 'p-2' : 'p-8'} bg-surface rounded-xl border border-white/10 ${is3D ? 'overflow-visible' : 'overflow-hidden'} relative perspective-1000 shadow-inner`;
  
  // Helper to render floating 3D annotation
  const renderFloatingLabel = (text: string) => (
      <div 
        className="absolute top-10 left-1/2 -translate-x-1/2 z-20 pointer-events-none animate-bounce-slow"
        style={is3D ? { transform: 'translateZ(50px)' } : {}}
      >
          <div className={`bg-white/10 backdrop-blur-md border border-white/20 ${isCompact ? 'px-2 py-1 text-xs' : 'px-4 py-2 text-sm'} rounded-full text-white font-bold shadow-[0_0_15px_rgba(99,102,241,0.5)] whitespace-nowrap flex items-center gap-2`}>
              <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
              {text}
          </div>
          {/* Arrow pointing down */}
          <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-white/20 mx-auto"></div>
      </div>
  );

  if (isLoading) {
    return (
      <div className={containerClass}>
        <Loader isCompact={isCompact} />
      </div>
    );
  }

  if (!state) {
    return (
      <div className="h-full flex items-center justify-center text-muted bg-surface/50 rounded-xl border border-white/5 border-dashed relative overflow-hidden">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-5" 
             style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
        </div>
        
        <div className="text-center p-6 relative z-10 max-w-md">
          <div className={`${isCompact ? 'w-12 h-12' : 'w-20 h-20'} bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-white/10 rotate-3 transition-transform hover:rotate-6`}>
             <Box size={isCompact ? 24 : 40} className="text-muted" />
          </div>
          <h3 className={`${isCompact ? 'text-base' : 'text-xl'} mb-3 font-semibold text-main`}>Ready</h3>
          {!isCompact && (
            <p className="text-muted leading-relaxed">
                Paste your algorithm code on the left or select an example.
            </p>
          )}
        </div>
      </div>
    );
  }

  // Handle Graph/Tree visualizations (includes Neural Networks)
  if (state.graphData && state.graphData.nodes && state.graphData.nodes.length > 0) {
    const { nodes, links } = state.graphData;
    
    return (
      <div className={containerClass}>
        <div className={`relative w-full h-full transition-transform duration-700 ${is3D ? 'preserve-3d' : ''}`}
             style={is3D ? { transform: 'rotateX(10deg) rotateY(10deg) scale(0.95)' } : {}}
        >
          {/* Annotation Label */}
          {state.label && renderFloatingLabel(state.label)}

          {/* SVG Container */}
          <svg className="w-full h-full overflow-visible" style={is3D ? { transform: 'translateZ(0)' } : {}}>
             <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
                </marker>
             </defs>
             
             {/* Links */}
             {links && links.map((link: any, i: number) => {
               const sourceNode = nodes.find((n: any) => n.id === link.source);
               const targetNode = nodes.find((n: any) => n.id === link.target);
               
               if (!sourceNode || !targetNode) return null;

               return (
                 <line 
                   key={i}
                   x1={`${sourceNode.x}%`} y1={`${sourceNode.y}%`} 
                   x2={`${targetNode.x}%`} y2={`${targetNode.y}%`}
                   stroke="#475569"
                   strokeWidth="1.5"
                   opacity="0.6"
                   className="transition-all duration-300"
                   style={is3D ? { transform: 'translateZ(-10px)' } : {}}
                 />
               );
             })}

             {/* Nodes */}
             {nodes.map((node: any) => {
               const isActive = state.activeNodeId === node.id;
               const isVisited = state.visitedNodeIds?.includes(node.id);
               // @ts-ignore
               const isPath = state.pathNodeIds?.includes(node.id);

               let fill = "#1E293B"; 
               let stroke = "#475569";
               let strokeWidth = "2";

               if (isActive) {
                 fill = "#F59E0B"; 
                 stroke = "#F59E0B";
               } else if (isPath) {
                 fill = "#10B981"; 
                 stroke = "#10B981";
               } else if (isVisited) {
                 fill = "#6366F1"; 
                 stroke = "#6366F1";
               }

               return (
                 <g key={node.id} className="transition-all duration-500 ease-in-out">
                    <circle 
                      cx={`${node.x}%`} cy={`${node.y}%`} 
                      r={isCompact ? (isActive ? 16 : 12) : (isActive ? 22 : 18)} 
                      fill={fill} 
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      className="drop-shadow-lg"
                      style={{ transition: 'all 0.3s ease' }}
                    />
                    
                    {/* 3D Glow Effect for Active Node */}
                    {is3D && isActive && (
                        <circle 
                            cx={`${node.x}%`} cy={`${node.y}%`} 
                            r={isCompact ? 20 : 25} 
                            fill={fill}
                            opacity="0.3"
                            style={{ transform: 'translateZ(-15px)' }}
                        />
                    )}

                    <text 
                      x={`${node.x}%`} y={`${node.y}%`} 
                      dy=".3em" 
                      textAnchor="middle" 
                      fill="white" 
                      className={`${isCompact ? 'text-[8px]' : 'text-[10px] md:text-xs'} font-mono font-bold pointer-events-none select-none`}
                    >
                      {node.value}
                    </text>
                 </g>
               );
             })}
          </svg>
        </div>
      </div>
    );
  }

  // Handle Array-based visualizations (Sorting, Searching)
  if (state.arrayData) {
    const maxVal = Math.max(...state.arrayData) || 1;
    const depth = isCompact ? 12 : 20; // Thinner depth in compact mode

    return (
      <div className={containerClass}>
        <div 
          className={`relative flex items-end justify-center space-x-1.5 transition-transform duration-700 ease-in-out ${is3D ? 'preserve-3d' : ''}`}
          style={is3D ? { transform: 'rotateX(-20deg) rotateY(-15deg) scale(0.9) translateY(40px)' } : {}}
        >
          {/* Floating Annotation */}
          {state.label && (
             <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-full flex justify-center z-30" style={is3D ? { transform: 'translateZ(60px)' } : {}}>
                 {renderFloatingLabel(state.label)}
             </div>
          )}

          {/* Floor Grid */}
          {is3D && (
            <div className="absolute inset-[-50%] rounded-full pointer-events-none" 
                 style={{
                   transform: 'rotateX(90deg) translateZ(-20px) scale(1.5)',
                   background: 'radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%)',
                   border: '1px solid rgba(255,255,255,0.05)',
                   width: '200%',
                   height: '200%',
                   left: '-50%',
                   top: '-50%'
                 }} 
            >
                <div className="w-full h-full opacity-10" 
                     style={{ 
                         backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)',
                         backgroundSize: '40px 40px'
                     }}>
                </div>
            </div>
          )}

          {state.arrayData.map((val, idx) => {
            const isHighlight = state.highlightIndices?.includes(idx);
            const isComparing = state.comparingIndices?.includes(idx);
            const isSorted = state.sortedIndices?.includes(idx);
            const isPivot = state.pivotIndex === idx;

            let baseColor = 'bg-blue-500';
            let glow = '';
            
            if (isSorted) {
                baseColor = 'bg-emerald-500';
                glow = 'shadow-[0_0_10px_rgba(16,185,129,0.5)]';
            } else if (isPivot) {
                baseColor = 'bg-amber-400';
                glow = 'shadow-[0_0_20px_rgba(251,191,36,0.8)]';
            } else if (isComparing) {
                baseColor = 'bg-red-500';
                glow = 'shadow-[0_0_10px_rgba(239,68,68,0.5)]';
            } else if (isHighlight) {
                baseColor = 'bg-cyan-400';
                glow = 'shadow-[0_0_10px_rgba(34,211,238,0.5)]';
            }

            const barHeight = Math.max((val / maxVal) * (isCompact ? 150 : 220), 10);

            const barStyle: React.CSSProperties = {
                height: `${barHeight}px`,
                width: isCompact ? '20px' : '32px',
                transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                position: 'relative',
                transformStyle: 'preserve-3d',
            };

            return (
              <div key={idx} className="relative group preserve-3d flex flex-col items-center justify-end" style={{ transformStyle: 'preserve-3d' }}>
                <div 
                  className={`absolute -top-8 text-xs font-mono font-bold transition-all duration-300 ${isPivot ? 'text-amber-400 scale-125' : 'text-gray-400 group-hover:text-white'}`}
                  style={is3D ? { transform: `translateZ(${depth}px) translateY(${isPivot ? -5 : 0}px)` } : {}}
                >
                  {val}
                </div>

                <div className={`${baseColor} rounded-t-[2px] ${glow}`} style={barStyle}>
                    {is3D && (
                        <>
                         <div className={`absolute inset-0 ${baseColor} opacity-90`} />
                         <div className={`absolute top-0 right-0 bottom-0 ${baseColor}`}
                           style={{
                             width: `${depth}px`, transformOrigin: '100% 0', transform: 'rotateY(90deg)', filter: 'brightness(0.7)'
                           }}
                         />
                         <div className={`absolute top-0 left-0 right-0 ${baseColor}`}
                           style={{
                             height: `${depth}px`, transformOrigin: '0 0', transform: 'rotateX(-90deg)', filter: 'brightness(1.2)'
                           }}
                         />
                        </>
                    )}
                </div>
                
                <div className={`mt-4 text-[10px] font-mono transition-colors ${isPivot ? 'text-amber-400 font-bold' : 'text-gray-600'}`}
                  style={is3D ? { transform: 'rotateX(20deg)' } : {}}
                >
                  {idx}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex items-center justify-center text-muted bg-surface/50 rounded-xl border border-white/5 relative">
        <p>Visualization data unavailable.</p>
    </div>
  );
};

export default Visualizer;