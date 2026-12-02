// Practice, TypeScript: Graphs (Q261-Q280). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/graphs.solutions.ts.
import { fromJs } from './shared';
import { GRAPHS_JS } from '../javascript/graphs';

export const GRAPHS_TS = fromJs(GRAPHS_JS, {
  261: `function toAdjList(n: number, edges: number[][]): number[][] {
  // Nodes 0 to n-1, edges [a, b] go both ways. For each node, its neighbours in increasing order.
  return [];
}

function toAdjMatrix(n: number, edges: number[][]): number[][] {
  // An n x n grid: 1 where two nodes are joined by an edge, 0 elsewhere.
  return [];
}

console.log(toAdjList(3, [[0, 1], [1, 2]]));
console.log(toAdjMatrix(3, [[0, 1], [1, 2]]));
`,
  262: `function bfs(adj: number[][], start: number): number[] {
  // adj[i] arrays the neighbours of node i. The nodes in the order breadth-first search
  // visits them from start (neighbours in the order they are listed).
  return [];
}

console.log(bfs([[1, 2], [0, 3], [0, 3], [1, 2]], 0));
`,
  263: `function dfs(adj: number[][], start: number): number[] {
  // The nodes in the order depth-first search visits them from start: go to the first
  // unvisited neighbour (in the order listed) and everything reachable from it, before the next.
  return [];
}

console.log(dfs([[1, 2], [0, 3], [0, 3], [1, 2]], 0));
`,
  264: `function numIslands(grid: number[][]): number {
  // 1 is land, 0 is water. How many islands (land joined up, down, left or right)?
  return 0;
}

console.log(numIslands([[1, 1, 0], [0, 0, 0], [0, 1, 1]]));
`,
  265: `function maxAreaIsland(grid: number[][]): number {
  // 1 is land, 0 is water. The number of cells in the biggest island (0 if there is none).
  return 0;
}

console.log(maxAreaIsland([[1, 1, 0], [0, 1, 0], [0, 0, 1]]));
`,
  266: `class Node {
  val: number;
  neighbors: Node[];
  constructor(val: number = 0, neighbors: Node[] = []) {
    this.val = val;
    this.neighbors = neighbors;
  }
}

function cloneGraph(node: Node | null): Node | null {
  // A deep copy of the connected graph that node is part of. Return the copy of node.
  return null;
}

const a = new Node(1);
const b = new Node(2);
a.neighbors = [b];
b.neighbors = [a];
const copy = cloneGraph(a);
console.log(copy != null && copy !== a); // true when it makes new nodes
`,
  267: `function hasCycleUndirected(n: number, edges: number[][]): boolean {
  // Nodes 0 to n-1, edges go both ways (no edge appears twice). true if there is a cycle.
  return false;
}

console.log(hasCycleUndirected(3, [[0, 1], [1, 2], [2, 0]]));
`,
  268: `function hasCycleDirected(n: number, edges: number[][]): boolean {
  // Nodes 0 to n-1, an edge [a, b] goes from a to b only. true if following edges can loop back.
  return false;
}

console.log(hasCycleDirected(3, [[0, 1], [1, 2], [2, 0]]));
`,
  269: `function canFinish(num_courses: number, prerequisites: number[][]): boolean {
  // Courses 0 to num_courses-1; [a, b] means b must be taken before a. Can all be finished?
  return false;
}

console.log(canFinish(2, [[1, 0]]));
`,
  270: `function findOrder(num_courses: number, prerequisites: number[][]): number[] {
  // An order to take all courses ([a, b]: b before a), or [] if it is impossible.
  return [];
}

console.log(findOrder(4, [[1, 0], [2, 0], [3, 1], [3, 2]]));
`,
  271: `function orangesRotting(grid: number[][]): number {
  // 0 empty, 1 fresh orange, 2 rotten. Each minute, rotten oranges rot their fresh neighbours
  // (up, down, left, right). Minutes until none are fresh, or -1 if some never rot.
  return 0;
}

console.log(orangesRotting([[2, 1, 1], [1, 1, 0], [0, 1, 1]]));
`,
  272: `function shortestPathGrid(grid: number[][], start: number[], end: number[]): number {
  // 0 is open, 1 is a wall; start and end are [row, column]. The fewest moves (up, down, left,
  // right) from start to end, or -1 if end can't be reached.
  return 0;
}

console.log(shortestPathGrid([[0, 0, 0], [1, 1, 0], [0, 0, 0]], [0, 0], [2, 0]));
`,
  273: `function countComponents(n: number, edges: number[][]): number {
  // Nodes 0 to n-1, edges go both ways. How many separate groups of connected nodes?
  return 0;
}

console.log(countComponents(5, [[0, 1], [1, 2], [3, 4]]));
`,
  274: `function isBipartite(graph: number[][]): boolean {
  // graph[i] arrays the neighbours of node i (edges go both ways). true if every node can get
  // one of two colours so that no edge joins two nodes of the same colour.
  return false;
}

console.log(isBipartite([[1, 3], [0, 2], [1, 3], [0, 2]]));
`,
  275: `function flowBothEdges(heights: number[][]): number[][] {
  // Water flows from a cell to a neighbour (up, down, left, right) with the same or lower height.
  // Every [row, column] from which water can reach the top or left edge AND the bottom or right edge.
  return [];
}

console.log(flowBothEdges([[1, 2], [4, 3]]));
`,
  276: `function captureRegions(board: string[][]): void {
  // board is a array of rows of "X" and "O". Change board itself: every region of "O"s
  // (joined up, down, left, right) that does not touch the border becomes "X".
}

const board = [[..."XXXX"], [..."XOOX"], [..."XXOX"], [..."XOXX"]];
captureRegions(board);
console.log(board);
`,
  277: `function dijkstra(n: number, edges: number[][], src: number): number[] {
  // Nodes 0 to n-1, edges [a, b, w] go from a to b with length w (w >= 0).
  // The shortest distance from src to every node (-1 if it can't be reached).
  return [];
}

console.log(dijkstra(3, [[0, 1, 5], [1, 2, 5], [0, 2, 15]], 0));
`,
  278: `function networkDelay(times: number[][], n: number, k: number): number {
  // Nodes 1 to n; [u, v, w] means a signal takes w minutes from u to v. A signal starts at k.
  // How long until every node has it, or -1 if some node never does?
  return 0;
}

console.log(networkDelay([[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2));
`,
  279: `function ladderLength(begin: string, end: string, words: string[]): number {
  // Change one letter at a time; every word after begin must be in words.
  // How many words are in the shortest chain from begin to end (0 if there is none)?
  return 0;
}

console.log(ladderLength("hit", "cog", ["hot", "dot", "dog", "lot", "log", "cog"]));
`,
  280: `function mstWeight(n: number, edges: number[][]): number {
  // Nodes 0 to n-1 (connected), edges [a, b, w] both ways. The total weight of a minimum
  // spanning tree: edges joining every node, with the smallest total weight.
  return 0;
}

console.log(mstWeight(4, [[0, 1, 10], [0, 2, 6], [0, 3, 5], [1, 3, 15], [2, 3, 4]]));
`,
});
