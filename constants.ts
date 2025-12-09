export const SAMPLE_ALGORITHMS = {
  // --- Sorting ---
  quicksort: `function quickSort(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    let pivotIndex = partition(arr, low, high);
    quickSort(arr, low, pivotIndex - 1);
    quickSort(arr, pivotIndex + 1, high);
  }
  return arr;
}

function partition(arr, low, high) {
  let pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] < pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`,
  mergesort: `function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  
  return merge(left, right);
}

function merge(left, right) {
  let result = [];
  let i = 0, j = 0;
  
  while (i < left.length && j < right.length) {
    if (left[i] < right[j]) {
      result.push(left[i]);
      i++;
    } else {
      result.push(right[j]);
      j++;
    }
  }
  
  return result.concat(left.slice(i)).concat(right.slice(j));
}`,
  bubbleSort: `function bubbleSort(arr) {
  let len = arr.length;
  for (let i = 0; i < len; i++) {
    for (let j = 0; j < len - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        let temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  return arr;
}`,
  radixSort: `function radixSort(arr) {
  const maxNum = Math.max(...arr);
  let digit = 1;
  while (digit <= maxNum) {
    let buckets = Array.from({ length: 10 }, () => []);
    for (let num of arr) {
      const bucketIndex = Math.floor((num / digit) % 10);
      buckets[bucketIndex].push(num);
    }
    arr = [].concat(...buckets);
    digit *= 10;
  }
  return arr;
}`,
  countingSort: `function countingSort(arr) {
  if (arr.length === 0) return arr;
  const max = Math.max(...arr);
  const min = Math.min(...arr);
  const range = max - min + 1;
  
  const count = new Array(range).fill(0);
  const output = new Array(arr.length).fill(0);
  
  for (let i = 0; i < arr.length; i++) {
    count[arr[i] - min]++;
  }
  
  for (let i = 1; i < count.length; i++) {
    count[i] += count[i - 1];
  }
  
  for (let i = arr.length - 1; i >= 0; i--) {
    output[count[arr[i] - min] - 1] = arr[i];
    count[arr[i] - min]--;
  }
  
  return output;
}`,

  // --- Search ---
  binarySearch: `function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    
    if (arr[mid] === target) return mid;
    
    if (arr[mid] < target) {
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }
  
  return -1;
}`,

  // --- Dynamic Programming ---
  fibonacci: `// Memoized Fibonacci
function fibonacci(n, memo = {}) {
  if (n in memo) return memo[n];
  if (n <= 1) return n;
  
  memo[n] = fibonacci(n - 1, memo) + fibonacci(n - 2, memo);
  return memo[n];
}
// To visualize: call fibonacci(6)`,

  knapsack: `// 0/1 Knapsack Problem
function knapsack(capacity, weights, values) {
  const n = weights.length;
  // Initialize DP table
  const dp = Array(n + 1).fill().map(() => Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      if (weights[i - 1] <= w) {
        dp[i][w] = Math.max(
          values[i - 1] + dp[i - 1][w - weights[i - 1]], 
          dp[i - 1][w]
        );
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }
  return dp[n][capacity];
}
// Example call: knapsack(7, [1, 3, 4, 5], [1, 4, 5, 7])`,

  longestCommonSubsequence: `function longestCommonSubsequence(text1, text2) {
  const m = text1.length;
  const n = text2.length;
  const dp = Array(m + 1).fill().map(() => Array(n + 1).fill(0));
  
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (text1[i - 1] === text2[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}
// Example call: longestCommonSubsequence("abcde", "ace")`,

  // --- String Algorithms ---
  kmpSearch: `function kmpSearch(text, pattern) {
  const n = text.length;
  const m = pattern.length;
  const lps = computeLPS(pattern);
  
  let i = 0; // text index
  let j = 0; // pattern index
  
  while (i < n) {
    if (pattern[j] === text[i]) {
      i++; j++;
    }
    if (j === m) {
      console.log("Found at " + (i - j));
      j = lps[j - 1];
    } else if (i < n && pattern[j] !== text[i]) {
      if (j !== 0) j = lps[j - 1];
      else i++;
    }
  }
}

function computeLPS(pattern) {
  const m = pattern.length;
  const lps = Array(m).fill(0);
  let len = 0;
  let i = 1;
  while (i < m) {
    if (pattern[i] === pattern[len]) {
      len++; lps[i] = len; i++;
    } else {
      if (len !== 0) len = lps[len - 1];
      else { lps[i] = 0; i++; }
    }
  }
  return lps;
}`,

  // --- Graph Algorithms ---
  kruskalMST: `function kruskalMST(nodes, edges) {
  // Sort edges by weight
  edges.sort((a, b) => a.weight - b.weight);
  
  const parent = {};
  nodes.forEach(n => parent[n] = n);
  
  function find(i) {
    if (parent[i] === i) return i;
    return find(parent[i]);
  }
  
  function union(i, j) {
    const rootI = find(i);
    const rootJ = find(j);
    if (rootI !== rootJ) parent[rootI] = rootJ;
  }
  
  const mst = [];
  for (let edge of edges) {
    const rootU = find(edge.u);
    const rootV = find(edge.v);
    if (rootU !== rootV) {
      mst.push(edge);
      union(rootU, rootV);
    }
  }
  return mst;
}`,

  primMST: `function primMST(graph) {
  const parent = {};
  const key = {};
  const mstSet = {};
  const V = Object.keys(graph).length;
  
  for (let v in graph) {
    key[v] = Infinity;
    mstSet[v] = false;
  }
  
  // Start with first node
  const startNode = Object.keys(graph)[0];
  key[startNode] = 0;
  parent[startNode] = -1;
  
  for (let count = 0; count < V - 1; count++) {
    // Pick min key vertex not in mstSet
    let u = minKey(key, mstSet);
    mstSet[u] = true;
    
    // Update adjacent
    for (let v in graph[u]) {
      let weight = graph[u][v];
      if (mstSet[v] === false && weight < key[v]) {
        parent[v] = u;
        key[v] = weight;
      }
    }
  }
  return parent;
}

function minKey(key, mstSet) {
  let min = Infinity, minIndex;
  for (let v in key) {
    if (mstSet[v] === false && key[v] < min) {
      min = key[v];
      minIndex = v;
    }
  }
  return minIndex;
}`,

  floydWarshall: `function floydWarshall(graph, V) {
  const dist = Array.from({ length: V }, () => Array(V).fill(Infinity));
  
  // Initialize distances
  for (let i = 0; i < V; i++) {
    dist[i][i] = 0;
    for (let neighbor in graph[i]) {
      dist[i][neighbor] = graph[i][neighbor];
    }
  }
  
  for (let k = 0; k < V; k++) {
    for (let i = 0; i < V; i++) {
      for (let j = 0; j < V; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) {
          dist[i][j] = dist[i][k] + dist[k][j];
        }
      }
    }
  }
  return dist;
}`,

  // --- Backtracking ---
  nQueens: `function solveNQueens(n) {
  const board = Array(n).fill().map(() => Array(n).fill('.'));
  const solutions = [];
  
  function backtrack(row) {
    if (row === n) {
      solutions.push(board.map(r => r.join('')));
      return;
    }
    
    for (let col = 0; col < n; col++) {
      if (isValid(board, row, col)) {
        board[row][col] = 'Q';
        backtrack(row + 1);
        board[row][col] = '.'; // backtrack
      }
    }
  }
  
  function isValid(board, row, col) {
    for (let i = 0; i < row; i++) {
      if (board[i][col] === 'Q') return false;
      const diff = row - i;
      if (col - diff >= 0 && board[i][col - diff] === 'Q') return false;
      if (col + diff < n && board[i][col + diff] === 'Q') return false;
    }
    return true;
  }
  
  backtrack(0);
  return solutions;
}`,

  sudokuSolver: `function solveSudoku(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function isValid(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num) return false;
    if (board[i][col] === num) return false;
    if (board[3 * Math.floor(row / 3) + Math.floor(i / 3)]
             [3 * Math.floor(col / 3) + i % 3] === num) return false;
  }
  return true;
}`
};

export const ALGORITHM_DIFFICULTY: Record<string, 'Easy' | 'Medium' | 'Hard'> = {
  quicksort: 'Medium',
  mergesort: 'Medium',
  bubbleSort: 'Easy',
  radixSort: 'Hard',
  countingSort: 'Medium',
  binarySearch: 'Easy',
  fibonacci: 'Easy',
  knapsack: 'Hard',
  longestCommonSubsequence: 'Hard',
  kmpSearch: 'Hard',
  kruskalMST: 'Hard',
  primMST: 'Hard',
  floydWarshall: 'Hard',
  nQueens: 'Medium',
  sudokuSolver: 'Hard'
};