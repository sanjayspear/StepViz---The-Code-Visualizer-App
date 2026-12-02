// Practice, TypeScript: Sliding window (Q131-Q150). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/sliding-window.solutions.ts.
import { fromJs } from './shared';
import { SLIDING_WINDOW_JS } from '../javascript/sliding-window';

export const SLIDING_WINDOW_TS = fromJs(SLIDING_WINDOW_JS, {
  131: `function maxSumK(nums: number[], k: number): number {
  // The largest sum of k neighbouring numbers (k <= len(nums)).
  return 0;
}

console.log(maxSumK([2, 1, 5, 1, 3, 2], 3));
`,
  132: `function windowAverages(nums: number[], k: number): number[] {
  // The average of every run of k neighbouring numbers, as decimals ([] if k > len(nums)).
  return [];
}

console.log(windowAverages([1, 3, 2, 6, -1, 4, 1, 8, 2], 5));
`,
  133: `function firstNegatives(nums: number[], k: number): number[] {
  // For every window of k neighbouring numbers, its first negative number (0 if it has none).
  return [];
}

console.log(firstNegatives([12, -1, -7, 8, -15, 30, 16, 28], 3));
`,
  134: `function maxVowels(s: string, k: number): number {
  // The most vowels (a, e, i, o, u) in any k neighbouring letters.
  return 0;
}

console.log(maxVowels("abciiidef", 3));
`,
  135: `function longestUniqueSubstring(s: string): number {
  // The length of the longest part of s with no repeated character.
  return 0;
}

console.log(longestUniqueSubstring("abcabcbb"));
`,
  136: `function longestKDistinct(s: string, k: number): number {
  // The length of the longest part of s with at most k different characters.
  return 0;
}

console.log(longestKDistinct("eceba", 2));
`,
  137: `function characterReplacement(s: string, k: number): number {
  // You may change up to k letters. The longest run of one repeated letter you can get.
  return 0;
}

console.log(characterReplacement("AABABBA", 1));
`,
  138: `function longestOnes(nums: number[], k: number): number {
  // nums holds 0s and 1s. You may flip at most k zeros. The longest run of 1s you can get.
  return 0;
}

console.log(longestOnes([1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], 2));
`,
  139: `function minSubarrayLen(target: number, nums: number[]): number {
  // The length of the shortest run of neighbouring (positive) numbers adding up to at least target, or 0.
  return 0;
}

console.log(minSubarrayLen(7, [2, 3, 1, 2, 4, 3]));
`,
  140: `function longestTwoValues(nums: number[]): number {
  // The length of the longest run of neighbouring items holding at most two different values.
  return 0;
}

console.log(longestTwoValues([1, 2, 3, 2, 2]));
`,
  141: `function containsPermutation(p: string, s: string): boolean {
  // true if s has a part of len(p) neighbouring letters that is a reordering of p.
  return false;
}

console.log(containsPermutation("ab", "eidbaooo"));
`,
  142: `function findAnagrams(text: string, pattern: string): number[] {
  // Every start position in text where a reordering of pattern begins, in increasing order.
  return [];
}

console.log(findAnagrams("cbaebabacd", "abc"));
`,
  143: `function productsBelowK(nums: number[], k: number): number {
  // How many runs of neighbouring (positive) numbers have a product less than k?
  return 0;
}

console.log(productsBelowK([10, 5, 2, 6], 100));
`,
  144: `function longestAfterDelete(nums: number[]): number {
  // nums holds 0s and 1s. Delete exactly one item; the longest run of 1s left.
  return 0;
}

console.log(longestAfterDelete([1, 1, 0, 1]));
`,
  145: `function maxCardPoints(cards: number[], k: number): number {
  // Take k cards, each from the left end or the right end. The biggest total.
  return 0;
}

console.log(maxCardPoints([1, 2, 3, 4, 5, 6, 1], 3));
`,
  146: `function minSwapsGroupOnes(data: number[]): number {
  // data holds 0s and 1s. The fewest swaps of two items that put all the 1s side by side.
  return 0;
}

console.log(minSwapsGroupOnes([1, 0, 1, 0, 1]));
`,
  147: `function countAnagramWindows(text: string, word: string): number {
  // How many places in text hold a reordering of word (as neighbouring letters)?
  return 0;
}

console.log(countAnagramWindows("forxxorfxdofr", "for"));
`,
  148: `function exactlyKDistinct(nums: number[], k: number): number {
  // How many runs of neighbouring numbers hold exactly k different values?
  return 0;
}

console.log(exactlyKDistinct([1, 2, 1, 2, 3], 2));
`,
  149: `function maxSlidingWindow(nums: number[], k: number): number[] {
  // The largest number in every window of k neighbouring numbers.
  return [];
}

console.log(maxSlidingWindow([1, 3, -1, -3, 5, 3, 6, 7], 3));
`,
  150: `function longestWithKRepeats(s: string, k: number): number {
  // The length of the longest part of s where every character appears at least k times.
  return 0;
}

console.log(longestWithKRepeats("ababbc", 2));
`,
});
