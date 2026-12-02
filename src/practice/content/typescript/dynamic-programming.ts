// Practice, TypeScript: Dynamic programming (Q281-Q305). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/dynamic-programming.solutions.ts.
import { fromJs } from './shared';
import { DYNAMIC_PROGRAMMING_JS } from '../javascript/dynamic-programming';

export const DYNAMIC_PROGRAMMING_TS = fromJs(DYNAMIC_PROGRAMMING_JS, {
  281: `function climbStairs(n: number): number {
  // How many different ways to climb n stairs, taking 1 or 2 steps at a time?
  return 0;
}

console.log(climbStairs(3));
`,
  282: `function fibMemo(n: number): number {
  // Fibonacci (fib(0) = 0, fib(1) = 1) with recursion that remembers answers it has worked out.
  return 0;
}

function fibTable(n: number): number {
  // The same, filling a table from the bottom up with a loop.
  return 0;
}

console.log(fibMemo(10), fibTable(10));
`,
  283: `function minCostClimbing(cost: number[]): number {
  // cost[i] is paid when you step on stair i. Start on stair 0 or 1, climb 1 or 2 stairs at a time.
  // The least total cost to get past the last stair.
  return 0;
}

console.log(minCostClimbing([10, 15, 20]));
`,
  284: `function rob(nums: number[]): number {
  // nums[i] is the money in house i of a row. The most you can take without taking two neighbours.
  return 0;
}

console.log(rob([2, 7, 9, 3, 1]));
`,
  285: `function robCircle(nums: number[]): number {
  // The same, but the houses stand in a circle: the first and the last are neighbours.
  return 0;
}

console.log(robCircle([2, 3, 2]));
`,
  286: `function coinChange(coins: number[], amount: number): number {
  // The fewest coins (any number of each kind) that make amount, or -1 if it can't be made.
  return 0;
}

console.log(coinChange([1, 2, 5], 11));
`,
  287: `function coinWays(amount: number, coins: number[]): number {
  // How many different ways (order does not matter) coins can make amount?
  return 0;
}

console.log(coinWays(5, [1, 2, 5]));
`,
  288: `function lisLength(nums: number[]): number {
  // The length of the longest strictly increasing subsequence (items in order, not always neighbours).
  return 0;
}

console.log(lisLength([10, 9, 2, 5, 3, 7, 101, 18]));
`,
  289: `function lcs(a: string, b: string): number {
  // The length of the longest common subsequence of a and b (letters in order, not always neighbours).
  return 0;
}

console.log(lcs("abcde", "ace"));
`,
  290: `function editDistance(a: string, b: string): number {
  // The fewest single-letter inserts, deletes or replacements that turn a into b.
  return 0;
}

console.log(editDistance("horse", "ros"));
`,
  291: `function knapsack(weights: number[], values: number[], capacity: number): number {
  // Each item can be taken once or not at all. The most value whose total weight fits in capacity.
  return 0;
}

console.log(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7));
`,
  292: `function subsetSum(nums: number[], target: number): boolean {
  // nums are 0 or more. true if some of them (each used at most once) add up to target.
  return false;
}

console.log(subsetSum([3, 34, 4, 12, 5, 2], 9));
`,
  293: `function canPartition(nums: number[]): boolean {
  // true if nums can be split into two groups with equal sums.
  return false;
}

console.log(canPartition([1, 5, 11, 5]));
`,
  294: `function gridPaths(m: number, n: number): number {
  // A grid of m rows and n columns. How many paths go from the top-left to the bottom-right,
  // moving only right or down? Use a table.
  return 0;
}

console.log(gridPaths(3, 7));
`,
  295: `function pathsWithObstacles(grid: number[][]): number {
  // 0 is open, 1 is blocked. Paths from the top-left to the bottom-right moving only right or down.
  return 0;
}

console.log(pathsWithObstacles([[0, 0, 0], [0, 1, 0], [0, 0, 0]]));
`,
  296: `function minPathSum(grid: number[][]): number {
  // The smallest sum of numbers on a path from the top-left to the bottom-right, moving right or down.
  return 0;
}

console.log(minPathSum([[1, 3, 1], [1, 5, 1], [4, 2, 1]]));
`,
  297: `function numDecodings(s: string): number {
  // 1 = A, 2 = B, ..., 26 = Z. How many ways can the digits s be read as letters?
  return 0;
}

console.log(numDecodings("226"));
`,
  298: `function wordBreak(s: string, words: string[]): boolean {
  // true if s can be split into words from the array (each word may be used again).
  return false;
}

console.log(wordBreak("leetcode", ["leet", "code"]));
`,
  299: `function maxProduct(nums: number[]): number {
  // The largest product of a run of neighbouring numbers (at least one number).
  return 0;
}

console.log(maxProduct([2, 3, -2, 4]));
`,
  300: `function longestPalSubseq(s: string): number {
  // The length of the longest subsequence of s (letters in order, not always neighbours) that is a palindrome.
  return 0;
}

console.log(longestPalSubseq("bbbab"));
`,
  301: `function canJump(nums: number[]): boolean {
  // From position i you may jump up to nums[i] places forward. Starting at 0, can you reach the last position?
  return false;
}

console.log(canJump([2, 3, 1, 1, 4]));
`,
  302: `function minJumps(nums: number[]): number {
  // The fewest jumps to reach the last position (it can always be reached).
  return 0;
}

console.log(minJumps([2, 3, 1, 1, 4]));
`,
  303: `function maxProfitCooldown(prices: number[]): number {
  // Buy and sell as often as you like, holding at most one share; the day after a sale you must rest.
  return 0;
}

console.log(maxProfitCooldown([1, 2, 3, 0, 2]));
`,
  304: `function isMatch(s: string, p: string): boolean {
  // true if the pattern p matches the whole of s: "." matches any one letter,
  // "x*" matches zero or more of x (the letter or "." before the star).
  return false;
}

console.log(isMatch("aab", "c*a*b"));
`,
  305: `function maxCoins(nums: number[]): number {
  // Bursting balloon i gives left × nums[i] × right coins, where left and right are the balloons
  // still next to it (1 past the ends). The most coins from bursting them all.
  return 0;
}

console.log(maxCoins([3, 1, 5, 8]));
`,
});
