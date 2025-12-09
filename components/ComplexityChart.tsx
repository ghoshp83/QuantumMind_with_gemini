import React from 'react';

interface ComplexityChartProps {
  complexity: string; // e.g., "O(n log n)"
}

const ComplexityChart: React.FC<ComplexityChartProps> = ({ complexity }) => {
  // SVG Dimensions
  const width = 300;
  const height = 150;
  const padding = 20;

  // Generate points for the chart lines
  const generatePoints = (fn: (n: number) => number) => {
    let points = "";
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
        // Normalize x: 0..steps -> padding..width-padding
        const x = padding + (i / steps) * (width - 2 * padding);
        
        // Input n goes from 0 to 10 effectively
        const n = (i / steps) * 10;
        
        // Calculate y value
        const val = fn(n <= 0.1 ? 0.1 : n); // Avoid log(0)
        
        // Normalize y
        // Let's assume max worst case (n^2 where n=10) is 100
        const maxY = 100; 
        const normalizedY = Math.min(val / maxY, 1);
        
        // Invert Y for SVG (0 is top)
        const y = (height - padding) - (normalizedY * (height - 2 * padding));
        
        points += `${x},${y} `;
    }
    return points;
  };

  // Determine complexity function based on string
  let fn = (n: number) => n; // Default linear
  const c = complexity.toLowerCase();
  
  if (c.includes("n^2") || c.includes("n²") || c.includes("quadratic")) {
      fn = (n) => n * n;
  } else if ((c.includes("log n") || c.includes("logn")) && c.includes("n")) {
      fn = (n) => n * Math.log2(n);
  } else if (c.includes("log n") || c.includes("logn")) {
      fn = (n) => Math.log2(n) * 5; // Scale up log for visibility
  } else if (c.includes("1") || c.includes("constant")) {
      fn = (n) => 10; // Constant line
  }

  const algoPoints = generatePoints(fn);
  const worstPoints = generatePoints((n) => n * n);

  return (
    <div className="w-full mt-4 bg-dark/30 rounded-lg p-3 border border-white/5">
      <div className="w-full aspect-[2/1] relative">
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
            {/* Axes */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#475569" strokeWidth="1" />
            <line x1={padding} y1={height - padding} x2={padding} y2={padding} stroke="#475569" strokeWidth="1" />
            
            {/* Worst Case Line (Dashed) */}
            <polyline points={worstPoints} fill="none" stroke="#475569" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
            
            {/* Algo Line */}
            <polyline points={algoPoints} fill="none" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            
            {/* Labels */}
            <text x={width - padding} y={height - 5} fill="#64748B" fontSize="10" textAnchor="end" fontFamily="monospace">Input Size (N)</text>
            <text x={10} y={padding - 5} fill="#64748B" fontSize="10" textAnchor="start" fontFamily="monospace">Time</text>
        </svg>
      </div>
       
       <div className="flex justify-between text-xs text-gray-500 mt-2 px-2 font-mono">
        <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-secondary"></div>
            <span>Current Algorithm</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-slate-500 border-t border-dashed"></div>
            <span>Worst Case (O(n²))</span>
        </div>
      </div>
    </div>
  );
};

export default ComplexityChart;