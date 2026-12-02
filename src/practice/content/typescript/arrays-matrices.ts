// Practice, TypeScript: Arrays & matrices (Q56-Q85). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/arrays-matrices.solutions.ts.
import { fromJs } from './shared';
import { ARRAYS_MATRICES_JS } from '../javascript/arrays-matrices';

export const ARRAYS_MATRICES_TS = fromJs(ARRAYS_MATRICES_JS, {
  56: `function findMinMax(nums: number[]): number[] {
  // Return [smallest, largest] of a non-empty array, without Math.min(), Math.max() or sorting.
  return [];
}

console.log(findMinMax([3, 1, 4, 1, 5]));
`,
  57: `function secondLargest(nums: number[]): number | null {
  // The second largest different value, or null if there is none.
  return null;
}

console.log(secondLargest([3, 1, 4, 1, 5]));
`,
  58: `function reverseInPlace(nums: number[]): void {
  // Reverse the array itself (do not make a new array). Return nothing.
}

const nums = [1, 2, 3];
reverseInPlace(nums);
console.log(nums);
`,
  59: `function isSorted(nums: number[]): boolean {
  // true if every item is at least as big as the one before it.
  return false;
}

console.log(isSorted([1, 2, 2, 3]));
`,
  60: `function removeDuplicatesSorted(nums: number[]): number {
  // nums is sorted. Move each different value to the front, in place,
  // and return how many different values there are.
  return 0;
}

const nums = [1, 1, 2];
const k = removeDuplicatesSorted(nums);
console.log(k, nums.slice(0, k));
`,
  61: `function moveZeros(nums: number[]): void {
  // Move every 0 to the end, keeping the order of the other numbers. Change nums itself.
}

const nums = [0, 1, 0, 3, 12];
moveZeros(nums);
console.log(nums);
`,
  62: `function rotateRight(nums: number[], k: number): void {
  // Move every item k places to the right, wrapping around. Change nums itself.
}

const nums = [1, 2, 3, 4, 5, 6, 7];
rotateRight(nums, 3);
console.log(nums);
`,
  63: `function missingNumber(nums: number[]): number {
  // nums holds all the numbers 0 to n except one. Which one is missing?
  return 0;
}

console.log(missingNumber([3, 0, 1]));
`,
  64: `function singleNumber(nums: number[]): number {
  // Every number appears twice except one. Return that one.
  return 0;
}

console.log(singleNumber([4, 1, 2, 1, 2]));
`,
  65: `function findDuplicate(nums: number[]): number {
  // n + 1 numbers, each from 1 to n: one value appears more than once. Return it.
  return 0;
}

console.log(findDuplicate([1, 3, 4, 2, 2]));
`,
  66: `function mergeSorted(a: number[], b: number[]): number[] {
  // a and b are sorted. Return one sorted array with all their items, without sorting again.
  return [];
}

console.log(mergeSorted([1, 3, 5], [2, 4, 6]));
`,
  67: `function intersection(a: number[], b: number[]): number[] {
  // The values that are in both arrays, each once (in any order).
  return [];
}

console.log(intersection([4, 9, 5], [9, 4, 9, 8, 4]));
`,
  68: `function union(a: number[], b: number[]): number[] {
  // Every value that is in either array, each once (in any order).
  return [];
}

console.log(union([1, 2, 3], [2, 3, 4]));
`,
  69: `function plusOne(digits: number[]): number[] {
  // digits is a number written digit by digit. Return the digits of that number plus one.
  return [];
}

console.log(plusOne([1, 2, 3]));
`,
  70: `function majorityElement(nums: number[]): number {
  // The value that appears more than len(nums) / 2 times (there always is one).
  return 0;
}

console.log(majorityElement([2, 2, 1, 1, 1, 2, 2]));
`,
  71: `function maxProfit(prices: number[]): number {
  // Buy on one day and sell on a later day. The biggest profit (0 if none).
  return 0;
}

console.log(maxProfit([7, 1, 5, 3, 6, 4]));
`,
  72: `function maxProfitMany(prices: number[]): number {
  // You may buy and sell many times (hold at most one share). The biggest total profit.
  return 0;
}

console.log(maxProfitMany([7, 1, 5, 3, 6, 4]));
`,
  73: `function maxSubarray(nums: number[]): number {
  // The largest sum of a run of neighbouring items (at least one item).
  return 0;
}

console.log(maxSubarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]));
`,
  74: `function productExceptSelf(nums: number[]): number[] {
  // Item i of the answer is the product of every number except nums[i]. Without division.
  return [];
}

console.log(productExceptSelf([1, 2, 3, 4]));
`,
  75: `function majorityThird(nums: number[]): number[] {
  // Every value that appears more than len(nums) / 3 times (in any order).
  return [];
}

console.log(majorityThird([3, 2, 3]));
`,
  76: `function pascal(n: number): number[][] {
  // The first n rows of Pascal's triangle.
  return [];
}

console.log(pascal(5));
`,
  77: `function transpose(matrix: number[][]): number[][] {
  // Rows become columns: item [r][c] moves to [c][r].
  return [];
}

console.log(transpose([[1, 2, 3], [4, 5, 6]]));
`,
  78: `function rotateMatrix(matrix: number[][]): void {
  // Turn the square matrix 90 degrees clockwise, changing the matrix itself.
}

const m = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
rotateMatrix(m);
console.log(m);
`,
  79: `function spiralOrder(matrix: number[][]): number[] {
  // The items in spiral order: right along the top, down, left along the bottom, up, and inwards.
  return [];
}

console.log(spiralOrder([[1, 2, 3], [4, 5, 6], [7, 8, 9]]));
`,
  80: `function setZeroes(matrix: number[][]): void {
  // Where a cell is 0, set its whole row and column to 0. Change the matrix itself.
}

const m = [[1, 1, 1], [1, 0, 1], [1, 1, 1]];
setZeroes(m);
console.log(m);
`,
  81: `function leaders(nums: number[]): number[] {
  // Every item that is bigger than all the items to its right, in their original order.
  return [];
}

console.log(leaders([16, 17, 4, 3, 5, 2]));
`,
  82: `function pivotIndex(nums: number[]): number {
  // The first position where the sum to its left equals the sum to its right, or -1.
  return 0;
}

console.log(pivotIndex([1, 7, 3, 6, 5, 6]));
`,
  83: `function nextPermutation(nums: number[]): void {
  // Change nums to the next ordering in dictionary order (after the last one comes the first, sorted).
}

const nums = [1, 2, 3];
nextPermutation(nums);
console.log(nums);
`,
  84: `function longestConsecutive(nums: number[]): number {
  // The length of the longest run of consecutive numbers (in any order in the array), in O(n).
  return 0;
}

console.log(longestConsecutive([100, 4, 200, 1, 3, 2]));
`,
  85: `function trap(height: number[]): number {
  // The bars have these heights and width 1. How much rain water stays between them?
  return 0;
}

console.log(trap([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]));
`,
});
