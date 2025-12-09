export enum AlgorithmType {
  Sorting = 'Sorting',
  Search = 'Search',
  Graph = 'Graph',
  Tree = 'Tree',
  Unknown = 'Unknown'
}

export interface VisualizationState {
  arrayData?: number[]; // For sorting/searching
  treeData?: any; // For tree/graph algorithms (D3 structure)
  graphData?: { nodes: any[], links: any[] }; // For generic graphs
  highlightIndices: number[]; // Indices to highlight (red/yellow)
  sortedIndices: number[]; // Indices that are "done" (green)
  comparingIndices: number[]; // Specific comparison pairs
  pivotIndex?: number; // For QuickSort
  activeNodeId?: string | number; // For Graph/Tree
  visitedNodeIds?: (string | number)[]; // For Graph/Tree
  pathNodeIds?: (string | number)[]; // For pathfinding
  label?: string; // Dynamic visual annotation text (e.g. "Swapping 5 & 2")
}

export interface ExplanationLevel {
  beginner: string;
  intermediate: string;
  expert: string;
}

export interface Step {
  id: number;
  description: string;
  codeLine?: number; // Line number to highlight in code
  state: VisualizationState;
  explanation: ExplanationLevel; // Structured explanation
  whyContext: string; // "Why this step?" deep dive
  analogy: string; // Real-world analogy
  comparison?: string; // Comparison to other algorithms
  complexityNote?: string; // "O(log n) operation here"
}

export interface AlgorithmAnalysis {
  name: string;
  type: AlgorithmType;
  timeComplexity: {
    best: string;
    average: string;
    worst: string;
  };
  spaceComplexity: string;
  steps: Step[];
  code: string;
}

export interface GeminiResponse {
  analysis: AlgorithmAnalysis;
}