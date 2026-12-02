// TypeScript reference solutions for Practice: Graphs. Never shipped to students. They must pass
// TypeScript's strict check and every test (tests/practice-ts.spec.ts).
export const SOLUTIONS: Record<number, string> = {
  261: `function toAdjList(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj.map((list) => list.sort((x, y) => x - y));
}

function toAdjMatrix(n: number, edges: number[][]): number[][] {
  const m: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [a, b] of edges) {
    m[a][b] = 1;
    m[b][a] = 1;
  }
  return m;
}
`,
  262: `function bfs(adj: number[][], start: number): number[] {
  const seen = new Set([start]);
  const order: number[] = [];
  const queue = [start];
  while (queue.length) {
    const node = queue.shift()!;
    order.push(node);
    for (const nb of adj[node]) {
      if (!seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return order;
}
`,
  263: `function dfs(adj: number[][], start: number): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const visit = (node: number): void => {
    seen.add(node);
    order.push(node);
    for (const nb of adj[node]) if (!seen.has(nb)) visit(nb);
  };
  visit(start);
  return order;
}
`,
  264: `function islandSizes(grid: number[][]): number[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set<number>();
  const sizes: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen.has(r * cols + c)) continue;
      let size = 0;
      const stack: [number, number][] = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [a, b] = stack.pop()!;
        size++;
        for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
          if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 1 && !seen.has(x * cols + y)) {
            seen.add(x * cols + y);
            stack.push([x, y]);
          }
        }
      }
      sizes.push(size);
    }
  }
  return sizes;
}

function numIslands(grid: number[][]): number {
  return islandSizes(grid).length;
}
`,
  265: `function islandSizes(grid: number[][]): number[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set<number>();
  const sizes: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen.has(r * cols + c)) continue;
      let size = 0;
      const stack: [number, number][] = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [a, b] = stack.pop()!;
        size++;
        for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
          if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 1 && !seen.has(x * cols + y)) {
            seen.add(x * cols + y);
            stack.push([x, y]);
          }
        }
      }
      sizes.push(size);
    }
  }
  return sizes;
}

function maxAreaIsland(grid: number[][]): number {
  return Math.max(0, ...islandSizes(grid));
}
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
  if (!node) return null;
  const copies = new Map<Node, Node>();
  const copy = (n: Node): Node => {
    const known = copies.get(n);
    if (known) return known;
    const c = new Node(n.val);
    copies.set(n, c);
    c.neighbors = n.neighbors.map(copy);
    return c;
  };
  return copy(node);
}
`,
  267: `function makeFind(n: number): { parent: number[]; find: (x: number) => number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function hasCycleUndirected(n: number, edges: number[][]): boolean {
  const { parent, find } = makeFind(n);
  for (const [a, b] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return true;
    parent[ra] = rb;
  }
  return false;
}
`,
  268: `function hasCycleDirected(n: number, edges: number[][]): boolean {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) adj[a].push(b);
  const state: number[] = new Array(n).fill(0); // 0 not visited, 1 on the path, 2 finished
  const visit = (u: number): boolean => {
    state[u] = 1;
    for (const v of adj[u]) {
      if (state[v] === 1) return true;
      if (state[v] === 0 && visit(v)) return true;
    }
    state[u] = 2;
    return false;
  };
  for (let u = 0; u < n; u++) if (state[u] === 0 && visit(u)) return true;
  return false;
}
`,
  269: `function courseOrder(numCourses: number, prerequisites: number[][]): number[] {
  const waits: number[] = new Array(numCourses).fill(0);
  const neededBy: number[][] = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) {
    waits[a]++;
    neededBy[b].push(a);
  }
  const queue: number[] = [];
  for (let c = 0; c < numCourses; c++) if (waits[c] === 0) queue.push(c);
  const order: number[] = [];
  while (queue.length) {
    const c = queue.shift()!;
    order.push(c);
    for (const d of neededBy[c]) if (--waits[d] === 0) queue.push(d);
  }
  return order;
}

function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  return courseOrder(numCourses, prerequisites).length === numCourses;
}
`,
  270: `function courseOrder(numCourses: number, prerequisites: number[][]): number[] {
  const waits: number[] = new Array(numCourses).fill(0);
  const neededBy: number[][] = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) {
    waits[a]++;
    neededBy[b].push(a);
  }
  const queue: number[] = [];
  for (let c = 0; c < numCourses; c++) if (waits[c] === 0) queue.push(c);
  const order: number[] = [];
  while (queue.length) {
    const c = queue.shift()!;
    order.push(c);
    for (const d of neededBy[c]) if (--waits[d] === 0) queue.push(d);
  }
  return order;
}

function findOrder(numCourses: number, prerequisites: number[][]): number[] {
  const order = courseOrder(numCourses, prerequisites);
  return order.length === numCourses ? order : [];
}
`,
  271: `function orangesRotting(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  let rotten = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) rotten.push([r, c]);
      if (grid[r][c] === 1) fresh++;
    }
  }
  let minutes = 0;
  while (rotten.length && fresh) {
    const next = [];
    for (const [a, b] of rotten) {
      for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 1) {
          grid[x][y] = 2;
          fresh--;
          next.push([x, y]);
        }
      }
    }
    rotten = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}
`,
  272: `function shortestPathGrid(grid: number[][], start: number[], end: number[]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  if (grid[start[0]][start[1]] === 1) return -1;
  const seen = new Set([start[0] * cols + start[1]]);
  const queue: [number, number, number][] = [[start[0], start[1], 0]];
  while (queue.length) {
    const [a, b, d] = queue.shift()!;
    if (a === end[0] && b === end[1]) return d;
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 0 && !seen.has(x * cols + y)) {
        seen.add(x * cols + y);
        queue.push([x, y, d + 1]);
      }
    }
  }
  return -1;
}
`,
  273: `function makeFind(n: number): { parent: number[]; find: (x: number) => number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function countComponents(n: number, edges: number[][]): number {
  const { parent, find } = makeFind(n);
  let groups = n;
  for (const [a, b] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      groups--;
    }
  }
  return groups;
}
`,
  274: `function isBipartite(graph: number[][]): boolean {
  const colour = new Map<number, number>();
  for (let s = 0; s < graph.length; s++) {
    if (colour.has(s)) continue;
    colour.set(s, 0);
    const stack = [s];
    while (stack.length) {
      const u = stack.pop()!;
      for (const v of graph[u]) {
        if (!colour.has(v)) {
          colour.set(v, 1 - colour.get(u)!);
          stack.push(v);
        } else if (colour.get(v) === colour.get(u)) return false;
      }
    }
  }
  return true;
}
`,
  275: `function flowBothEdges(heights: number[][]): number[][] {
  const rows = heights.length;
  const cols = heights[0].length;
  const reach = (starts: [number, number][]): Set<number> => {
    const seen = new Set(starts.map(([r, c]) => r * cols + c));
    const stack = [...starts];
    while (stack.length) {
      const [a, b] = stack.pop()!;
      for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (x >= 0 && x < rows && y >= 0 && y < cols && !seen.has(x * cols + y) && heights[x][y] >= heights[a][b]) {
          seen.add(x * cols + y);
          stack.push([x, y]);
        }
      }
    }
    return seen;
  };
  const tl: [number, number][] = [];
  const br: [number, number][] = [];
  for (let c = 0; c < cols; c++) {
    tl.push([0, c]);
    br.push([rows - 1, c]);
  }
  for (let r = 0; r < rows; r++) {
    tl.push([r, 0]);
    br.push([r, cols - 1]);
  }
  const a = reach(tl);
  const b = reach(br);
  const out: number[][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (a.has(r * cols + c) && b.has(r * cols + c)) out.push([r, c]);
  return out;
}
`,
  276: `function captureRegions(board: string[][]): void {
  const rows = board.length;
  const cols = board[0].length;
  const stack: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && board[r][c] === "O") {
        board[r][c] = "S";
        stack.push([r, c]);
      }
    }
  }
  while (stack.length) {
    const [a, b] = stack.pop()!;
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x >= 0 && x < rows && y >= 0 && y < cols && board[x][y] === "O") {
        board[x][y] = "S";
        stack.push([x, y]);
      }
    }
  }
  for (const row of board) for (let c = 0; c < cols; c++) row[c] = row[c] === "S" ? "O" : "X";
}
`,
  277: `function shortest(n: number, adj: [number, number][][], src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  const done: boolean[] = new Array(n).fill(false);
  dist[src] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!done[v] && dist[v] < Infinity && (u === -1 || dist[v] < dist[u])) u = v;
    if (u === -1) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}

function dijkstra(n: number, edges: number[][], src: number): number[] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, w] of edges) adj[a].push([b, w]);
  return shortest(n, adj, src).map((d) => (d === Infinity ? -1 : d));
}
`,
  278: `function shortest(n: number, adj: [number, number][][], src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  const done: boolean[] = new Array(n).fill(false);
  dist[src] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!done[v] && dist[v] < Infinity && (u === -1 || dist[v] < dist[u])) u = v;
    if (u === -1) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}

function networkDelay(times: number[][], n: number, k: number): number {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [u, v, w] of times) adj[u - 1].push([v - 1, w]);
  const dist = shortest(n, adj, k - 1);
  const worst = Math.max(...dist);
  return worst === Infinity ? -1 : worst;
}
`,
  279: `function ladderLength(begin: string, end: string, words: string[]): number {
  const dict = new Set(words);
  if (!dict.has(end)) return 0;
  const seen = new Set([begin]);
  const queue: [string, number][] = [[begin, 1]];
  while (queue.length) {
    const [word, length] = queue.shift()!;
    if (word === end) return length;
    for (let i = 0; i < word.length; i++) {
      for (const ch of "abcdefghijklmnopqrstuvwxyz") {
        const next = word.slice(0, i) + ch + word.slice(i + 1);
        if (dict.has(next) && !seen.has(next)) {
          seen.add(next);
          queue.push([next, length + 1]);
        }
      }
    }
  }
  return 0;
}
`,
  280: `function makeFind(n: number): { parent: number[]; find: (x: number) => number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function mstWeight(n: number, edges: number[][]): number {
  const { parent, find } = makeFind(n);
  let total = 0;
  for (const [a, b, w] of edges.slice().sort((x, y) => x[2] - y[2])) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      total += w;
    }
  }
  return total;
}
`,
};
