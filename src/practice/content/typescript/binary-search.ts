// Practice, TypeScript: Binary search (Q171-Q190). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/binary-search.solutions.ts.
import { fromJs } from './shared';
import { BINARY_SEARCH_JS } from '../javascript/binary-search';

export const BINARY_SEARCH_TS = fromJs(BINARY_SEARCH_JS, {
  171: `function binarySearch(nums: number[], target: number): number {
  // nums is sorted. The position of target, or -1, using binary search.
  return 0;
}

console.log(binarySearch([-1, 0, 3, 5, 9, 12], 9));
`,
  172: `function searchInsert(nums: number[], target: number): number {
  // nums is sorted. The position of target, or where it would go to keep nums sorted.
  return 0;
}

console.log(searchInsert([1, 3, 5, 6], 2));
`,
  173: `function countOccurrences(nums: number[], target: number): number {
  // nums is sorted. How many times target appears, in O(log n) (two binary searches).
  return 0;
}

console.log(countOccurrences([1, 2, 2, 2, 3], 2));
`,
  174: `function floorSqrt(n: number): number {
  // The largest whole r with r * r <= n (n is 0 or more), using binary search.
  return 0;
}

console.log(floorSqrt(8));
`,
  175: `function isPerfectSquare(n: number): boolean {
  // true if n (1 or more) is some whole number times itself. Without Math.sqrt().
  return false;
}

console.log(isPerfectSquare(16));
`,
  176: `function guessNumber(n: number, guess: (x: number) => number): number {
  // A number from 1 to n is hidden. guess(x) returns 0 if x is right,
  // -1 if the hidden number is lower than x, and 1 if it is higher. Find it.
  return 0;
}

function guess(x: number): number {
  // A stand-in for trying it out: the hidden number here is 6.
  return x === 6 ? 0 : 6 < x ? -1 : 1;
}

console.log(guessNumber(10, guess));
`,
  177: `function firstBadVersion(n: number, isBad: (v: number) => boolean): number {
  // Versions 1 to n; from some version on, every version is bad.
  // isBad(v) says whether version v is bad. Return the first bad one, with few calls.
  return 0;
}

function isBad(v: number): boolean {
  // A stand-in for trying it out: versions 4 and later are bad.
  return v >= 4;
}

console.log(firstBadVersion(5, isBad));
`,
  178: `function nextLetter(letters: string[], target: string): string {
  // letters is sorted. The smallest letter bigger than target; if there is none, letters[0].
  return "";
}

console.log(nextLetter(["c", "f", "j"], "c"));
`,
  179: `function searchRange(nums: number[], target: number): number[] {
  // nums is sorted. [first position, last position] of target, or [-1, -1], in O(log n).
  return [];
}

console.log(searchRange([5, 7, 7, 8, 8, 10], 8));
`,
  180: `function findPeak(nums: number[]): number {
  // A position whose value is bigger than its neighbours (outside the array counts as -infinity).
  // Neighbouring values are never equal. Any peak is fine; aim for O(log n).
  return 0;
}

console.log(findPeak([1, 2, 3, 1]));
`,
  181: `function searchRotated(nums: number[], target: number): number {
  // nums was sorted (all different), then turned around some point. Position of target, or -1, in O(log n).
  return 0;
}

console.log(searchRotated([4, 5, 6, 7, 0, 1, 2], 0));
`,
  182: `function findMinRotated(nums: number[]): number {
  // nums was sorted (all different), then turned around some point. Its smallest value, in O(log n).
  return 0;
}

console.log(findMinRotated([3, 4, 5, 1, 2]));
`,
  183: `function searchMatrix(matrix: number[][], target: number): boolean {
  // Every row is sorted left to right and every column top to bottom. true if target is there.
  return false;
}

console.log(searchMatrix([[1, 4], [2, 5]], 5));
`,
  184: `function singleInSorted(nums: number[]): number {
  // nums is sorted; every value appears twice except one. Find it in O(log n).
  return 0;
}

console.log(singleInSorted([1, 1, 2, 3, 3, 4, 4, 8, 8]));
`,
  185: `function minEatingSpeed(piles: number[], h: number): number {
  // Eat at k bananas an hour (one pile at a time; a smaller pile still takes the whole hour).
  // The smallest k that finishes all piles within h hours.
  return 0;
}

console.log(minEatingSpeed([3, 6, 7, 11], 8));
`,
  186: `function shipWithinDays(weights: number[], days: number): number {
  // Packages go in order, one ship load per day. The smallest ship capacity that ships them all in days.
  return 0;
}

console.log(shipWithinDays([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5));
`,
  187: `function kthSmallestMatrix(matrix: number[][], k: number): number {
  // Rows and columns are sorted. The kth smallest value (counting repeats).
  return 0;
}

console.log(kthSmallestMatrix([[1, 5, 9], [10, 11, 13], [12, 13, 15]], 8));
`,
  188: `function searchUnknown(reader: Reader, target: number): number {
  // A sorted array of unknown length: reader.get(i) gives item i, or 2147483647 past the end.
  // The position of target, or -1.
  return 0;
}

class Reader {
  // A stand-in for trying it out.
  data: number[];

  constructor(data: number[]) {
    this.data = data;
  }

  get(i: number): number {
    return i >= 0 && i < this.data.length ? this.data[i] : 2147483647;
  }
}

console.log(searchUnknown(new Reader([-1, 0, 3, 5, 9, 12]), 9));
`,
  189: `function splitArray(nums: number[], k: number): number {
  // Cut nums into k non-empty runs of neighbours. Make the largest run sum as small as possible.
  return 0;
}

console.log(splitArray([7, 2, 5, 10, 8], 2));
`,
  190: `function medianSorted(a: number[], b: number[]): number {
  // a and b are sorted. The median of all their numbers together, in O(log(m + n)).
  return 0;
}

console.log(medianSorted([1, 2], [3, 4]));
`,
});
