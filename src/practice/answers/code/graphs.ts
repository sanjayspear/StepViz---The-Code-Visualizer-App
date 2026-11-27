// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in graphs, per language. The explanations are hand-written in ../graphs.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  261: {
    code: {
      python: `def to_adj_list(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    return [sorted(x) for x in adj]


def to_adj_matrix(n, edges):
    m = [[0] * n for _ in range(n)]
    for a, b in edges:
        m[a][b] = 1
        m[b][a] = 1
    return m`,
      javascript: `function toAdjList(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj.map((list) => list.sort((x, y) => x - y));
}

function toAdjMatrix(n, edges) {
  const m = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [a, b] of edges) {
    m[a][b] = 1;
    m[b][a] = 1;
  }
  return m;
}`,
      java: `static List<List<Integer>> toAdjList(int n, int[][] edges) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) {
        adj.get(e[0]).add(e[1]);
        adj.get(e[1]).add(e[0]);
    }
    for (List<Integer> list : adj) Collections.sort(list);
    return adj;
}

static int[][] toAdjMatrix(int n, int[][] edges) {
    int[][] m = new int[n][n];
    for (int[] e : edges) {
        m[e[0]][e[1]] = 1;
        m[e[1]][e[0]] = 1;
    }
    return m;
}`,
      cpp: `vector<vector<int>> toAdjList(int n, vector<vector<int>> edges) {
    vector<vector<int>> adj(n);
    for (int i = 0; i < edges.size(); i++) {
        adj[edges[i][0]].push_back(edges[i][1]);
        adj[edges[i][1]].push_back(edges[i][0]);
    }
    for (int i = 0; i < n; i++) sort(adj[i].begin(), adj[i].end());
    return adj;
}

vector<vector<int>> toAdjMatrix(int n, vector<vector<int>> edges) {
    vector<vector<int>> m(n, vector<int>(n, 0));
    for (int i = 0; i < edges.size(); i++) {
        m[edges[i][0]][edges[i][1]] = 1;
        m[edges[i][1]][edges[i][0]] = 1;
    }
    return m;
}`,
    },
    includes: {
      cpp: ["#include <queue>", "#include <set>", "#include <climits>"],
    },
  },
  262: {
    code: {
      python: `def bfs(adj, start):
    seen = {start}
    order = []
    q = deque([start])
    while q:
        node = q.popleft()
        order.append(node)
        for nb in adj[node]:
            if nb not in seen:
                seen.add(nb)
                q.append(nb)
    return order`,
      javascript: `function bfs(adj, start) {
  const seen = new Set([start]);
  const order = [];
  const queue = [start];
  while (queue.length) {
    const node = queue.shift();
    order.push(node);
    for (const nb of adj[node]) {
      if (!seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return order;
}`,
      java: `static List<Integer> bfs(int[][] adj, int start) {
    boolean[] seen = new boolean[adj.length];
    List<Integer> order = new ArrayList<>();
    Queue<Integer> q = new LinkedList<>();
    q.offer(start);
    seen[start] = true;
    while (!q.isEmpty()) {
        int node = q.poll();
        order.add(node);
        for (int nb : adj[node]) {
            if (!seen[nb]) {
                seen[nb] = true;
                q.offer(nb);
            }
        }
    }
    return order;
}`,
      cpp: `vector<int> bfs(vector<vector<int>>& adj, int start) {
    vector<bool> seen(adj.size(), false);
    vector<int> out;
    queue<int> q;
    q.push(start);
    seen[start] = true;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        out.push_back(u);
        for (int v : adj[u]) {
            if (!seen[v]) {
                seen[v] = true;
                q.push(v);
            }
        }
    }
    return out;
}`,
    },
    includes: {
      python: ["from collections import deque"],
    },
  },
  263: {
    code: {
      python: `def dfs(adj, start):
    seen = set()
    order = []
    def visit(node):
        seen.add(node)
        order.append(node)
        for nb in adj[node]:
            if nb not in seen:
                visit(nb)
    visit(start)
    return order`,
      javascript: `function dfs(adj, start) {
  const seen = new Set();
  const order = [];
  const visit = (node) => {
    seen.add(node);
    order.push(node);
    for (const nb of adj[node]) if (!seen.has(nb)) visit(nb);
  };
  visit(start);
  return order;
}`,
      java: `static void visit(int[][] adj, int node, boolean[] seen, List<Integer> order) {
    seen[node] = true;
    order.add(node);
    for (int nb : adj[node]) {
        if (!seen[nb]) visit(adj, nb, seen, order);
    }
}

static List<Integer> dfs(int[][] adj, int start) {
    List<Integer> order = new ArrayList<>();
    visit(adj, start, new boolean[adj.length], order);
    return order;
}`,
      cpp: `void visit(vector<vector<int>>& adj, int u, vector<bool>& seen, vector<int>& out) {
    seen[u] = true;
    out.push_back(u);
    for (int v : adj[u]) {
        if (!seen[v]) visit(adj, v, seen, out);
    }
}

vector<int> dfs(vector<vector<int>>& adj, int start) {
    vector<bool> seen(adj.size(), false);
    vector<int> out;
    visit(adj, start, seen, out);
    return out;
}`,
    },
  },
  264: {
    code: {
      python: `def num_islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1 and (r, c) not in seen:
                count += 1
                stack = [(r, c)]
                seen.add((r, c))
                while stack:
                    a, b = stack.pop()
                    for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= x < rows and 0 <= y < cols and grid[x][y] == 1 and (x, y) not in seen:
                            seen.add((x, y))
                            stack.append((x, y))
    return count`,
      javascript: `function islandSizes(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set();
  const sizes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen.has(r * cols + c)) continue;
      let size = 0;
      const stack = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [a, b] = stack.pop();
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

function numIslands(grid) {
  return islandSizes(grid).length;
}`,
      java: `static int fill(int[][] grid, boolean[][] seen, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != 1 || seen[r][c]) return 0;
    seen[r][c] = true;
    return 1 + fill(grid, seen, r + 1, c) + fill(grid, seen, r - 1, c) + fill(grid, seen, r, c + 1) + fill(grid, seen, r, c - 1);
}

static int numIslands(int[][] grid) {
    boolean[][] seen = new boolean[grid.length][grid[0].length];
    int count = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) {
            if (fill(grid, seen, r, c) > 0) count++;
        }
    }
    return count;
}`,
      cpp: `int sink(vector<vector<int>>& grid, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.size() || c >= grid[0].size() || grid[r][c] != 1) return 0;
    grid[r][c] = 0;
    return 1 + sink(grid, r + 1, c) + sink(grid, r - 1, c) + sink(grid, r, c + 1) + sink(grid, r, c - 1);
}

int numIslands(vector<vector<int>> grid) {
    int count = 0;
    for (int r = 0; r < grid.size(); r++) {
        for (int c = 0; c < grid[0].size(); c++) {
            if (grid[r][c] == 1) {
                sink(grid, r, c);
                count++;
            }
        }
    }
    return count;
}`,
    },
  },
  265: {
    code: {
      python: `def max_area_island(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()
    best = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1 and (r, c) not in seen:
                size = 0
                stack = [(r, c)]
                seen.add((r, c))
                while stack:
                    a, b = stack.pop()
                    size += 1
                    for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= x < rows and 0 <= y < cols and grid[x][y] == 1 and (x, y) not in seen:
                            seen.add((x, y))
                            stack.append((x, y))
                best = max(best, size)
    return best`,
      javascript: `function islandSizes(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set();
  const sizes = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen.has(r * cols + c)) continue;
      let size = 0;
      const stack = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [a, b] = stack.pop();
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

function maxAreaIsland(grid) {
  return Math.max(0, ...islandSizes(grid));
}`,
      java: `static int fill(int[][] grid, boolean[][] seen, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != 1 || seen[r][c]) return 0;
    seen[r][c] = true;
    return 1 + fill(grid, seen, r + 1, c) + fill(grid, seen, r - 1, c) + fill(grid, seen, r, c + 1) + fill(grid, seen, r, c - 1);
}

static int maxAreaIsland(int[][] grid) {
    boolean[][] seen = new boolean[grid.length][grid[0].length];
    int best = 0;
    for (int r = 0; r < grid.length; r++) {
        for (int c = 0; c < grid[0].length; c++) best = Math.max(best, fill(grid, seen, r, c));
    }
    return best;
}`,
      cpp: `int sink(vector<vector<int>>& grid, int r, int c) {
    if (r < 0 || c < 0 || r >= grid.size() || c >= grid[0].size() || grid[r][c] != 1) return 0;
    grid[r][c] = 0;
    return 1 + sink(grid, r + 1, c) + sink(grid, r - 1, c) + sink(grid, r, c + 1) + sink(grid, r, c - 1);
}

int maxAreaIsland(vector<vector<int>> grid) {
    int best = 0;
    for (int r = 0; r < grid.size(); r++) {
        for (int c = 0; c < grid[0].size(); c++) best = max(best, sink(grid, r, c));
    }
    return best;
}`,
    },
  },
  266: {
    code: {
      python: `def clone_graph(node):
    if node is None:
        return None
    copies = {}
    def copy(n):
        if n in copies:
            return copies[n]
        c = Node(n.val)
        copies[n] = c
        c.neighbors = [copy(m) for m in n.neighbors]
        return c
    return copy(node)`,
      javascript: `function cloneGraph(node) {
  if (!node) return null;
  const copies = new Map();
  const copy = (n) => {
    if (copies.has(n)) return copies.get(n);
    const c = new Node(n.val);
    copies.set(n, c);
    c.neighbors = n.neighbors.map(copy);
    return c;
  };
  return copy(node);
}`,
      java: `static Node copy(Node n, Map<Integer, Node> copies) {
    if (copies.containsKey(n.val)) return copies.get(n.val);
    Node c = new Node(n.val);
    copies.put(n.val, c);
    for (Node nb : n.neighbors) c.neighbors.add(copy(nb, copies));
    return c;
}

static Node cloneGraph(Node node) {
    if (node == null) return null;
    return copy(node, new HashMap<>());
}`,
      cpp: `Node* copyOf(Node* n, vector<Node*>& copies) {
    if (copies[n->val] != nullptr) return copies[n->val];
    Node* c = new Node(n->val);
    copies[n->val] = c;
    for (Node* m : n->neighbors) c->neighbors.push_back(copyOf(m, copies));
    return c;
}

Node* cloneGraph(Node* node) {
    if (node == nullptr) return nullptr;
    vector<Node*> copies(101, nullptr);
    return copyOf(node, copies);
}`,
    },
    includes: {
      cpp: ["#include <string>", "#include <algorithm>", "#include <queue>", "#include <set>", "#include <climits>"],
    },
  },
  267: {
    code: {
      python: `def has_cycle_undirected(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return True
        parent[ra] = rb
    return False`,
      javascript: `function makeFind(n) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function hasCycleUndirected(n, edges) {
  const { parent, find } = makeFind(n);
  for (const [a, b] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return true;
    parent[ra] = rb;
  }
  return false;
}`,
      java: `static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

static boolean hasCycleUndirected(int n, int[][] edges) {
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int[] e : edges) {
        int a = find(parent, e[0]);
        int b = find(parent, e[1]);
        if (a == b) return true;
        parent[a] = b;
    }
    return false;
}`,
      cpp: `int findRoot(vector<int>& parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

bool hasCycleUndirected(int n, vector<vector<int>>& edges) {
    vector<int> parent(n, 0);
    for (int i = 0; i < n; i++) parent[i] = i;
    for (int i = 0; i < edges.size(); i++) {
        int a = findRoot(parent, edges[i][0]);
        int b = findRoot(parent, edges[i][1]);
        if (a == b) return true;
        parent[a] = b;
    }
    return false;
}`,
    },
  },
  268: {
    code: {
      python: `def has_cycle_directed(n, edges):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
    state = [0] * n  # 0 not visited, 1 on the path, 2 finished
    def visit(u):
        state[u] = 1
        for v in adj[u]:
            if state[v] == 1:
                return True
            if state[v] == 0 and visit(v):
                return True
        state[u] = 2
        return False
    return any(state[u] == 0 and visit(u) for u in range(n))`,
      javascript: `function hasCycleDirected(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) adj[a].push(b);
  const state = new Array(n).fill(0); // 0 not visited, 1 on the path, 2 finished
  const visit = (u) => {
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
}`,
      java: `static boolean visit(List<List<Integer>> adj, int u, int[] state) {
    state[u] = 1;
    for (int v : adj.get(u)) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && visit(adj, v, state)) return true;
    }
    state[u] = 2;
    return false;
}

static boolean hasCycleDirected(int n, int[][] edges) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) adj.get(e[0]).add(e[1]);
    int[] state = new int[n];
    for (int u = 0; u < n; u++) {
        if (state[u] == 0 && visit(adj, u, state)) return true;
    }
    return false;
}`,
      cpp: `bool loops(vector<vector<int>>& out, int u, vector<int>& state) {
    state[u] = 1;
    for (int v : out[u]) {
        if (state[v] == 1) return true;
        if (state[v] == 0 && loops(out, v, state)) return true;
    }
    state[u] = 2;
    return false;
}

bool hasCycleDirected(int n, vector<vector<int>>& edges) {
    vector<vector<int>> out(n);
    for (int i = 0; i < edges.size(); i++) out[edges[i][0]].push_back(edges[i][1]);
    vector<int> state(n, 0);
    for (int u = 0; u < n; u++) {
        if (state[u] == 0 && loops(out, u, state)) return true;
    }
    return false;
}`,
    },
  },
  269: {
    code: {
      python: `def can_finish(num_courses, prerequisites):
    waits = [0] * num_courses
    needed_by = [[] for _ in range(num_courses)]
    for a, b in prerequisites:
        waits[a] += 1
        needed_by[b].append(a)
    q = deque(c for c in range(num_courses) if waits[c] == 0)
    taken = 0
    while q:
        c = q.popleft()
        taken += 1
        for d in needed_by[c]:
            waits[d] -= 1
            if waits[d] == 0:
                q.append(d)
    return taken == num_courses`,
      javascript: `function courseOrder(numCourses, prerequisites) {
  const waits = new Array(numCourses).fill(0);
  const neededBy = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) {
    waits[a]++;
    neededBy[b].push(a);
  }
  const queue = [];
  for (let c = 0; c < numCourses; c++) if (waits[c] === 0) queue.push(c);
  const order = [];
  while (queue.length) {
    const c = queue.shift();
    order.push(c);
    for (const d of neededBy[c]) if (--waits[d] === 0) queue.push(d);
  }
  return order;
}

function canFinish(numCourses, prerequisites) {
  return courseOrder(numCourses, prerequisites).length === numCourses;
}`,
      java: `static List<Integer> order(int numCourses, int[][] prerequisites) {
    int[] waits = new int[numCourses];
    List<List<Integer>> neededBy = new ArrayList<>();
    for (int i = 0; i < numCourses; i++) neededBy.add(new ArrayList<>());
    for (int[] p : prerequisites) {
        waits[p[0]]++;
        neededBy.get(p[1]).add(p[0]);
    }
    Queue<Integer> q = new LinkedList<>();
    for (int c = 0; c < numCourses; c++) {
        if (waits[c] == 0) q.offer(c);
    }
    List<Integer> out = new ArrayList<>();
    while (!q.isEmpty()) {
        int c = q.poll();
        out.add(c);
        for (int d : neededBy.get(c)) {
            waits[d]--;
            if (waits[d] == 0) q.offer(d);
        }
    }
    return out;
}

static boolean canFinish(int numCourses, int[][] prerequisites) {
    return order(numCourses, prerequisites).size() == numCourses;
}`,
      cpp: `vector<int> order(int n, vector<vector<int>>& pre) {
    vector<vector<int>> after(n);
    vector<int> waits(n, 0);
    for (int i = 0; i < pre.size(); i++) {
        after[pre[i][1]].push_back(pre[i][0]);
        waits[pre[i][0]]++;
    }
    queue<int> q;
    for (int i = 0; i < n; i++) {
        if (waits[i] == 0) q.push(i);
    }
    vector<int> out;
    while (!q.empty()) {
        int c = q.front();
        q.pop();
        out.push_back(c);
        for (int next : after[c]) {
            waits[next]--;
            if (waits[next] == 0) q.push(next);
        }
    }
    return out;
}

bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    return order(numCourses, prerequisites).size() == numCourses;
}`,
    },
    includes: {
      python: ["from collections import deque"],
    },
  },
  270: {
    code: {
      python: `def find_order(num_courses, prerequisites):
    waits = [0] * num_courses
    needed_by = [[] for _ in range(num_courses)]
    for a, b in prerequisites:
        waits[a] += 1
        needed_by[b].append(a)
    q = deque(c for c in range(num_courses) if waits[c] == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for d in needed_by[c]:
            waits[d] -= 1
            if waits[d] == 0:
                q.append(d)
    return order if len(order) == num_courses else []`,
      javascript: `function courseOrder(numCourses, prerequisites) {
  const waits = new Array(numCourses).fill(0);
  const neededBy = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) {
    waits[a]++;
    neededBy[b].push(a);
  }
  const queue = [];
  for (let c = 0; c < numCourses; c++) if (waits[c] === 0) queue.push(c);
  const order = [];
  while (queue.length) {
    const c = queue.shift();
    order.push(c);
    for (const d of neededBy[c]) if (--waits[d] === 0) queue.push(d);
  }
  return order;
}

function findOrder(numCourses, prerequisites) {
  const order = courseOrder(numCourses, prerequisites);
  return order.length === numCourses ? order : [];
}`,
      java: `static List<Integer> order(int numCourses, int[][] prerequisites) {
    int[] waits = new int[numCourses];
    List<List<Integer>> neededBy = new ArrayList<>();
    for (int i = 0; i < numCourses; i++) neededBy.add(new ArrayList<>());
    for (int[] p : prerequisites) {
        waits[p[0]]++;
        neededBy.get(p[1]).add(p[0]);
    }
    Queue<Integer> q = new LinkedList<>();
    for (int c = 0; c < numCourses; c++) {
        if (waits[c] == 0) q.offer(c);
    }
    List<Integer> out = new ArrayList<>();
    while (!q.isEmpty()) {
        int c = q.poll();
        out.add(c);
        for (int d : neededBy.get(c)) {
            waits[d]--;
            if (waits[d] == 0) q.offer(d);
        }
    }
    return out;
}

static int[] findOrder(int numCourses, int[][] prerequisites) {
    List<Integer> o = order(numCourses, prerequisites);
    if (o.size() != numCourses) return new int[0];
    int[] out = new int[o.size()];
    for (int i = 0; i < out.length; i++) out[i] = o.get(i);
    return out;
}`,
      cpp: `vector<int> order(int n, vector<vector<int>>& pre) {
    vector<vector<int>> after(n);
    vector<int> waits(n, 0);
    for (int i = 0; i < pre.size(); i++) {
        after[pre[i][1]].push_back(pre[i][0]);
        waits[pre[i][0]]++;
    }
    queue<int> q;
    for (int i = 0; i < n; i++) {
        if (waits[i] == 0) q.push(i);
    }
    vector<int> out;
    while (!q.empty()) {
        int c = q.front();
        q.pop();
        out.push_back(c);
        for (int next : after[c]) {
            waits[next]--;
            if (waits[next] == 0) q.push(next);
        }
    }
    return out;
}

vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
    vector<int> out = order(numCourses, prerequisites);
    if (out.size() != numCourses) {
        vector<int> none;
        return none;
    }
    return out;
}`,
    },
    includes: {
      python: ["from collections import deque"],
    },
  },
  271: {
    code: {
      python: `def oranges_rotting(grid):
    rows, cols = len(grid), len(grid[0])
    rotten = [(r, c) for r in range(rows) for c in range(cols) if grid[r][c] == 2]
    fresh = sum(row.count(1) for row in grid)
    minutes = 0
    while rotten and fresh:
        nxt = []
        for a, b in rotten:
            for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= x < rows and 0 <= y < cols and grid[x][y] == 1:
                    grid[x][y] = 2
                    fresh -= 1
                    nxt.append((x, y))
        rotten = nxt
        minutes += 1
    return minutes if fresh == 0 else -1`,
      javascript: `function orangesRotting(grid) {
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
}`,
      java: `static int orangesRotting(int[][] grid) {
    int rows = grid.length;
    int cols = grid[0].length;
    Queue<Integer> rotten = new LinkedList<>();
    int fresh = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 2) rotten.offer(r * cols + c);
            if (grid[r][c] == 1) fresh++;
        }
    }
    int minutes = 0;
    int[] dr = {1, -1, 0, 0};
    int[] dc = {0, 0, 1, -1};
    while (!rotten.isEmpty() && fresh > 0) {
        int size = rotten.size();
        for (int i = 0; i < size; i++) {
            int cell = rotten.poll();
            for (int k = 0; k < 4; k++) {
                int x = cell / cols + dr[k];
                int y = cell % cols + dc[k];
                if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] == 1) {
                    grid[x][y] = 2;
                    fresh--;
                    rotten.offer(x * cols + y);
                }
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
      cpp: `int orangesRotting(vector<vector<int>> grid) {
    int rows = grid.size();
    int cols = grid[0].size();
    vector<int> qr;
    vector<int> qc;
    int fresh = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 2) {
                qr.push_back(r);
                qc.push_back(c);
            } else if (grid[r][c] == 1) {
                fresh++;
            }
        }
    }
    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    int minutes = 0;
    int head = 0;
    while (fresh > 0 && head < qr.size()) {
        int size = qr.size();
        for (; head < size; head++) {
            for (int k = 0; k < 4; k++) {
                int nr = qr[head] + dr[k];
                int nc = qc[head] + dc[k];
                if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] != 1) continue;
                grid[nr][nc] = 2;
                fresh--;
                qr.push_back(nr);
                qc.push_back(nc);
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
    },
  },
  272: {
    code: {
      python: `def shortest_path_grid(grid, start, end):
    rows, cols = len(grid), len(grid[0])
    start, end = tuple(start), tuple(end)
    if grid[start[0]][start[1]] == 1:
        return -1
    q = deque([(start, 0)])
    seen = {start}
    while q:
        (a, b), d = q.popleft()
        if (a, b) == end:
            return d
        for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if 0 <= x < rows and 0 <= y < cols and grid[x][y] == 0 and (x, y) not in seen:
                seen.add((x, y))
                q.append(((x, y), d + 1))
    return -1`,
      javascript: `function shortestPathGrid(grid, start, end) {
  const rows = grid.length;
  const cols = grid[0].length;
  if (grid[start[0]][start[1]] === 1) return -1;
  const seen = new Set([start[0] * cols + start[1]]);
  const queue = [[start[0], start[1], 0]];
  while (queue.length) {
    const [a, b, d] = queue.shift();
    if (a === end[0] && b === end[1]) return d;
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 0 && !seen.has(x * cols + y)) {
        seen.add(x * cols + y);
        queue.push([x, y, d + 1]);
      }
    }
  }
  return -1;
}`,
      java: `static int shortestPathGrid(int[][] grid, int[] start, int[] end) {
    int rows = grid.length;
    int cols = grid[0].length;
    if (grid[start[0]][start[1]] == 1) return -1;
    int[][] dist = new int[rows][cols];
    for (int[] row : dist) {
        for (int c = 0; c < cols; c++) row[c] = -1;
    }
    Queue<Integer> q = new LinkedList<>();
    q.offer(start[0] * cols + start[1]);
    dist[start[0]][start[1]] = 0;
    int[] dr = {1, -1, 0, 0};
    int[] dc = {0, 0, 1, -1};
    while (!q.isEmpty()) {
        int cell = q.poll();
        int a = cell / cols;
        int b = cell % cols;
        if (a == end[0] && b == end[1]) return dist[a][b];
        for (int k = 0; k < 4; k++) {
            int x = a + dr[k];
            int y = b + dc[k];
            if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] == 0 && dist[x][y] == -1) {
                dist[x][y] = dist[a][b] + 1;
                q.offer(x * cols + y);
            }
        }
    }
    return -1;
}`,
      cpp: `int shortestPathGrid(vector<vector<int>>& grid, vector<int> start, vector<int> end) {
    int rows = grid.size();
    int cols = grid[0].size();
    if (grid[start[0]][start[1]] == 1 || grid[end[0]][end[1]] == 1) return -1;
    vector<vector<int>> dist(rows, vector<int>(cols, -1));
    vector<int> qr;
    vector<int> qc;
    qr.push_back(start[0]);
    qc.push_back(start[1]);
    dist[start[0]][start[1]] = 0;
    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    for (int head = 0; head < qr.size(); head++) {
        int r = qr[head];
        int c = qc[head];
        if (r == end[0] && c == end[1]) return dist[r][c];
        for (int k = 0; k < 4; k++) {
            int nr = r + dr[k];
            int nc = c + dc[k];
            if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || grid[nr][nc] == 1 || dist[nr][nc] != -1) continue;
            dist[nr][nc] = dist[r][c] + 1;
            qr.push_back(nr);
            qc.push_back(nc);
        }
    }
    return -1;
}`,
    },
    includes: {
      python: ["from collections import deque"],
    },
  },
  273: {
    code: {
      python: `def count_components(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    groups = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            groups -= 1
    return groups`,
      javascript: `function makeFind(n) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function countComponents(n, edges) {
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
}`,
      java: `static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

static int countComponents(int n, int[][] edges) {
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int groups = n;
    for (int[] e : edges) {
        int a = find(parent, e[0]);
        int b = find(parent, e[1]);
        if (a != b) {
            parent[a] = b;
            groups--;
        }
    }
    return groups;
}`,
      cpp: `int findRoot(vector<int>& parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

int countComponents(int n, vector<vector<int>>& edges) {
    vector<int> parent(n, 0);
    for (int i = 0; i < n; i++) parent[i] = i;
    int groups = n;
    for (int i = 0; i < edges.size(); i++) {
        int a = findRoot(parent, edges[i][0]);
        int b = findRoot(parent, edges[i][1]);
        if (a != b) {
            parent[a] = b;
            groups--;
        }
    }
    return groups;
}`,
    },
  },
  274: {
    code: {
      python: `def is_bipartite(graph):
    colour = {}
    for s in range(len(graph)):
        if s in colour:
            continue
        colour[s] = 0
        stack = [s]
        while stack:
            u = stack.pop()
            for v in graph[u]:
                if v not in colour:
                    colour[v] = 1 - colour[u]
                    stack.append(v)
                elif colour[v] == colour[u]:
                    return False
    return True`,
      javascript: `function isBipartite(graph) {
  const colour = new Map();
  for (let s = 0; s < graph.length; s++) {
    if (colour.has(s)) continue;
    colour.set(s, 0);
    const stack = [s];
    while (stack.length) {
      const u = stack.pop();
      for (const v of graph[u]) {
        if (!colour.has(v)) {
          colour.set(v, 1 - colour.get(u));
          stack.push(v);
        } else if (colour.get(v) === colour.get(u)) return false;
      }
    }
  }
  return true;
}`,
      java: `static boolean isBipartite(int[][] graph) {
    int[] colour = new int[graph.length];
    for (int i = 0; i < colour.length; i++) colour[i] = -1;
    for (int s = 0; s < graph.length; s++) {
        if (colour[s] != -1) continue;
        colour[s] = 0;
        Stack<Integer> stack = new Stack<>();
        stack.push(s);
        while (!stack.isEmpty()) {
            int u = stack.pop();
            for (int v : graph[u]) {
                if (colour[v] == -1) {
                    colour[v] = 1 - colour[u];
                    stack.push(v);
                } else if (colour[v] == colour[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}`,
      cpp: `bool isBipartite(vector<vector<int>>& graph) {
    int n = graph.size();
    vector<int> colour(n, -1);
    for (int s = 0; s < n; s++) {
        if (colour[s] != -1) continue;
        colour[s] = 0;
        queue<int> q;
        q.push(s);
        while (!q.empty()) {
            int u = q.front();
            q.pop();
            for (int v : graph[u]) {
                if (colour[v] == -1) {
                    colour[v] = 1 - colour[u];
                    q.push(v);
                } else if (colour[v] == colour[u]) {
                    return false;
                }
            }
        }
    }
    return true;
}`,
    },
  },
  275: {
    code: {
      python: `def flow_both_edges(heights):
    rows, cols = len(heights), len(heights[0])
    def reach(starts):
        seen = set(starts)
        stack = list(starts)
        while stack:
            a, b = stack.pop()
            for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= x < rows and 0 <= y < cols and (x, y) not in seen and heights[x][y] >= heights[a][b]:
                    seen.add((x, y))
                    stack.append((x, y))
        return seen
    top_left = reach([(0, c) for c in range(cols)] + [(r, 0) for r in range(rows)])
    bottom_right = reach([(rows - 1, c) for c in range(cols)] + [(r, cols - 1) for r in range(rows)])
    return [[r, c] for r in range(rows) for c in range(cols) if (r, c) in top_left and (r, c) in bottom_right]`,
      javascript: `function flowBothEdges(heights) {
  const rows = heights.length;
  const cols = heights[0].length;
  const reach = (starts) => {
    const seen = new Set(starts.map(([r, c]) => r * cols + c));
    const stack = [...starts];
    while (stack.length) {
      const [a, b] = stack.pop();
      for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (x >= 0 && x < rows && y >= 0 && y < cols && !seen.has(x * cols + y) && heights[x][y] >= heights[a][b]) {
          seen.add(x * cols + y);
          stack.push([x, y]);
        }
      }
    }
    return seen;
  };
  const tl = [];
  const br = [];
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
  const out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (a.has(r * cols + c) && b.has(r * cols + c)) out.push([r, c]);
  return out;
}`,
      java: `static void reach(int[][] h, int r, int c, boolean[][] seen) {
    seen[r][c] = true;
    int[] dr = {1, -1, 0, 0};
    int[] dc = {0, 0, 1, -1};
    for (int k = 0; k < 4; k++) {
        int x = r + dr[k];
        int y = c + dc[k];
        if (x >= 0 && x < h.length && y >= 0 && y < h[0].length && !seen[x][y] && h[x][y] >= h[r][c]) reach(h, x, y, seen);
    }
}

static List<List<Integer>> flowBothEdges(int[][] heights) {
    int rows = heights.length;
    int cols = heights[0].length;
    boolean[][] tl = new boolean[rows][cols];
    boolean[][] br = new boolean[rows][cols];
    for (int c = 0; c < cols; c++) {
        if (!tl[0][c]) reach(heights, 0, c, tl);
        if (!br[rows - 1][c]) reach(heights, rows - 1, c, br);
    }
    for (int r = 0; r < rows; r++) {
        if (!tl[r][0]) reach(heights, r, 0, tl);
        if (!br[r][cols - 1]) reach(heights, r, cols - 1, br);
    }
    List<List<Integer>> out = new ArrayList<>();
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (tl[r][c] && br[r][c]) {
                List<Integer> cell = new ArrayList<>();
                cell.add(r);
                cell.add(c);
                out.add(cell);
            }
        }
    }
    return out;
}`,
      cpp: `void spread(vector<vector<int>>& h, vector<vector<int>>& seen, int r, int c) {
    seen[r][c] = 1;
    int dr[4] = {1, -1, 0, 0};
    int dc[4] = {0, 0, 1, -1};
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k];
        int nc = c + dc[k];
        if (nr < 0 || nc < 0 || nr >= h.size() || nc >= h[0].size()) continue;
        if (seen[nr][nc] || h[nr][nc] < h[r][c]) continue;
        spread(h, seen, nr, nc);
    }
}

vector<vector<int>> flowBothEdges(vector<vector<int>>& heights) {
    vector<vector<int>> out;
    if (heights.empty()) return out;
    int rows = heights.size();
    int cols = heights[0].size();
    vector<vector<int>> a(rows, vector<int>(cols, 0));
    vector<vector<int>> b(rows, vector<int>(cols, 0));
    for (int r = 0; r < rows; r++) {
        if (!a[r][0]) spread(heights, a, r, 0);
        if (!b[r][cols - 1]) spread(heights, b, r, cols - 1);
    }
    for (int c = 0; c < cols; c++) {
        if (!a[0][c]) spread(heights, a, 0, c);
        if (!b[rows - 1][c]) spread(heights, b, rows - 1, c);
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (a[r][c] && b[r][c]) {
                vector<int> cell;
                cell.push_back(r);
                cell.push_back(c);
                out.push_back(cell);
            }
        }
    }
    return out;
}`,
    },
  },
  276: {
    code: {
      python: `def capture_regions(board):
    rows, cols = len(board), len(board[0])
    stack = [(r, c) for r in range(rows) for c in range(cols) if (r in (0, rows - 1) or c in (0, cols - 1)) and board[r][c] == "O"]
    for r, c in stack:
        board[r][c] = "S"
    while stack:
        a, b = stack.pop()
        for x, y in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
            if 0 <= x < rows and 0 <= y < cols and board[x][y] == "O":
                board[x][y] = "S"
                stack.append((x, y))
    for r in range(rows):
        for c in range(cols):
            board[r][c] = "O" if board[r][c] == "S" else "X"`,
      javascript: `function captureRegions(board) {
  const rows = board.length;
  const cols = board[0].length;
  const stack = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && board[r][c] === "O") {
        board[r][c] = "S";
        stack.push([r, c]);
      }
    }
  }
  while (stack.length) {
    const [a, b] = stack.pop();
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x >= 0 && x < rows && y >= 0 && y < cols && board[x][y] === "O") {
        board[x][y] = "S";
        stack.push([x, y]);
      }
    }
  }
  for (const row of board) for (let c = 0; c < cols; c++) row[c] = row[c] === "S" ? "O" : "X";
}`,
      java: `static void mark(char[][] board, int r, int c) {
    if (r < 0 || c < 0 || r >= board.length || c >= board[0].length || board[r][c] != 'O') return;
    board[r][c] = 'S';
    mark(board, r + 1, c);
    mark(board, r - 1, c);
    mark(board, r, c + 1);
    mark(board, r, c - 1);
}

static void captureRegions(char[][] board) {
    int rows = board.length;
    int cols = board[0].length;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (r == 0 || r == rows - 1 || c == 0 || c == cols - 1) mark(board, r, c);
        }
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) board[r][c] = board[r][c] == 'S' ? 'O' : 'X';
    }
}`,
      cpp: `void mark(vector<vector<char>>& board, int r, int c) {
    if (r < 0 || c < 0 || r >= board.size() || c >= board[0].size() || board[r][c] != 'O') return;
    board[r][c] = 'S';
    mark(board, r + 1, c);
    mark(board, r - 1, c);
    mark(board, r, c + 1);
    mark(board, r, c - 1);
}

void captureRegions(vector<vector<char>>& board) {
    if (board.empty()) return;
    int rows = board.size();
    int cols = board[0].size();
    for (int r = 0; r < rows; r++) {
        mark(board, r, 0);
        mark(board, r, cols - 1);
    }
    for (int c = 0; c < cols; c++) {
        mark(board, 0, c);
        mark(board, rows - 1, c);
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (board[r][c] == 'O') board[r][c] = 'X';
            else if (board[r][c] == 'S') board[r][c] = 'O';
        }
    }
}`,
    },
    includes: {
      java: ["import java.util.*;"],
    },
  },
  277: {
    code: {
      python: `def dijkstra(n, edges, src):
    adj = [[] for _ in range(n)]
    for a, b, w in edges:
        adj[a].append((b, w))
    dist = [-1] * n
    heap = [(0, src)]
    while heap:
        d, u = heapq.heappop(heap)
        if dist[u] != -1:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if dist[v] == -1:
                heapq.heappush(heap, (d + w, v))
    return dist`,
      javascript: `function shortest(n, adj, src) {
  const dist = new Array(n).fill(Infinity);
  const done = new Array(n).fill(false);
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

function dijkstra(n, edges, src) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b, w] of edges) adj[a].push([b, w]);
  return shortest(n, adj, src).map((d) => (d === Infinity ? -1 : d));
}`,
      java: `static int[] shortest(int n, int[][] edges, int src, int base) {
    int[] dist = new int[n];
    boolean[] done = new boolean[n];
    for (int i = 0; i < n; i++) dist[i] = Integer.MAX_VALUE;
    dist[src] = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int v = 0; v < n; v++) {
            if (!done[v] && dist[v] != Integer.MAX_VALUE && (u == -1 || dist[v] < dist[u])) u = v;
        }
        if (u == -1) break;
        done[u] = true;
        for (int[] e : edges) {
            int a = e[0] - base;
            int b = e[1] - base;
            if (a == u && dist[u] + e[2] < dist[b]) dist[b] = dist[u] + e[2];
        }
    }
    return dist;
}

static int[] dijkstra(int n, int[][] edges, int src) {
    int[] dist = shortest(n, edges, src, 0);
    for (int i = 0; i < n; i++) {
        if (dist[i] == Integer.MAX_VALUE) dist[i] = -1;
    }
    return dist;
}`,
      cpp: `vector<int> shortest(int n, vector<vector<int>>& edges, int src) {
    vector<vector<int>> to(n);
    vector<vector<int>> len(n);
    for (int i = 0; i < edges.size(); i++) {
        to[edges[i][0]].push_back(edges[i][1]);
        len[edges[i][0]].push_back(edges[i][2]);
    }
    vector<int> dist(n, INT_MAX);
    vector<bool> done(n, false);
    dist[src] = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int i = 0; i < n; i++) {
            if (!done[i] && dist[i] != INT_MAX && (u == -1 || dist[i] < dist[u])) u = i;
        }
        if (u == -1) break;
        done[u] = true;
        for (int k = 0; k < to[u].size(); k++) {
            int v = to[u][k];
            if (dist[u] + len[u][k] < dist[v]) dist[v] = dist[u] + len[u][k];
        }
    }
    return dist;
}

vector<int> dijkstra(int n, vector<vector<int>>& edges, int src) {
    vector<int> dist = shortest(n, edges, src);
    for (int i = 0; i < n; i++) {
        if (dist[i] == INT_MAX) dist[i] = -1;
    }
    return dist;
}`,
    },
    includes: {
      python: ["import heapq"],
    },
  },
  278: {
    code: {
      python: `def network_delay(times, n, k):
    adj = {u: [] for u in range(1, n + 1)}
    for u, v, w in times:
        adj[u].append((v, w))
    done = {}
    heap = [(0, k)]
    while heap:
        d, u = heapq.heappop(heap)
        if u in done:
            continue
        done[u] = d
        for v, w in adj[u]:
            if v not in done:
                heapq.heappush(heap, (d + w, v))
    return max(done.values()) if len(done) == n else -1`,
      javascript: `function shortest(n, adj, src) {
  const dist = new Array(n).fill(Infinity);
  const done = new Array(n).fill(false);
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

function networkDelay(times, n, k) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v, w] of times) adj[u - 1].push([v - 1, w]);
  const dist = shortest(n, adj, k - 1);
  const worst = Math.max(...dist);
  return worst === Infinity ? -1 : worst;
}`,
      java: `static int[] shortest(int n, int[][] edges, int src, int base) {
    int[] dist = new int[n];
    boolean[] done = new boolean[n];
    for (int i = 0; i < n; i++) dist[i] = Integer.MAX_VALUE;
    dist[src] = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int v = 0; v < n; v++) {
            if (!done[v] && dist[v] != Integer.MAX_VALUE && (u == -1 || dist[v] < dist[u])) u = v;
        }
        if (u == -1) break;
        done[u] = true;
        for (int[] e : edges) {
            int a = e[0] - base;
            int b = e[1] - base;
            if (a == u && dist[u] + e[2] < dist[b]) dist[b] = dist[u] + e[2];
        }
    }
    return dist;
}

static int networkDelay(int[][] times, int n, int k) {
    int[] dist = shortest(n, times, k - 1, 1);
    int worst = 0;
    for (int d : dist) {
        if (d == Integer.MAX_VALUE) return -1;
        worst = Math.max(worst, d);
    }
    return worst;
}`,
      cpp: `vector<int> shortest(int n, vector<vector<int>>& edges, int src) {
    vector<vector<int>> to(n);
    vector<vector<int>> len(n);
    for (int i = 0; i < edges.size(); i++) {
        to[edges[i][0]].push_back(edges[i][1]);
        len[edges[i][0]].push_back(edges[i][2]);
    }
    vector<int> dist(n, INT_MAX);
    vector<bool> done(n, false);
    dist[src] = 0;
    for (int round = 0; round < n; round++) {
        int u = -1;
        for (int i = 0; i < n; i++) {
            if (!done[i] && dist[i] != INT_MAX && (u == -1 || dist[i] < dist[u])) u = i;
        }
        if (u == -1) break;
        done[u] = true;
        for (int k = 0; k < to[u].size(); k++) {
            int v = to[u][k];
            if (dist[u] + len[u][k] < dist[v]) dist[v] = dist[u] + len[u][k];
        }
    }
    return dist;
}

int networkDelay(vector<vector<int>>& times, int n, int k) {
    vector<vector<int>> edges;
    for (int i = 0; i < times.size(); i++) {
        vector<int> e;
        e.push_back(times[i][0] - 1);
        e.push_back(times[i][1] - 1);
        e.push_back(times[i][2]);
        edges.push_back(e);
    }
    vector<int> dist = shortest(n, edges, k - 1);
    int best = 0;
    for (int d : dist) {
        if (d == INT_MAX) return -1;
        best = max(best, d);
    }
    return best;
}`,
    },
    includes: {
      python: ["import heapq"],
    },
  },
  279: {
    code: {
      python: `def ladder_length(begin, end, words):
    words = set(words)
    if end not in words:
        return 0
    q = deque([(begin, 1)])
    seen = {begin}
    while q:
        word, length = q.popleft()
        if word == end:
            return length
        for i in range(len(word)):
            for ch in "abcdefghijklmnopqrstuvwxyz":
                nxt = word[:i] + ch + word[i + 1:]
                if nxt in words and nxt not in seen:
                    seen.add(nxt)
                    q.append((nxt, length + 1))
    return 0`,
      javascript: `function ladderLength(begin, end, words) {
  const dict = new Set(words);
  if (!dict.has(end)) return 0;
  const seen = new Set([begin]);
  const queue = [[begin, 1]];
  while (queue.length) {
    const [word, length] = queue.shift();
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
}`,
      java: `static int ladderLength(String begin, String end, String[] words) {
    Set<String> dict = new HashSet<>();
    for (String w : words) dict.add(w);
    if (!dict.contains(end)) return 0;
    Set<String> seen = new HashSet<>();
    seen.add(begin);
    Queue<String> q = new LinkedList<>();
    q.offer(begin);
    int length = 1;
    while (!q.isEmpty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            String word = q.poll();
            if (word.equals(end)) return length;
            for (int p = 0; p < word.length(); p++) {
                for (char ch = 'a'; ch <= 'z'; ch++) {
                    String next = word.substring(0, p) + ch + word.substring(p + 1);
                    if (dict.contains(next) && !seen.contains(next)) {
                        seen.add(next);
                        q.offer(next);
                    }
                }
            }
        }
        length++;
    }
    return 0;
}`,
      cpp: `int ladderLength(string begin, string end, vector<string> words) {
    set<string> dict;
    for (string w : words) dict.insert(w);
    if (!dict.count(end)) return 0;
    queue<string> q;
    queue<int> steps;
    q.push(begin);
    steps.push(1);
    set<string> seen;
    seen.insert(begin);
    while (!q.empty()) {
        string w = q.front();
        q.pop();
        int s = steps.front();
        steps.pop();
        if (w == end) return s;
        for (int i = 0; i < w.size(); i++) {
            for (char ch = 'a'; ch <= 'z'; ch++) {
                string next = w;
                next[i] = ch;
                if (dict.count(next) && !seen.count(next)) {
                    seen.insert(next);
                    q.push(next);
                    steps.push(s + 1);
                }
            }
        }
    }
    return 0;
}`,
    },
    includes: {
      python: ["from collections import deque"],
    },
  },
  280: {
    code: {
      python: `def mst_weight(n, edges):
    parent = list(range(n))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    total = 0
    for a, b, w in sorted(edges, key=lambda e: e[2]):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += w
    return total`,
      javascript: `function makeFind(n) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function mstWeight(n, edges) {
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
}`,
      java: `static int find(int[] parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

static int mstWeight(int n, int[][] edges) {
    Arrays.sort(edges, (x, y) -> x[2] - y[2]);
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int total = 0;
    for (int[] e : edges) {
        int a = find(parent, e[0]);
        int b = find(parent, e[1]);
        if (a != b) {
            parent[a] = b;
            total += e[2];
        }
    }
    return total;
}`,
      cpp: `int findRoot(vector<int>& parent, int x) {
    while (parent[x] != x) {
        parent[x] = parent[parent[x]];
        x = parent[x];
    }
    return x;
}

int mstWeight(int n, vector<vector<int>> edges) {
    sort(edges.begin(), edges.end(), [](vector<int> x, vector<int> y) { return x[2] < y[2]; });
    vector<int> parent(n, 0);
    for (int i = 0; i < n; i++) parent[i] = i;
    int total = 0;
    int used = 0;
    for (int i = 0; i < edges.size() && used < n - 1; i++) {
        int a = findRoot(parent, edges[i][0]);
        int b = findRoot(parent, edges[i][1]);
        if (a == b) continue;
        parent[a] = b;
        total += edges[i][2];
        used++;
    }
    return total;
}`,
    },
  },
};
