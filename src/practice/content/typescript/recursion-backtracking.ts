// Practice, TypeScript: Recursion & backtracking (Q191-Q215). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/recursion-backtracking.solutions.ts.
import { fromJs } from './shared';
import { RECURSION_BACKTRACKING_JS } from '../javascript/recursion-backtracking';

export const RECURSION_BACKTRACKING_TS = fromJs(RECURSION_BACKTRACKING_JS, {
  191: `function printNumbers(n: number): void {
  // Print 1 to n, one number per line, using recursion and no loops.
}

console.log("Counting to 5:");
printNumbers(5);
`,
  192: `function arraySum(nums: number[]): number {
  // The sum of nums, using recursion (no loops, no sum()).
  return 0;
}

console.log(arraySum([1, 2, 3, 4]));
`,
  193: `function reverseString(s: string): string {
  // s backwards, using recursion (no loops or reverse()).
  return "";
}

console.log(reverseString("hello"));
`,
  194: `function isPalindromeRec(s: string): boolean {
  // true if s reads the same both ways, using recursion (no loops or reverse()).
  return false;
}

console.log(isPalindromeRec("racecar"));
`,
  195: `function power(x: number, n: number): number {
  // x to the power n (n is a whole number, 0 or more), using recursion (no loops, ** or Math.pow()).
  return 0;
}

console.log(power(2, 10));
`,
  196: `function countPaths(m: number, n: number): number {
  // A grid of m rows and n columns. How many paths go from the top-left to the
  // bottom-right cell, moving only right or down?
  return 0;
}

console.log(countPaths(3, 7));
`,
  197: `function floodFill(image: number[][], sr: number, sc: number, color: number): number[][] {
  // Recolour the cell (sr, sc) and every cell of the same colour joined to it up, down,
  // left or right, with color. Return the image.
  return [];
}

console.log(floodFill([[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2));
`,
  198: `function hanoi(n: number, source: string, target: string, spare: string): void {
  // Print the moves that take n disks from source to target, one line per move,
  // like: Move disk 1 from A to C
}

console.log("Moves for 3 disks:");
hanoi(3, "A", "C", "B");
`,
  199: `function subsets(nums: number[]): number[][] {
  // Every subset of nums (all values are different), in any order.
  return [];
}

console.log(subsets([1, 2, 3]));
`,
  200: `function subsetsWithDup(nums: number[]): number[][] {
  // Every different subset of nums (which may have repeated values), in any order.
  return [];
}

console.log(subsetsWithDup([1, 2, 2]));
`,
  201: `function permutations(nums: number[]): number[][] {
  // Every ordering of nums (all values are different), in any order.
  return [];
}

console.log(permutations([1, 2, 3]));
`,
  202: `function uniquePermutations(nums: number[]): number[][] {
  // Every different ordering of nums (which may have repeated values), in any order.
  return [];
}

console.log(uniquePermutations([1, 1, 2]));
`,
  203: `function combine(n: number, k: number): number[][] {
  // Every group of k different numbers chosen from 1 to n, in any order.
  return [];
}

console.log(combine(4, 2));
`,
  204: `function combinationSum(candidates: number[], target: number): number[][] {
  // Every different group of candidates (each may be used again and again) that adds up to target.
  // candidates are different positive numbers.
  return [];
}

console.log(combinationSum([2, 3, 6, 7], 7));
`,
  205: `function combinationSumOnce(candidates: number[], target: number): number[][] {
  // Every different group adding up to target, using each position at most once.
  return [];
}

console.log(combinationSumOnce([10, 1, 2, 7, 6, 1, 5], 8));
`,
  206: `function letterCombinations(digits: string): string[] {
  // Phone keys: 2 abc, 3 def, 4 ghi, 5 jkl, 6 mno, 7 pqrs, 8 tuv, 9 wxyz.
  // Every text the digits could spell ([] for no digits).
  return [];
}

console.log(letterCombinations("23"));
`,
  207: `function generateParentheses(n: number): string[] {
  // Every correctly matched text made of n "(" and n ")".
  return [];
}

console.log(generateParentheses(3));
`,
  208: `function palindromePartitions(s: string): string[][] {
  // Every way to cut s into parts (in order) where every part is a palindrome.
  return [];
}

console.log(palindromePartitions("aab"));
`,
  209: `function wordExists(board: string[][], word: string): boolean {
  // true if word can be traced in the grid by moving up, down, left or right,
  // never using the same cell twice.
  return false;
}

console.log(wordExists([[..."ABCE"], [..."SFCS"], [..."ADEE"]], "ABCCED"));
`,
  210: `function ratPaths(maze: number[][]): string[] {
  // maze is n by n: 1 is open, 0 is blocked. Every path from the top-left to the bottom-right
  // cell, as text of moves D, L, R, U (down, left, right, up), never visiting a cell twice.
  return [];
}

console.log(ratPaths([[1, 0, 0, 0], [1, 1, 0, 1], [1, 1, 0, 0], [0, 1, 1, 1]]));
`,
  211: `function restoreIp(s: string): string[] {
  // Every valid IP address made by putting three dots into s: four parts, each 0-255,
  // with no leading zero (but "0" itself is fine).
  return [];
}

console.log(restoreIp("25525511135"));
`,
  212: `function grayCode(n: number): number[] {
  // The 2**n numbers 0 to 2**n - 1, starting with 0, where neighbours differ in exactly one bit.
  return [];
}

console.log(grayCode(2));
`,
  213: `function solveNQueens(n: number): string[][] {
  // Every way to place n queens on an n x n board so no two share a row, column or diagonal.
  // Each board is a array of rows like ".Q..".
  return [];
}

console.log(solveNQueens(4));
`,
  214: `function solveSudoku(board: string[][]): void {
  // board is 9 arrays of 9 characters: "1"-"9" or "." for an empty cell.
  // Fill board itself (return nothing). The puzzle has exactly one solution.
}

const board = ["53..7....", "6..195...", ".98....6.", "8...6...3", "4..8.3..1", "7...2...6", ".6....28.", "...419..5", "....8..79"].map((row) => [...row]);
solveSudoku(board);
console.log(board[0]);
`,
  215: `function wordBreakAll(s: string, words: string[]): string[] {
  // Every way to split s into words from the array, as sentences with single spaces.
  return [];
}

console.log(wordBreakAll("catsanddog", ["cat", "cats", "and", "sand", "dog"]));
`,
});
