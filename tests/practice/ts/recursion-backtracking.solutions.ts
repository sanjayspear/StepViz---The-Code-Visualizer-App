// TypeScript reference solutions for Practice: Recursion & backtracking. Never shipped to students. They must pass
// TypeScript's strict check and every test (tests/practice-ts.spec.ts).
export const SOLUTIONS: Record<number, string> = {
  191: `function printNumbers(n: number): void {
  if (n === 0) return;
  printNumbers(n - 1);
  console.log(n);
}
`,
  192: `function arraySum(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums[0] + arraySum(nums.slice(1));
}
`,
  193: `function reverseString(s: string): string {
  if (s === "") return "";
  return reverseString(s.slice(1)) + s[0];
}
`,
  194: `function isPalindromeRec(s: string): boolean {
  if (s.length <= 1) return true;
  if (s[0] !== s[s.length - 1]) return false;
  return isPalindromeRec(s.slice(1, -1));
}
`,
  195: `function power(x: number, n: number): number {
  if (n === 0) return 1;
  const half = power(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}
`,
  196: `function countPaths(m: number, n: number): number {
  const memo = new Map<string, number>();
  const paths = (r: number, c: number): number => {
    if (r === 0 || c === 0) return 1;
    const key = r + "," + c;
    if (!memo.has(key)) memo.set(key, paths(r - 1, c) + paths(r, c - 1));
    return memo.get(key)!;
  };
  return paths(m - 1, n - 1);
}
`,
  197: `function floodFill(image: number[][], sr: number, sc: number, color: number): number[][] {
  const old = image[sr][sc];
  if (old === color) return image;
  const paint = (r: number, c: number): void => {
    if (r < 0 || c < 0 || r >= image.length || c >= image[0].length || image[r][c] !== old) return;
    image[r][c] = color;
    paint(r + 1, c);
    paint(r - 1, c);
    paint(r, c + 1);
    paint(r, c - 1);
  };
  paint(sr, sc);
  return image;
}
`,
  198: `function hanoi(n: number, source: string, target: string, spare: string): void {
  if (n === 0) return;
  hanoi(n - 1, source, spare, target);
  console.log("Move disk", n, "from", source, "to", target);
  hanoi(n - 1, spare, target, source);
}
`,
  199: `function subsets(nums: number[]): number[][] {
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (i: number): void => {
    if (i === nums.length) {
      out.push([...chosen]);
      return;
    }
    backtrack(i + 1);
    chosen.push(nums[i]);
    backtrack(i + 1);
    chosen.pop();
  };
  backtrack(0);
  return out;
}
`,
  200: `function subsetsWithDup(nums: number[]): number[][] {
  nums = nums.slice().sort((a, b) => a - b);
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number): void => {
    out.push([...chosen]);
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      chosen.push(nums[i]);
      backtrack(i + 1);
      chosen.pop();
    }
  };
  backtrack(0);
  return out;
}
`,
  201: `function permutations(nums: number[]): number[][] {
  const out: number[][] = [];
  const used: boolean[] = new Array(nums.length).fill(false);
  const chosen: number[] = [];
  const backtrack = (): void => {
    if (chosen.length === nums.length) {
      out.push([...chosen]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      chosen.push(nums[i]);
      backtrack();
      chosen.pop();
      used[i] = false;
    }
  };
  backtrack();
  return out;
}
`,
  202: `function uniquePermutations(nums: number[]): number[][] {
  const counts = new Map<number, number>();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (): void => {
    if (chosen.length === nums.length) {
      out.push([...chosen]);
      return;
    }
    for (const [x, c] of counts) {
      if (c === 0) continue;
      counts.set(x, c - 1);
      chosen.push(x);
      backtrack();
      chosen.pop();
      counts.set(x, c);
    }
  };
  backtrack();
  return out;
}
`,
  203: `function combine(n: number, k: number): number[][] {
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number): void => {
    if (chosen.length === k) {
      out.push([...chosen]);
      return;
    }
    for (let x = start; x <= n; x++) {
      chosen.push(x);
      backtrack(x + 1);
      chosen.pop();
    }
  };
  backtrack(1);
  return out;
}
`,
  204: `function combinationSum(candidates: number[], target: number): number[][] {
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number, remaining: number): void => {
    if (remaining === 0) {
      out.push([...chosen]);
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > remaining) continue;
      chosen.push(candidates[i]);
      backtrack(i, remaining - candidates[i]);
      chosen.pop();
    }
  };
  backtrack(0, target);
  return out;
}
`,
  205: `function combinationSumOnce(candidates: number[], target: number): number[][] {
  const nums = candidates.slice().sort((a, b) => a - b);
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number, remaining: number): void => {
    if (remaining === 0) {
      out.push([...chosen]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      if (nums[i] > remaining) break;
      chosen.push(nums[i]);
      backtrack(i + 1, remaining - nums[i]);
      chosen.pop();
    }
  };
  backtrack(0, target);
  return out;
}
`,
  206: `function letterCombinations(digits: string): string[] {
  const keys: Record<string, string> = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
  if (digits === "") return [];
  const out: string[] = [];
  const backtrack = (i: number, text: string): void => {
    if (i === digits.length) {
      out.push(text);
      return;
    }
    for (const ch of keys[digits[i]]) backtrack(i + 1, text + ch);
  };
  backtrack(0, "");
  return out;
}
`,
  207: `function generateParentheses(n: number): string[] {
  const out: string[] = [];
  const backtrack = (text: string, opened: number, closed: number): void => {
    if (text.length === 2 * n) {
      out.push(text);
      return;
    }
    if (opened < n) backtrack(text + "(", opened + 1, closed);
    if (closed < opened) backtrack(text + ")", opened, closed + 1);
  };
  backtrack("", 0, 0);
  return out;
}
`,
  208: `function palindromePartitions(s: string): string[][] {
  const out: string[][] = [];
  const parts: string[] = [];
  const isPal = (t: string): boolean => {
    for (let i = 0, j = t.length - 1; i < j; i++, j--) if (t[i] !== t[j]) return false;
    return true;
  };
  const backtrack = (start: number): void => {
    if (start === s.length) {
      out.push([...parts]);
      return;
    }
    for (let end = start + 1; end <= s.length; end++) {
      const piece = s.slice(start, end);
      if (!isPal(piece)) continue;
      parts.push(piece);
      backtrack(end);
      parts.pop();
    }
  };
  backtrack(0);
  return out;
}
`,
  209: `function wordExists(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const found = (r: number, c: number, i: number): boolean => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = "#";
    const ok = found(r + 1, c, i + 1) || found(r - 1, c, i + 1) || found(r, c + 1, i + 1) || found(r, c - 1, i + 1);
    board[r][c] = saved;
    return ok;
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (found(r, c, 0)) return true;
  return false;
}
`,
  210: `function ratPaths(maze: number[][]): string[] {
  const n = maze.length;
  const out: string[] = [];
  if (maze[0][0] === 0) return out;
  const seen = new Set(["0,0"]);
  const walk = (r: number, c: number, path: string): void => {
    if (r === n - 1 && c === n - 1) {
      out.push(path);
      return;
    }
    const moves: [string, number, number][] = [["D", 1, 0], ["L", 0, -1], ["R", 0, 1], ["U", -1, 0]];
    for (const [letter, dr, dc] of moves) {
      const a = r + dr;
      const b = c + dc;
      const key = a + "," + b;
      if (a >= 0 && a < n && b >= 0 && b < n && maze[a][b] === 1 && !seen.has(key)) {
        seen.add(key);
        walk(a, b, path + letter);
        seen.delete(key);
      }
    }
  };
  walk(0, 0, "");
  return out;
}
`,
  211: `function restoreIp(s: string): string[] {
  const out: string[] = [];
  const parts: string[] = [];
  const backtrack = (start: number): void => {
    if (parts.length === 4) {
      if (start === s.length) out.push(parts.join("."));
      return;
    }
    for (let size = 1; size <= 3; size++) {
      const piece = s.slice(start, start + size);
      if (piece.length < size) break;
      if ((piece[0] === "0" && size > 1) || Number(piece) > 255) continue;
      parts.push(piece);
      backtrack(start + size);
      parts.pop();
    }
  };
  backtrack(0);
  return out;
}
`,
  212: `function grayCode(n: number): number[] {
  if (n === 0) return [0];
  const smaller = grayCode(n - 1);
  const top = 1 << (n - 1);
  return [...smaller, ...smaller.slice().reverse().map((x) => top + x)];
}
`,
  213: `function solveNQueens(n: number): string[][] {
  const out: string[][] = [];
  const cols = new Set<number>();
  const downs = new Set<number>();
  const ups = new Set<number>();
  const placed: number[] = [];
  const backtrack = (r: number): void => {
    if (r === n) {
      out.push(placed.map((c) => ".".repeat(c) + "Q" + ".".repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || downs.has(r - c) || ups.has(r + c)) continue;
      cols.add(c);
      downs.add(r - c);
      ups.add(r + c);
      placed.push(c);
      backtrack(r + 1);
      placed.pop();
      cols.delete(c);
      downs.delete(r - c);
      ups.delete(r + c);
    }
  };
  backtrack(0);
  return out;
}
`,
  214: `function solveSudoku(board: string[][]): void {
  const allowed = (r: number, c: number, d: string): boolean => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === d || board[i][c] === d) return false;
      if (board[3 * Math.floor(r / 3) + Math.floor(i / 3)][3 * Math.floor(c / 3) + (i % 3)] === d) return false;
    }
    return true;
  };
  const solve = (): boolean => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== ".") continue;
        for (const d of "123456789") {
          if (!allowed(r, c, d)) continue;
          board[r][c] = d;
          if (solve()) return true;
          board[r][c] = ".";
        }
        return false;
      }
    }
    return true;
  };
  solve();
}
`,
  215: `function wordBreakAll(s: string, words: string[]): string[] {
  const dict = new Set(words);
  const memo = new Map<number, string[]>();
  const sentences = (start: number): string[] => {
    if (start === s.length) return [""];
    const known = memo.get(start);
    if (known) return known;
    const out: string[] = [];
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end);
      if (!dict.has(word)) continue;
      for (const rest of sentences(end)) out.push(rest ? word + " " + rest : word);
    }
    memo.set(start, out);
    return out;
  };
  return sentences(0);
}
`,
};
