// Practice, TypeScript: Two pointers (Q111-Q130). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/two-pointers.solutions.ts.
import { fromJs } from './shared';
import { TWO_POINTERS_JS } from '../javascript/two-pointers';

export const TWO_POINTERS_TS = fromJs(TWO_POINTERS_JS, {
  111: `function twoSumSorted(nums: number[], target: number): number[] {
  // nums is sorted. The positions [i, j] (i < j) of two numbers that add up to target.
  return [];
}

console.log(twoSumSorted([2, 7, 11, 15], 9));
`,
  112: `function reverseVowels(s: string): string {
  // Reverse the order of the vowels (a, e, i, o, u in any case); everything else stays put.
  return "";
}

console.log(reverseVowels("hello"));
`,
  113: `function removeElement(nums: number[], val: number): number {
  // Move every item that is not val to the front of nums (any order), in place,
  // and return how many there are.
  return 0;
}

const nums = [3, 2, 2, 3];
const k = removeElement(nums, 3);
console.log(k, nums.slice(0, k));
`,
  114: `function sortedSquares(nums: number[]): number[] {
  // nums is sorted. The squares of its numbers, also sorted, without sorting.
  return [];
}

console.log(sortedSquares([-4, -1, 0, 3, 10]));
`,
  115: `function mergeInto(a: number[], m: number, b: number[], n: number): void {
  // a has m sorted numbers followed by n spare places; b has n sorted numbers.
  // Merge b into a so a is sorted, changing a itself, without sorting.
}

const a = [1, 2, 3, 0, 0, 0];
mergeInto(a, 3, [2, 5, 6], 3);
console.log(a);
`,
  116: `function negativesFirst(nums: number[]): void {
  // Rearrange nums itself so every negative number comes before every other number.
  // (Any order inside the two groups is fine.)
}

const nums = [1, -2, 3, -4, -5];
negativesFirst(nums);
console.log(nums);
`,
  117: `function backspaceCompare(s: string, t: string): boolean {
  // In both texts, "#" deletes the letter before it. true if the results are equal.
  return false;
}

console.log(backspaceCompare("ab#c", "ad#c"));
`,
  118: `function palindromeAfterOneDelete(s: string): boolean {
  // true if s is a palindrome, or becomes one after deleting at most one character.
  return false;
}

console.log(palindromeAfterOneDelete("abca"));
`,
  119: `function hasPairWithDifference(nums: number[], k: number): boolean {
  // nums is sorted, k is 0 or more. true if two different positions hold values that differ by k.
  return false;
}

console.log(hasPairWithDifference([1, 3, 5, 8], 3));
`,
  120: `function maxArea(height: number[]): number {
  // Two lines and the ground make a container. The most water any two lines can hold.
  return 0;
}

console.log(maxArea([1, 8, 6, 2, 5, 4, 8, 3, 7]));
`,
  121: `function threeSum(nums: number[]): number[][] {
  // Every different triplet of values (from different positions) that adds up to 0.
  return [];
}

console.log(threeSum([-1, 0, 1, 2, -1, -4]));
`,
  122: `function threeSumClosest(nums: number[], target: number): number {
  // The sum of three numbers (different positions) that is closest to target.
  return 0;
}

console.log(threeSumClosest([-1, 2, 1, -4], 1));
`,
  123: `function fourSum(nums: number[], target: number): number[][] {
  // Every different group of four values (from different positions) that adds up to target.
  return [];
}

console.log(fourSum([1, 0, -1, 0, -2, 2], 0));
`,
  124: `function sortColors(nums: number[]): void {
  // nums holds 0s, 1s and 2s. Sort it in one pass, in place, without sort().
}

const nums = [2, 0, 2, 1, 1, 0];
sortColors(nums);
console.log(nums);
`,
  125: `function removeExtraDuplicates(nums: number[]): number {
  // nums is sorted. Keep each value at most twice at the front, in place; return how many are kept.
  return 0;
}

const nums = [1, 1, 1, 2, 2, 3];
const k = removeExtraDuplicates(nums);
console.log(k, nums.slice(0, k));
`,
  126: `function countPairsBelow(nums: number[], target: number): number {
  // nums is sorted. How many pairs of positions i < j have nums[i] + nums[j] < target?
  return 0;
}

console.log(countPairsBelow([-1, 1, 1, 2, 3], 2));
`,
  127: `function numBoats(people: number[], limit: number): number {
  // Each boat holds at most two people whose weights add up to at most limit.
  // The fewest boats to carry everyone (nobody is heavier than limit).
  return 0;
}

console.log(numBoats([3, 2, 2, 1], 3));
`,
  128: `function shortestUnsorted(nums: number[]): number {
  // The length of the shortest run that, if sorted, makes the whole array sorted (0 if it already is).
  return 0;
}

console.log(shortestUnsorted([2, 6, 4, 8, 10, 9, 15]));
`,
  129: `function smallestDifference(a: number[], b: number[]): number {
  // a and b are sorted. The smallest |x - y| with x from a and y from b.
  return 0;
}

console.log(smallestDifference([1, 2, 3, 11, 15], [8, 19, 23, 127, 235]));
`,
  130: `function triangleCount(nums: number[]): number {
  // How many groups of three positions make a triangle (any two sides add up to more than the third)?
  return 0;
}

console.log(triangleCount([2, 2, 3, 4]));
`,
});
