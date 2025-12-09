import { GoogleGenAI, Type } from "@google/genai";
import { AlgorithmAnalysis, AlgorithmType } from "../types";

let aiClient: GoogleGenAI | null = null;

// Helper to check existence without initializing
export const hasApiKey = (): boolean => {
  return typeof process !== 'undefined' && !!process.env && !!process.env.API_KEY;
};

const getAiClient = () => {
  if (!aiClient) {
    // Initialize the client using the environment variable directly as per guidelines.
    // We assume process.env.API_KEY is available and valid in the execution context.
    // Sanitize the key to remove accidental whitespace/quotes which can cause transport errors
    let key = process.env.API_KEY || "";
    key = key.trim().replace(/^["']|["']$/g, ''); // Remove surrounding quotes if present
    
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
};

export const analyzeCodeAndGenerateSteps = async (code: string, customInput?: number[]): Promise<AlgorithmAnalysis> => {
  const ai = getAiClient(); 
  const modelId = "gemini-2.5-flash"; 

  // If custom input is provided, enforce it in the prompt
  const inputConstraint = customInput 
    ? `
      ### CRITICAL INPUT CONSTRAINT
      **YOU MUST USE THIS EXACT ARRAY DATA FOR THE SIMULATION INITIALIZATION:**
      ${JSON.stringify(customInput)}
      **DO NOT GENERATE RANDOM DATA.** 
      **START THE SIMULATION WITH THIS EXACT ARRAY.**
      If the algorithm is a Search, pick a target that exists in this array.
      `
    : "If code is abstract, **SIMULATE A CONCRETE EXAMPLE**.";

  const prompt = `
    You are QuantumMind, an expert algorithm visualizer backend. 
    Analyze the provided code to generate a rich, educational 3D visualization JSON.

    ### 1. ALGORITHM IDENTIFICATION
    - Identify the algorithm name and type.
    - If it resembles a Neural Network, Graph, Tree, or **GRID/BOARD** problem (Sudoku, N-Queens, DP Table), classify as "Graph".

    ### 2. SCENARIO SELECTION & STEP GENERATION
    Generate a sequence of steps.
    ${inputConstraint}

    #### SCENARIO A: SORTING / SEARCHING (Array Based)
    - **Target**: Quicksort, Mergesort, Array transformations.
    - **Requirement**: Populate 'arrayData' (e.g., [10, 5, 8, 3]) for EVERY step.
    - **Visual Label**: Provide a short label for 'state.label' (e.g., "Pivot Selected", "Swapping").

    #### SCENARIO B: GRAPHS / TREES / GRIDS / BOARD GAMES / NEURAL NETS
    - **Target**: BFS, DFS, Dijkstra, N-Queens, Sudoku, Neural Networks.
    - **Requirement**: Populate 'graphData' with 'nodes' and 'links'.
    - **GRID LAYOUTS (N-Queens, Sudoku, DP)**:
      - Create nodes representing the grid cells.
      - **CRITICAL**: Use 'x' and 'y' to arrange nodes in a visual grid (0-100 scale).
      - Example N-Queens (4x4): Node (0,0) at x=20,y=20; Node (0,1) at x=40,y=20, etc.
    
    **NEURAL NETWORKS DEFAULTS**:
    - Simulate a 2-3-1 Network if inputs are unclear.
    - Layout: Input(x=20), Hidden(x=50), Output(x=80).

    ### 3. EXPLANATION GENERATION (CRITICAL)
    For each step, generate THREE levels of explanation:
    - **Beginner**: Simple language, avoid jargon. Use metaphors.
    - **Intermediate**: Standard CS explanation. Describe the current action clearly.
    - **Expert**: High-level technical detail, complexity implications, optimization notes.
    
    Also provide:
    - **Why**: Deep dive on *why* this step is necessary for correctness.
    - **Analogy**: A real-world comparison (e.g., "Like organizing a bookshelf...").
    - **Comparison**: How this differs from other algorithms (e.g., "Unlike Bubble Sort, we don't swap adjacent...").

    ### 4. OUTPUT FORMAT
    Return strict JSON matching the schema. 
    ENSURE 'steps' IS NOT EMPTY.
    ENSURE 'x' and 'y' are numbers between 0 and 100.

    Code to analyze:
    ${code}
  `;

  // Define the schema for structured output
  const schema = {
    type: Type.OBJECT,
    required: ["name", "type", "steps"],
    properties: {
      name: { type: Type.STRING, description: "Name of the algorithm" },
      type: { 
        type: Type.STRING, 
        enum: [AlgorithmType.Sorting, AlgorithmType.Search, AlgorithmType.Graph, AlgorithmType.Tree, AlgorithmType.Unknown] 
      },
      timeComplexity: {
        type: Type.OBJECT,
        properties: {
          best: { type: Type.STRING },
          average: { type: Type.STRING },
          worst: { type: Type.STRING }
        }
      },
      spaceComplexity: { type: Type.STRING },
      steps: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: ["id", "description", "state", "explanation", "whyContext", "analogy"],
          properties: {
            id: { type: Type.INTEGER },
            description: { type: Type.STRING },
            codeLine: { type: Type.INTEGER },
            complexityNote: { type: Type.STRING },
            
            // New Rich Explanation Structure
            explanation: {
                type: Type.OBJECT,
                required: ["beginner", "intermediate", "expert"],
                properties: {
                    beginner: { type: Type.STRING },
                    intermediate: { type: Type.STRING },
                    expert: { type: Type.STRING }
                }
            },
            whyContext: { type: Type.STRING, description: "Why this step is happening" },
            analogy: { type: Type.STRING, description: "Real world analogy" },
            comparison: { type: Type.STRING, description: "Comparison to other algos" },

            state: {
              type: Type.OBJECT,
              properties: {
                // Visual Annotation
                label: { type: Type.STRING, description: "Short text to display in 3D scene (e.g. 'Swapping')" },
                
                // Array Data (For Sorting/Searching)
                arrayData: { 
                    type: Type.ARRAY, 
                    items: { type: Type.NUMBER },
                    nullable: true 
                },
                
                // Graph/Tree Data (For Everything else)
                graphData: {
                  type: Type.OBJECT,
                  nullable: true,
                  properties: {
                    nodes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          id: { type: Type.STRING },
                          value: { type: Type.STRING },
                          x: { type: Type.NUMBER, description: "X pos 0-100" },
                          y: { type: Type.NUMBER, description: "Y pos 0-100" }
                        }
                      }
                    },
                    links: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          source: { type: Type.STRING },
                          target: { type: Type.STRING }
                        }
                      }
                    }
                  }
                },

                // Highlight states
                highlightIndices: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                comparingIndices: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                sortedIndices: { type: Type.ARRAY, items: { type: Type.NUMBER } },
                pivotIndex: { type: Type.NUMBER },
                
                activeNodeId: { type: Type.STRING },
                visitedNodeIds: { type: Type.ARRAY, items: { type: Type.STRING } },
                pathNodeIds: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          }
        }
      }
    }
  };

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        thinkingConfig: { thinkingBudget: 1024 } 
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from Gemini");
    
    let result = JSON.parse(jsonText) as any;
    
    // Validate that we actually got steps
    if (!result.steps || !Array.isArray(result.steps) || result.steps.length === 0) {
        throw new Error("Gemini failed to generate visualization steps. The code might be too complex or ambiguous.");
    }
    
    // Normalize and Sanitize result
    result = {
        name: result.name || "Unknown Algorithm",
        type: result.type || AlgorithmType.Unknown,
        timeComplexity: {
            best: result.timeComplexity?.best || "N/A",
            average: result.timeComplexity?.average || "N/A",
            worst: result.timeComplexity?.worst || "N/A",
        },
        spaceComplexity: result.spaceComplexity || "N/A",
        steps: result.steps,
        code // attach original code
    };

    return result;

  } catch (error) {
    console.error("Gemini API Error:", error);
    
    let errorMessage = error instanceof Error ? error.message : "Unknown error";
    
    // Handle Network Errors specifically
    if (errorMessage.includes("NetworkError") || errorMessage.includes("Failed to fetch")) {
        errorMessage = "Network Error: Unable to reach Gemini API. Please check your internet connection and ensure no Ad-Blockers or Privacy extensions (like uBlock Origin) are blocking requests to 'generativelanguage.googleapis.com'.";
    }

    throw new Error(errorMessage);
  }
};