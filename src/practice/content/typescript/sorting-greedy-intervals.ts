// Practice, TypeScript: Sorting, greedy & intervals (Q306-Q320). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/sorting-greedy-intervals.solutions.ts.
import { fromJs } from './shared';
import { SORTING_GREEDY_INTERVALS_JS } from '../javascript/sorting-greedy-intervals';

export const SORTING_GREEDY_INTERVALS_TS = fromJs(SORTING_GREEDY_INTERVALS_JS, {
  306: `function bubbleSort(nums: number[]): number[] {
  // Swap neighbours that are in the wrong order, pass after pass. Return the sorted array.
  return [];
}

function selectionSort(nums: number[]): number[] {
  // Pick the smallest of the unsorted part and put it next in line.
  return [];
}

function insertionSort(nums: number[]): number[] {
  // Take each number and slide it left into its place among the sorted ones.
  return [];
}

console.log(bubbleSort([5, 2, 4, 1]), selectionSort([5, 2, 4, 1]), insertionSort([5, 2, 4, 1]));
`,
  307: `function sortByCounting(nums: number[]): number[] {
  // nums holds only 0s, 1s and 2s. Count each, then build the sorted array.
  return [];
}

console.log(sortByCounting([2, 0, 2, 1, 1, 0]));
`,
  308: `function canAttendAll(meetings: number[][]): boolean {
  // Each meeting is [start, end]. true if no two overlap (one may start when another ends).
  return false;
}

console.log(canAttendAll([[0, 30], [5, 10], [15, 20]]));
`,
  309: `function contentChildren(greed: number[], cookies: number[]): number {
  // Child i is happy with a cookie of size >= greed[i]; each child gets at most one cookie.
  // The most children you can make happy.
  return 0;
}

console.log(contentChildren([1, 2, 3], [1, 1]));
`,
  310: `function mergeSort(nums: number[]): number[] {
  // Split in half, sort each half the same way, then merge them. Return a sorted array.
  return [];
}

console.log(mergeSort([5, 2, 4, 6, 1, 3]));
`,
  311: `function quickSort(nums: number[]): number[] {
  // Pick a pivot, put smaller numbers on its left and bigger ones on its right,
  // and sort both sides the same way. Return a sorted array.
  return [];
}

console.log(quickSort([5, 2, 4, 6, 1, 3]));
`,
  312: `function kthLargest(nums: number[], k: number): number {
  // The kth largest number (k = 1 is the largest; repeated numbers count separately).
  return 0;
}

console.log(kthLargest([3, 2, 1, 5, 6, 4], 2));
`,
  313: `function mergeIntervals(intervals: number[][]): number[][] {
  // Merge all intervals that overlap (touching counts), sorted by start.
  return [];
}

console.log(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]]));
`,
  314: `function insertInterval(intervals: number[][], interval: number[]): number[][] {
  // intervals are sorted and do not overlap. Add interval, merging where needed; keep them sorted.
  return [];
}

console.log(insertInterval([[1, 3], [6, 9]], [2, 5]));
`,
  315: `function eraseOverlap(intervals: number[][]): number {
  // The fewest intervals to remove so the rest do not overlap (touching is fine).
  return 0;
}

console.log(eraseOverlap([[1, 2], [2, 3], [3, 4], [1, 3]]));
`,
  316: `function minMeetingRooms(meetings: number[][]): number {
  // Each meeting is [start, end]. The fewest rooms so no two meetings share a room at the same time
  // (a room is free again the moment a meeting ends).
  return 0;
}

console.log(minMeetingRooms([[0, 30], [5, 10], [15, 20]]));
`,
  317: `function minPlatforms(arrivals: number[], departures: number[]): number {
  // Train i arrives at arrivals[i] and leaves at departures[i] (times like 930 for 9:30).
  // A train arriving at the very minute another leaves still needs its own platform.
  // The fewest platforms the station needs.
  return 0;
}

console.log(minPlatforms([900, 940, 950, 1100, 1500, 1800], [910, 1200, 1120, 1130, 1900, 2000]));
`,
  318: `function canCompleteCircuit(gas: number[], cost: number[]): number {
  // Station i gives gas[i]; driving from i to i + 1 (wrapping round) uses cost[i].
  // The station to start from to drive all the way round with an empty tank at first, or -1.
  return 0;
}

console.log(canCompleteCircuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]));
`,
  319: `function leastInterval(tasks: string[], n: number): number {
  // Each task takes one time unit. The same task needs at least n units between two runs
  // (the CPU may stay idle). The fewest units to finish everything.
  return 0;
}

console.log(leastInterval(["A", "A", "A", "B", "B", "B"], 2));
`,
  320: `function largestNumber(nums: number[]): string {
  // Arrange the numbers (0 or more) side by side to make the largest number. Return it as text.
  return "";
}

console.log(largestNumber([3, 30, 34, 5, 9]));
`,
});
