// Practice, TypeScript: Hash maps & sets (Q86-Q110). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/hash-maps-sets.solutions.ts.
import { fromJs } from './shared';
import { HASH_MAPS_SETS_JS } from '../javascript/hash-maps-sets';

export const HASH_MAPS_SETS_TS = fromJs(HASH_MAPS_SETS_JS, {
  86: `function twoSum(nums: number[], target: number): number[] {
  // The positions [i, j] (i < j) of the two numbers that add up to target (there is exactly one pair).
  return [];
}

console.log(twoSum([2, 7, 11, 15], 9));
`,
  87: `function containsDuplicate(nums: number[]): boolean {
  // true if any value appears at least twice.
  return false;
}

console.log(containsDuplicate([1, 2, 3, 1]));
`,
  88: `function elementFrequency(nums: number[]): Map<number, number> {
  // A dictionary: each value -> how many times it appears.
  return new Map();
}

console.log(elementFrequency([1, 2, 2, 3, 3, 3]));
`,
  89: `function mostFrequent(nums: number[]): number {
  // The value that appears most often; if several tie, the smallest of them.
  return 0;
}

console.log(mostFrequent([1, 3, 2, 3, 1, 3]));
`,
  90: `function appearOnce(nums: number[]): number[] {
  // The values that appear exactly once, in the order they appear.
  return [];
}

console.log(appearOnce([4, 3, 2, 7, 8, 2, 3, 1]));
`,
  91: `function sameElements(a: number[], b: number[]): boolean {
  // true if a and b hold the same values the same number of times, in any order.
  return false;
}

console.log(sameElements([1, 2, 3], [3, 2, 1]));
`,
  92: `function commonInThree(a: number[], b: number[], c: number[]): number[] {
  // a, b and c are sorted. The values found in all three, each once, in increasing order.
  return [];
}

console.log(commonInThree([1, 5, 10, 20, 40, 80], [6, 7, 20, 80, 100], [3, 4, 15, 20, 30, 70, 80, 120]));
`,
  93: `function isIsomorphic(s: string, t: string): boolean {
  // true if each letter of s can be replaced (always by the same letter, no two letters
  // by the same one) to make t.
  return false;
}

console.log(isIsomorphic("egg", "add"));
`,
  94: `function wordPattern(pattern: string, s: string): boolean {
  // true if the words of s follow the pattern: same letter = same word, different letter = different word.
  return false;
}

console.log(wordPattern("abba", "dog cat cat dog"));
`,
  95: `function canConstruct(note: string, magazine: string): boolean {
  // true if the letters of magazine (each used once) are enough to write note.
  return false;
}

console.log(canConstruct("aa", "aab"));
`,
  96: `function isHappy(n: number): boolean {
  // Replace n by the sum of the squares of its digits again and again.
  // true if this reaches 1, false if it loops forever.
  return false;
}

console.log(isHappy(19));
`,
  97: `function nearbyDuplicate(nums: number[], k: number): boolean {
  // true if two equal values sit at most k positions apart.
  return false;
}

console.log(nearbyDuplicate([1, 2, 3, 1], 3));
`,
  98: `function topKFrequent(nums: number[], k: number): number[] {
  // The k values that appear most often (in any order).
  return [];
}

console.log(topKFrequent([1, 1, 1, 2, 2, 3], 2));
`,
  99: `function frequencySort(s: string): string {
  // Sort the characters by how often they appear, most often first.
  // Characters with the same count go in alphabetical (character code) order.
  return "";
}

console.log(frequencySort("tree"));
`,
  100: `function subarraySumCount(nums: number[], k: number): number {
  // How many runs of neighbouring items add up to exactly k?
  return 0;
}

console.log(subarraySumCount([1, 1, 1], 2));
`,
  101: `function longestZeroSum(nums: number[]): number {
  // The length of the longest run of neighbouring items that adds up to 0 (0 if none).
  return 0;
}

console.log(longestZeroSum([15, -2, 2, -8, 1, 7, 10, 23]));
`,
  102: `function longestEqual01(nums: number[]): number {
  // nums holds 0s and 1s. The length of the longest run with as many 0s as 1s.
  return 0;
}

console.log(longestEqual01([0, 1, 0]));
`,
  103: `function pairsWithDifference(nums: number[], k: number): number {
  // How many different pairs of values (a, b) with b - a == k are in nums? (k is 0 or more.)
  return 0;
}

console.log(pairsWithDifference([3, 1, 4, 1, 5], 2));
`,
  104: `function pairsDivisibleByK(nums: number[], k: number): number {
  // How many pairs of positions i < j have (nums[i] + nums[j]) divisible by k?
  return 0;
}

console.log(pairsDivisibleByK([2, 2, 1, 7, 5, 3], 4));
`,
  105: `function validSudoku(board: string[][]): boolean {
  // board is 9 rows of 9 cells, each "1"-"9" or "." for empty.
  // true if no row, column or 3x3 box holds the same digit twice.
  return false;
}

const empty = Array.from({ length: 9 }, () => new Array(9).fill("."));
console.log(validSudoku(empty));
`,
  106: `function fourSumCount(a: number[], b: number[], c: number[], d: number[]): number {
  // How many ways to pick one number from each array so the four add up to 0?
  return 0;
}

console.log(fourSumCount([1, 2], [-2, -1], [-1, 2], [0, 2]));
`,
  107: `class MyHashMap {
  // A hash map built from scratch, without Map, Set or an object used as a map.
  // Declare each field you use, with its type (TypeScript needs this), like: buckets: [number, number][][] = [];
  constructor() {
  }

  put(key: number, value: number): void {
    // Store value for key (replace an old value).
  }

  get(key: number): number {
    // The value for key, or -1 if there is none.
    return 0;
  }

  remove(key: number): void {
    // Forget key (if it is there).
  }
}

const m = new MyHashMap();
m.put(1, 1);
console.log(m.get(1), m.get(3));
`,
  108: `class LRUCache {
  // Holds at most capacity keys; when full, putting a new key removes the least recently used one.
  // Declare each field you use, with its type (TypeScript needs this), like: capacity: number;
  constructor(capacity: number) {
  }

  get(key: number): number {
    // The value for key (and key becomes the most recently used), or -1.
    return 0;
  }

  put(key: number, value: number): void {
    // Store value for key (key becomes the most recently used).
  }
}

const c = new LRUCache(2);
c.put(1, 1);
console.log(c.get(1));
`,
  109: `function groupShifted(strings: string[]): string[][] {
  // Group the words that are shifts of each other ("abc" -> "bcd": every letter one further,
  // z wraps round to a). A array of groups, in any order.
  return [];
}

console.log(groupShifted(["abc", "bcd", "acef", "xyz", "az", "ba", "a", "z"]));
`,
  110: `function firstMissingPositive(nums: number[]): number {
  // The smallest positive whole number that is not in nums, in O(n) time and O(1) extra space.
  return 0;
}

console.log(firstMissingPositive([3, 4, -1, 1]));
`,
});
