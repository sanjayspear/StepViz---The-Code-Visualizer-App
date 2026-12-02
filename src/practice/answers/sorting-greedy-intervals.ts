// Worked answers (P3) for sorting-greedy-intervals. The code of each language comes from
// ./code/sorting-greedy-intervals.ts (generated from the reference solutions); these are the
// explanations and the key-line comments. Each answer is checked against the question's tests in
// tests/practice-answers.spec.ts. Python, JavaScript, TypeScript and Java only (owner, 2026-12-02): C++ and C show
// no worked answer for this topic.
import type { CodeLanguage } from '../../examples';
import type { WorkedAnswer } from './types';

const LANGUAGES: CodeLanguage[] = ['python', 'javascript', 'typescript', 'java'];

const ANSWERS: WorkedAnswer[] = [
  {
    id: 306,
    idea: 'Three simple ways to sort. Bubble sort: walk along swapping neighbours that are out of order; each pass carries the biggest number left to the end. Selection sort: find the smallest of the unsorted part and swap it to the front. Insertion sort: take each number in turn and slide it left past the bigger numbers into its place. Like sorting a hand of cards three different ways.',
    steps: ['Work on a copy, so the list you were given stays as it is.', 'Bubble: for each pass, swap a[j] and a[j + 1] when they are out of order; each pass can stop one place earlier.', 'Selection: for each position i, find the smallest from i on and swap it into i.', 'Insertion: for each i, keep a[i], move the bigger numbers before it one place right, and put it in the gap.'],
    keyLines: [
      { match: 'if a\\[j\\] > a\\[j \\+ 1\\]|if \\(a\\[j\\] > a\\[j \\+ 1\\]\\)', say: 'out of order: swap the two neighbours' },
      { match: 'smallest = j', say: 'a smaller number further on' },
      { match: 'a\\[j \\+ 1\\] = a\\[j\\]', say: 'move the bigger number one place right to make room' },
    ],
    traps: ['An empty list and a single number are already sorted.', 'Equal numbers must all be kept.', 'The rule forbids the language\'s own sorting.'],
    speed: 'O(n²) time for all three; insertion sort is fast on a list that is nearly sorted.',
  },
  {
    id: 307,
    idea: 'There are only three possible values, so no comparing is needed: count how many 0s, 1s and 2s there are, then write that many of each in order. Like sorting coins by counting each kind and stacking them in piles.',
    steps: ['Make three counters, all 0.', 'For each number, add 1 to its counter.', 'Write counts[0] zeros, then counts[1] ones, then counts[2] twos.'],
    keyLines: [
      { match: 'counts\\[x\\] \\+= 1|counts\\[x\\]\\+\\+', say: 'the number itself picks its counter' },
    ],
    traps: ['A value can be missing: its count is 0.', 'The rule forbids the language\'s own sorting and counting tools.'],
    speed: 'O(n) time: two passes, no comparisons.',
  },
  {
    id: 308,
    idea: 'Put the meetings in order of start time. Then any clash must be between neighbours: a meeting that starts before the one before it has ended. Like checking a diary: put the appointments in order and look for one that starts before the last has finished.',
    steps: ['Sort the meetings by start time.', 'For each meeting after the first: if it starts before the previous one ends, return false.', 'No clash found: return true.'],
    keyLines: [{ match: 'meetings\\[i\\]\\[0\\] < meetings\\[i - 1\\]\\[1\\]|m\\[i\\]\\[0\\] < m\\[i - 1\\]\\[1\\]', say: 'starts before the previous meeting has ended: a clash' }],
    traps: ['One meeting ending at 10 and the next starting at 10 is fine.', 'No meetings, or one, is always fine.'],
    speed: 'O(n log n) time, for the sorting.',
  },
  {
    id: 309,
    idea: 'Sort the children by greed and the cookies by size. Go through the cookies from the smallest: if it is big enough for the least greedy child still waiting, that child takes it; otherwise this cookie is too small for everyone left, so skip it. Like handing out shoes: give each person the smallest pair that fits.',
    steps: ['Sort both lists.', 'child = 0 (the least greedy child waiting).', 'For each cookie, smallest first: if it satisfies that child, move on to the next child.', 'Return how many children were satisfied.'],
    keyLines: [{ match: 'c >= greed\\[child\\]|size >= g\\[child\\]|size >= greed\\[child\\]', say: 'big enough for the least greedy child left: give it to them' }],
    traps: ['Each child gets at most one cookie.', 'There can be more cookies than children, or fewer.'],
    speed: 'O(n log n + m log m) time, for the sorting.',
  },
  {
    id: 310,
    idea: 'A list of 0 or 1 numbers is already sorted. Otherwise cut it in half, sort each half the same way, then merge: compare the fronts of the two sorted halves and take the smaller each time, then add whatever is left over. Like sorting a big pile of exam papers by splitting it among friends and merging their sorted piles.',
    steps: ['0 or 1 numbers: return a copy.', 'Split at the middle and sort both halves (calling yourself).', 'Merge: while both halves have numbers, take the smaller front number.', 'Add what is left of either half.'],
    keyLines: [
      { match: 'if a\\[i\\] <= b\\[j\\]|a\\[i\\] <= b\\[j\\] \\?|if \\(a\\[i\\] <= b\\[j\\]\\)', say: 'the smaller front number goes next (on a tie, the left one, so equal numbers keep their order)' },
    ],
    traps: ['Add the leftovers of both halves after the loop.', 'The rule forbids the language\'s own sorting.'],
    speed: 'O(n log n) time; O(n) extra space for the halves.',
  },
  {
    id: 311,
    idea: 'Pick a pivot (here the middle number). Everything smaller goes to its left and everything bigger to its right; then sort each side the same way. Like a teacher lining up a class: everyone shorter than one pupil stands left, taller stands right, then each side repeats.',
    steps: ['0 or 1 numbers: already sorted.', 'Pick the middle number as the pivot.', 'Split into numbers smaller than, equal to and bigger than the pivot.', 'Sort the smaller and bigger parts (calling yourself) and join the three.'],
    keyLines: [
      { match: 'return quick_sort\\(smaller\\)|return \\[...quickSort\\(smaller\\)', say: 'smaller ones sorted, then the pivot(s), then bigger ones sorted', langs: ['python', 'javascript'] },
      { match: 'if \\(i <= j\\) \\{', say: 'a[i] is not smaller and a[j] is not bigger than the pivot: swap them', langs: ['java'] },
    ],
    traps: ['Keep every copy of the pivot (the "equal" part).', 'A bad pivot every time makes it O(n²).', 'The rule forbids the language\'s own sorting.'],
    speed: 'O(n log n) time on average, O(n²) at worst.',
    notes: { java: 'This answer sorts in place (Hoare\'s way): i moves right past smaller numbers, j moves left past bigger ones, and out-of-place pairs are swapped until they meet; then both parts are sorted.' },
  },
  {
    id: 312,
    idea: 'Keep the k biggest numbers seen so far in a min-heap (it always hands out its smallest). Add each number; when there are more than k, drop the smallest. At the end the smallest of the k biggest is the kth largest. Like a top-k leaderboard where the lowest score drops off when someone better arrives.',
    steps: ['Start with an empty min-heap.', 'For each number: push it.', 'If the heap holds more than k numbers, take its smallest out.', 'Return the smallest in the heap.'],
    keyLines: [
      { match: 'if len\\(heap\\) > k|if \\(heap.size\\(\\) > k\\)', say: 'too many: drop the smallest, so the k biggest stay', langs: ['python', 'java'] },
      { match: 'sort\\(\\(a, b\\) => b - a\\)\\[k - 1\\]', say: 'biggest first, so the kth largest is at position k - 1', langs: ['javascript'] },
    ],
    traps: ['Equal numbers count separately: [3, 3] with k = 2 gives 3.', 'k = 1 is the biggest number.'],
    speed: 'O(n log k) time with the heap.',
    notes: { javascript: 'JavaScript has no built-in heap, so this answer sorts a copy from biggest to smallest and takes position k - 1: O(n log n).', java: 'PriorityQueue is Java\'s min-heap: poll() takes out the smallest and peek() looks at it.' },
  },
  {
    id: 313,
    idea: 'Sort the intervals by start. Then go through them: an interval that starts no later than the end of the last merged one overlaps it, so stretch that end; otherwise it begins a new merged interval. Like joining strips of tape on a ruler that overlap.',
    steps: ['Sort the intervals by start.', 'For each one: if it starts at or before the end of the last merged interval, stretch that end to the bigger of the two ends.', 'Otherwise add it as a new merged interval.', 'Return the merged intervals.'],
    keyLines: [{ match: 'start <= out\\[-1\\]\\[1\\]|start <= out\\[out.length - 1\\]\\[1\\]|iv\\[0\\] <= out\\[count - 1\\]\\[1\\]', say: 'it starts before the last one ends: they overlap, so join them' }],
    traps: ['Intervals that only touch ([1, 4] and [4, 5]) are merged.', 'An interval can lie wholly inside another: keep the bigger end.'],
    speed: 'O(n log n) time, for the sorting.',
    notes: { java: 'Java arrays can\'t grow, so the merged rows go into an array as long as the input, and firstRows(...) keeps the ones used.' },
  },
  {
    id: 314,
    idea: 'The list is already sorted, so it falls into three parts: intervals that end before the new one starts (copy them), intervals that overlap it (melt them into it: smallest start, biggest end), and intervals after it (copy them). Like slotting a new booking into a calendar and joining it with any bookings it touches.',
    steps: ['Copy the intervals that end before the new one starts.', 'While an interval starts no later than the new one\'s end: widen the new one to cover it.', 'Add the widened new interval.', 'Copy the rest.'],
    keyLines: [
      { match: 'intervals\\[i\\]\\[1\\] < start', say: 'ends before the new one starts: no overlap' },
      { match: 'start = min\\(start|start = Math.min\\(start', say: 'overlaps: the new interval swallows this one' },
    ],
    traps: ['The new interval can go first, last, or into an empty list.', 'Touching intervals ([1, 2] and [2, 3]) are merged.'],
    speed: 'O(n) time: one pass, no sorting.',
  },
  {
    id: 315,
    idea: 'Keep as many intervals as possible, and removing the fewest follows. Sort by end time and always keep the interval that ends first among those that fit: finishing early leaves the most room for the rest. Any interval that starts before the last kept one ends is removed. Like booking the most talks into one room by always picking the one that ends soonest.',
    steps: ['Sort the intervals by end.', 'lastEnd starts below every value.', 'For each interval: if it starts at or after lastEnd, keep it (lastEnd = its end).', 'Otherwise count it as removed; return the count.'],
    keyLines: [{ match: 'if start >= last_end|if \\(start >= lastEnd\\)|if \\(iv\\[0\\] >= lastEnd\\)', say: 'fits after the last one kept: keep it' }],
    traps: ['Sort by end, not by start: one long early interval can block many short ones.', 'Touching intervals don\'t overlap.'],
    speed: 'O(n log n) time, for the sorting.',
  },
  {
    id: 316,
    idea: 'Only the moments when meetings start and end matter, not which meeting is which. Sort the starts and the ends separately. At each start, first free the rooms of meetings that have already ended, then take a room. The most rooms in use at once is the answer. Like counting how many tables a restaurant needs at its busiest moment.',
    steps: ['Sort the start times and the end times separately.', 'For each start: while the earliest end not yet counted is at or before it, free a room.', 'Take a room for this meeting.', 'Keep the most rooms in use at any time.'],
    keyLines: [
      { match: 'ends\\[j\\] <= s', say: 'a meeting has ended by now: its room is free again' },
      { match: 'best = max\\(best, rooms\\)|best = Math.max\\(best, rooms\\)', say: 'the busiest moment so far' },
    ],
    traps: ['A meeting ending at 10 frees its room for one starting at 10.', 'No meetings need 0 rooms.'],
    speed: 'O(n log n) time, for the sorting.',
  },
  {
    id: 317,
    idea: 'The same idea as meeting rooms: sort the arrivals and departures separately and walk through them in time order. An arrival before (or at) the next departure needs one more platform; otherwise a train leaves first and frees one. Keep the most platforms in use. Like counting the busiest moment at a bus stop.',
    steps: ['Sort the arrivals and the departures.', 'If the next arrival is at or before the next departure, a platform is taken.', 'Otherwise the next departure frees one.', 'Keep the most platforms in use at once.'],
    keyLines: [{ match: 'if arr\\[i\\] <= dep\\[j\\]|if \\(arr\\[i\\] <= dep\\[j\\]\\)|if \\(arrivals\\[i\\] <= departures\\[j\\]\\)', say: 'a train arrives before the next one leaves: one more platform' }],
    traps: ['A train arriving at the same minute another leaves still needs its own platform (<=).', 'The times only need sorting, not pairing up.'],
    speed: 'O(n log n) time, for the sorting.',
    notes: { java: 'Arrays.sort changes the two arrays given to the method.' },
  },
  {
    id: 318,
    idea: 'If all the gas is less than all the cost, no start works. Otherwise drive from station 0; whenever the tank drops below 0 at station i, none of the stations from the start up to i can be the start (each would arrive there with even less), so start again just after i. Like a road trip where a breakdown tells you to begin after that stretch.',
    steps: ['If the total gas is less than the total cost, return -1.', 'start = 0, tank = 0.', 'At each station, add its gas minus its cost to the tank.', 'If the tank is below 0: start = the next station, tank = 0. Return start.'],
    keyLines: [
      { match: 'start = i \\+ 1', say: 'no station up to here can be the start: try the next one' },
    ],
    traps: ['When the totals allow it, the last start found always works.', 'One station is enough if its gas covers its cost.'],
    speed: 'O(n) time: one pass.',
  },
  {
    id: 319,
    idea: 'The task that appears most (m times) decides the shape: its m runs need n gaps between them, giving m - 1 blocks of n + 1 slots, plus a last row holding the k tasks that also appear m times. Other tasks fill the gaps. If there are more tasks than slots, no idling is needed and the answer is just the number of tasks. Like a coach planning laps so the same runner always gets a rest.',
    steps: ['Count how often each task appears.', 'm = the biggest count; k = how many tasks have it.', 'The slots needed: (m - 1) × (n + 1) + k.', 'Return the bigger of that and the number of tasks.'],
    keyLines: [{ match: '\\(m - 1\\) \\* \\(n \\+ 1\\) \\+ k', say: 'm - 1 blocks of n + 1 slots, plus the last row' }],
    traps: ['n = 0 means no waiting: the answer is the number of tasks.', 'Several tasks can share the biggest count.'],
    speed: 'O(t) time for t tasks.',
  },
  {
    id: 320,
    idea: 'Compare two numbers by the two ways of joining them: put a before b when a + b (as text) is bigger than b + a. Sorting with that rule puts the numbers in the best order. Join them; if the result starts with "0", every number was 0, so the answer is "0". Like arranging number cards on a table so the number reads as big as possible.',
    steps: ['Turn every number into text.', 'Sort with the rule: a goes first when a + b > b + a.', 'Join the texts.', 'If the result starts with "0", return "0".'],
    keyLines: [
      { match: 'if a \\+ b > b \\+ a|b \\+ a > a \\+ b|\\(b \\+ a\\).compareTo\\(a \\+ b\\)', say: 'a goes first if joining it in front makes the bigger number' },
      { match: '"0" if joined|\\? "0" : joined', say: 'all zeros: "000" is just "0"' },
    ],
    traps: ['Sorting the texts the usual way fails: "30" would go before "3".', '[0, 0] gives "0", not "00".'],
    speed: 'O(n log n) comparisons, each joining two numbers.',
  },
];

export const SORTING_GREEDY_INTERVALS_ANSWERS: WorkedAnswer[] = ANSWERS.map((a) => ({ ...a, languages: LANGUAGES }));
