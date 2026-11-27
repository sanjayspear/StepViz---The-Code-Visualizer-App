// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in sorting-greedy-intervals, per language. The explanations are hand-written in ../sorting-greedy-intervals.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  306: {
    code: {
      python: `def bubble_sort(nums):
    a = nums[:]
    for end in range(len(a) - 1, 0, -1):
        for j in range(end):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
    return a


def selection_sort(nums):
    a = nums[:]
    for i in range(len(a)):
        smallest = i
        for j in range(i + 1, len(a)):
            if a[j] < a[smallest]:
                smallest = j
        a[i], a[smallest] = a[smallest], a[i]
    return a


def insertion_sort(nums):
    a = nums[:]
    for i in range(1, len(a)):
        x = a[i]
        j = i - 1
        while j >= 0 and a[j] > x:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = x
    return a`,
      javascript: `function bubbleSort(nums) {
  const a = [...nums];
  for (let end = a.length - 1; end > 0; end--) {
    for (let j = 0; j < end; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
  }
  return a;
}

function selectionSort(nums) {
  const a = [...nums];
  for (let i = 0; i < a.length; i++) {
    let smallest = i;
    for (let j = i + 1; j < a.length; j++) if (a[j] < a[smallest]) smallest = j;
    [a[i], a[smallest]] = [a[smallest], a[i]];
  }
  return a;
}

function insertionSort(nums) {
  const a = [...nums];
  for (let i = 1; i < a.length; i++) {
    const x = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > x) {
      a[j + 1] = a[j];
      j--;
    }
    a[j + 1] = x;
  }
  return a;
}`,
      java: `static int[] copy(int[] a) {
    int[] out = new int[a.length];
    for (int i = 0; i < a.length; i++) out[i] = a[i];
    return out;
}

static int[] bubbleSort(int[] nums) {
    int[] a = copy(nums);
    for (int end = a.length - 1; end > 0; end--) {
        for (int j = 0; j < end; j++) {
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
            }
        }
    }
    return a;
}

static int[] selectionSort(int[] nums) {
    int[] a = copy(nums);
    for (int i = 0; i < a.length; i++) {
        int smallest = i;
        for (int j = i + 1; j < a.length; j++) {
            if (a[j] < a[smallest]) smallest = j;
        }
        int t = a[i];
        a[i] = a[smallest];
        a[smallest] = t;
    }
    return a;
}

static int[] insertionSort(int[] nums) {
    int[] a = copy(nums);
    for (int i = 1; i < a.length; i++) {
        int x = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }
    return a;
}`,
      cpp: `vector<int> bubbleSort(vector<int> nums) {
    int n = nums.size();
    for (int pass = 0; pass < n; pass++) {
        for (int i = 0; i + 1 < n - pass; i++) {
            if (nums[i] > nums[i + 1]) {
                int t = nums[i];
                nums[i] = nums[i + 1];
                nums[i + 1] = t;
            }
        }
    }
    return nums;
}

vector<int> selectionSort(vector<int> nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        int small = i;
        for (int j = i + 1; j < n; j++) {
            if (nums[j] < nums[small]) small = j;
        }
        int t = nums[i];
        nums[i] = nums[small];
        nums[small] = t;
    }
    return nums;
}

vector<int> insertionSort(vector<int> nums) {
    for (int i = 1; i < nums.size(); i++) {
        int x = nums[i];
        int j = i - 1;
        while (j >= 0 && nums[j] > x) {
            nums[j + 1] = nums[j];
            j--;
        }
        nums[j + 1] = x;
    }
    return nums;
}`,
    },
    includes: {
      cpp: ["#include <queue>"],
    },
  },
  307: {
    code: {
      python: `def sort_by_counting(nums):
    counts = [0, 0, 0]
    for x in nums:
        counts[x] += 1
    return [0] * counts[0] + [1] * counts[1] + [2] * counts[2]`,
      javascript: `function sortByCounting(nums) {
  const counts = [0, 0, 0];
  for (const x of nums) counts[x]++;
  return [...new Array(counts[0]).fill(0), ...new Array(counts[1]).fill(1), ...new Array(counts[2]).fill(2)];
}`,
      java: `static int[] sortByCounting(int[] nums) {
    int[] counts = new int[3];
    for (int x : nums) counts[x]++;
    int[] out = new int[nums.length];
    int w = 0;
    for (int v = 0; v < 3; v++) {
        for (int k = 0; k < counts[v]; k++) {
            out[w] = v;
            w++;
        }
    }
    return out;
}`,
      cpp: `vector<int> sortByCounting(vector<int>& nums) {
    vector<int> counts(3, 0);
    for (int x : nums) counts[x]++;
    vector<int> out;
    for (int v = 0; v < 3; v++) {
        for (int i = 0; i < counts[v]; i++) out.push_back(v);
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <queue>"],
    },
  },
  308: {
    code: {
      python: `def can_attend_all(meetings):
    meetings = sorted(meetings)
    for i in range(1, len(meetings)):
        if meetings[i][0] < meetings[i - 1][1]:
            return False
    return True`,
      javascript: `function canAttendAll(meetings) {
  const m = meetings.slice().sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < m.length; i++) if (m[i][0] < m[i - 1][1]) return false;
  return true;
}`,
      java: `static boolean canAttendAll(int[][] meetings) {
    Arrays.sort(meetings, (a, b) -> a[0] - b[0]);
    for (int i = 1; i < meetings.length; i++) {
        if (meetings[i][0] < meetings[i - 1][1]) return false;
    }
    return true;
}`,
      cpp: `bool canAttendAll(vector<vector<int>> meetings) {
    sort(meetings.begin(), meetings.end());
    for (int i = 1; i < meetings.size(); i++) {
        if (meetings[i][0] < meetings[i - 1][1]) return false;
    }
    return true;
}`,
    },
  },
  309: {
    code: {
      python: `def content_children(greed, cookies):
    greed, cookies = sorted(greed), sorted(cookies)
    child = 0
    for c in cookies:
        if child < len(greed) and c >= greed[child]:
            child += 1
    return child`,
      javascript: `function contentChildren(greed, cookies) {
  const g = greed.slice().sort((a, b) => a - b);
  const c = cookies.slice().sort((a, b) => a - b);
  let child = 0;
  for (const size of c) if (child < g.length && size >= g[child]) child++;
  return child;
}`,
      java: `static int contentChildren(int[] greed, int[] cookies) {
    Arrays.sort(greed);
    Arrays.sort(cookies);
    int child = 0;
    for (int size : cookies) {
        if (child < greed.length && size >= greed[child]) child++;
    }
    return child;
}`,
      cpp: `int contentChildren(vector<int> greed, vector<int> cookies) {
    sort(greed.begin(), greed.end());
    sort(cookies.begin(), cookies.end());
    int child = 0;
    for (int c : cookies) {
        if (child < greed.size() && c >= greed[child]) child++;
    }
    return child;
}`,
      c: `void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int x = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }
}

int contentChildren(int greed[], int greedSize, int cookies[], int cookiesSize) {
    insertionSort(greed, greedSize);
    insertionSort(cookies, cookiesSize);
    int child = 0;
    for (int i = 0; i < cookiesSize; i++) {
        if (child < greedSize && cookies[i] >= greed[child]) child++;
    }
    return child;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  310: {
    code: {
      python: `def merge_sort(nums):
    if len(nums) <= 1:
        return nums[:]
    mid = len(nums) // 2
    a, b = merge_sort(nums[:mid]), merge_sort(nums[mid:])
    out = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    return out + a[i:] + b[j:]`,
      javascript: `function mergeSort(nums) {
  if (nums.length <= 1) return [...nums];
  const mid = Math.floor(nums.length / 2);
  const a = mergeSort(nums.slice(0, mid));
  const b = mergeSort(nums.slice(mid));
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return [...out, ...a.slice(i), ...b.slice(j)];
}`,
      java: `static int[] mergeSort(int[] nums) {
    if (nums.length <= 1) {
        int[] same = new int[nums.length];
        for (int i = 0; i < nums.length; i++) same[i] = nums[i];
        return same;
    }
    int mid = nums.length / 2;
    int[] left = new int[mid];
    int[] right = new int[nums.length - mid];
    for (int i = 0; i < mid; i++) left[i] = nums[i];
    for (int i = mid; i < nums.length; i++) right[i - mid] = nums[i];
    int[] a = mergeSort(left);
    int[] b = mergeSort(right);
    int[] out = new int[nums.length];
    int i = 0;
    int j = 0;
    int w = 0;
    while (i < a.length && j < b.length) {
        if (a[i] <= b[j]) {
            out[w] = a[i];
            i++;
        } else {
            out[w] = b[j];
            j++;
        }
        w++;
    }
    while (i < a.length) {
        out[w] = a[i];
        i++;
        w++;
    }
    while (j < b.length) {
        out[w] = b[j];
        j++;
        w++;
    }
    return out;
}`,
      cpp: `vector<int> mergeSort(vector<int> nums) {
    if (nums.size() <= 1) return nums;
    int mid = nums.size() / 2;
    vector<int> left;
    vector<int> right;
    for (int i = 0; i < nums.size(); i++) {
        if (i < mid) left.push_back(nums[i]);
        else right.push_back(nums[i]);
    }
    left = mergeSort(left);
    right = mergeSort(right);
    vector<int> out;
    int i = 0;
    int j = 0;
    while (i < left.size() && j < right.size()) {
        if (left[i] <= right[j]) {
            out.push_back(left[i]);
            i++;
        } else {
            out.push_back(right[j]);
            j++;
        }
    }
    while (i < left.size()) {
        out.push_back(left[i]);
        i++;
    }
    while (j < right.size()) {
        out.push_back(right[j]);
        j++;
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <queue>"],
    },
  },
  311: {
    code: {
      python: `def quick_sort(nums):
    if len(nums) <= 1:
        return nums[:]
    pivot = nums[len(nums) // 2]
    smaller = [x for x in nums if x < pivot]
    equal = [x for x in nums if x == pivot]
    bigger = [x for x in nums if x > pivot]
    return quick_sort(smaller) + equal + quick_sort(bigger)`,
      javascript: `function quickSort(nums) {
  if (nums.length <= 1) return [...nums];
  const pivot = nums[Math.floor(nums.length / 2)];
  const smaller = nums.filter((x) => x < pivot);
  const equal = nums.filter((x) => x === pivot);
  const bigger = nums.filter((x) => x > pivot);
  return [...quickSort(smaller), ...equal, ...quickSort(bigger)];
}`,
      java: `static int[] copy(int[] a) {
    int[] out = new int[a.length];
    for (int i = 0; i < a.length; i++) out[i] = a[i];
    return out;
}

static void quick(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[(lo + hi) / 2];
    int i = lo;
    int j = hi;
    while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
            i++;
            j--;
        }
    }
    quick(a, lo, j);
    quick(a, i, hi);
}

static int[] quickSort(int[] nums) {
    int[] a = copy(nums);
    quick(a, 0, a.length - 1);
    return a;
}`,
      cpp: `void quick(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int pivot = a[(lo + hi) / 2];
    int i = lo;
    int j = hi;
    while (i <= j) {
        while (a[i] < pivot) i++;
        while (a[j] > pivot) j--;
        if (i <= j) {
            int t = a[i];
            a[i] = a[j];
            a[j] = t;
            i++;
            j--;
        }
    }
    quick(a, lo, j);
    quick(a, i, hi);
}

vector<int> quickSort(vector<int> nums) {
    quick(nums, 0, nums.size() - 1);
    return nums;
}`,
    },
    includes: {
      cpp: ["#include <queue>"],
    },
  },
  312: {
    code: {
      python: `def kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
      javascript: `function kthLargest(nums, k) {
  return nums.slice().sort((a, b) => b - a)[k - 1];
}`,
      java: `static int kthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,
      cpp: `int kthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap;
    for (int x : nums) {
        heap.push(x);
        if (heap.size() > k) heap.pop();
    }
    return heap.top();
}`,
      c: `void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int x = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }
}

int kthLargest(int nums[], int n, int k) {
    int a[n];
    for (int i = 0; i < n; i++) a[i] = nums[i];
    insertionSort(a, n);
    return a[n - k];
}`,
    },
    includes: {
      python: ["import heapq"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  313: {
    code: {
      python: `def merge_intervals(intervals):
    out = []
    for start, end in sorted(intervals):
        if out and start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
      javascript: `function mergeIntervals(intervals) {
  const out = [];
  for (const [start, end] of intervals.slice().sort((a, b) => a[0] - b[0])) {
    if (out.length && start <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], end);
    else out.push([start, end]);
  }
  return out;
}`,
      java: `static int[][] firstRows(int[][] rows, int count) {
    int[][] out = new int[count][];
    for (int i = 0; i < count; i++) out[i] = rows[i];
    return out;
}

static int[][] mergeIntervals(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
    int[][] out = new int[intervals.length][];
    int count = 0;
    for (int[] iv : intervals) {
        if (count > 0 && iv[0] <= out[count - 1][1]) {
            out[count - 1][1] = Math.max(out[count - 1][1], iv[1]);
        } else {
            out[count] = new int[] {iv[0], iv[1]};
            count++;
        }
    }
    return firstRows(out, count);
}`,
      cpp: `vector<vector<int>> mergeIntervals(vector<vector<int>> intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> out;
    for (int i = 0; i < intervals.size(); i++) {
        vector<int> iv = intervals[i];
        if (!out.empty() && iv[0] <= out.back()[1]) out.back()[1] = max(out.back()[1], iv[1]);
        else out.push_back(iv);
    }
    return out;
}`,
    },
  },
  314: {
    code: {
      python: `def insert_interval(intervals, new):
    out = []
    start, end = new
    i = 0
    while i < len(intervals) and intervals[i][1] < start:
        out.append(intervals[i])
        i += 1
    while i < len(intervals) and intervals[i][0] <= end:
        start = min(start, intervals[i][0])
        end = max(end, intervals[i][1])
        i += 1
    out.append([start, end])
    return out + intervals[i:]`,
      javascript: `function insertInterval(intervals, interval) {
  const out = [];
  let [start, end] = interval;
  let i = 0;
  while (i < intervals.length && intervals[i][1] < start) out.push(intervals[i++]);
  while (i < intervals.length && intervals[i][0] <= end) {
    start = Math.min(start, intervals[i][0]);
    end = Math.max(end, intervals[i][1]);
    i++;
  }
  out.push([start, end]);
  return [...out, ...intervals.slice(i)];
}`,
      java: `static int[][] firstRows(int[][] rows, int count) {
    int[][] out = new int[count][];
    for (int i = 0; i < count; i++) out[i] = rows[i];
    return out;
}

static int[][] insertInterval(int[][] intervals, int[] interval) {
    int[][] out = new int[intervals.length + 1][];
    int count = 0;
    int start = interval[0];
    int end = interval[1];
    int i = 0;
    while (i < intervals.length && intervals[i][1] < start) {
        out[count] = intervals[i];
        count++;
        i++;
    }
    while (i < intervals.length && intervals[i][0] <= end) {
        start = Math.min(start, intervals[i][0]);
        end = Math.max(end, intervals[i][1]);
        i++;
    }
    out[count] = new int[] {start, end};
    count++;
    while (i < intervals.length) {
        out[count] = intervals[i];
        count++;
        i++;
    }
    return firstRows(out, count);
}`,
      cpp: `vector<vector<int>> insertInterval(vector<vector<int>> intervals, vector<int> interval) {
    vector<vector<int>> out;
    int i = 0;
    int n = intervals.size();
    while (i < n && intervals[i][1] < interval[0]) {
        out.push_back(intervals[i]);
        i++;
    }
    while (i < n && intervals[i][0] <= interval[1]) {
        interval[0] = min(interval[0], intervals[i][0]);
        interval[1] = max(interval[1], intervals[i][1]);
        i++;
    }
    out.push_back(interval);
    while (i < n) {
        out.push_back(intervals[i]);
        i++;
    }
    return out;
}`,
    },
  },
  315: {
    code: {
      python: `def erase_overlap(intervals):
    removed = 0
    last_end = float("-inf")
    for start, end in sorted(intervals, key=lambda x: x[1]):
        if start >= last_end:
            last_end = end
        else:
            removed += 1
    return removed`,
      javascript: `function eraseOverlap(intervals) {
  let removed = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of intervals.slice().sort((a, b) => a[1] - b[1])) {
    if (start >= lastEnd) lastEnd = end;
    else removed++;
  }
  return removed;
}`,
      java: `static int eraseOverlap(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> a[1] - b[1]);
    int removed = 0;
    int lastEnd = Integer.MIN_VALUE;
    for (int[] iv : intervals) {
        if (iv[0] >= lastEnd) lastEnd = iv[1];
        else removed++;
    }
    return removed;
}`,
      cpp: `int eraseOverlap(vector<vector<int>> intervals) {
    sort(intervals.begin(), intervals.end(), [](vector<int> a, vector<int> b) { return a[1] < b[1]; });
    int removed = 0;
    bool any = false;
    int end = 0;
    for (int i = 0; i < intervals.size(); i++) {
        if (any && intervals[i][0] < end) {
            removed++;
        } else {
            end = intervals[i][1];
            any = true;
        }
    }
    return removed;
}`,
    },
  },
  316: {
    code: {
      python: `def min_meeting_rooms(meetings):
    starts = sorted(m[0] for m in meetings)
    ends = sorted(m[1] for m in meetings)
    rooms = best = 0
    j = 0
    for s in starts:
        while j < len(ends) and ends[j] <= s:
            j += 1
            rooms -= 1
        rooms += 1
        best = max(best, rooms)
    return best`,
      javascript: `function minMeetingRooms(meetings) {
  const starts = meetings.map((m) => m[0]).sort((a, b) => a - b);
  const ends = meetings.map((m) => m[1]).sort((a, b) => a - b);
  let rooms = 0;
  let best = 0;
  let j = 0;
  for (const s of starts) {
    while (j < ends.length && ends[j] <= s) {
      j++;
      rooms--;
    }
    rooms++;
    best = Math.max(best, rooms);
  }
  return best;
}`,
      java: `static int minMeetingRooms(int[][] meetings) {
    int n = meetings.length;
    int[] starts = new int[n];
    int[] ends = new int[n];
    for (int i = 0; i < n; i++) {
        starts[i] = meetings[i][0];
        ends[i] = meetings[i][1];
    }
    Arrays.sort(starts);
    Arrays.sort(ends);
    int rooms = 0;
    int best = 0;
    int j = 0;
    for (int s : starts) {
        while (j < n && ends[j] <= s) {
            j++;
            rooms--;
        }
        rooms++;
        best = Math.max(best, rooms);
    }
    return best;
}`,
      cpp: `int minMeetingRooms(vector<vector<int>> meetings) {
    vector<int> starts;
    vector<int> ends;
    for (int i = 0; i < meetings.size(); i++) {
        starts.push_back(meetings[i][0]);
        ends.push_back(meetings[i][1]);
    }
    sort(starts.begin(), starts.end());
    sort(ends.begin(), ends.end());
    int rooms = 0;
    int best = 0;
    int j = 0;
    for (int i = 0; i < starts.size(); i++) {
        while (j < ends.size() && ends[j] <= starts[i]) {
            j++;
            rooms--;
        }
        rooms++;
        best = max(best, rooms);
    }
    return best;
}`,
    },
  },
  317: {
    code: {
      python: `def min_platforms(arrivals, departures):
    arr, dep = sorted(arrivals), sorted(departures)
    i = j = 0
    used = best = 0
    while i < len(arr):
        if arr[i] <= dep[j]:
            used += 1
            best = max(best, used)
            i += 1
        else:
            used -= 1
            j += 1
    return best`,
      javascript: `function minPlatforms(arrivals, departures) {
  const arr = arrivals.slice().sort((a, b) => a - b);
  const dep = departures.slice().sort((a, b) => a - b);
  let i = 0;
  let j = 0;
  let used = 0;
  let best = 0;
  while (i < arr.length) {
    if (arr[i] <= dep[j]) {
      used++;
      best = Math.max(best, used);
      i++;
    } else {
      used--;
      j++;
    }
  }
  return best;
}`,
      java: `static int minPlatforms(int[] arrivals, int[] departures) {
    Arrays.sort(arrivals);
    Arrays.sort(departures);
    int i = 0;
    int j = 0;
    int used = 0;
    int best = 0;
    while (i < arrivals.length) {
        if (arrivals[i] <= departures[j]) {
            used++;
            best = Math.max(best, used);
            i++;
        } else {
            used--;
            j++;
        }
    }
    return best;
}`,
      cpp: `int minPlatforms(vector<int> arrivals, vector<int> departures) {
    sort(arrivals.begin(), arrivals.end());
    sort(departures.begin(), departures.end());
    int platforms = 0;
    int best = 0;
    int j = 0;
    for (int i = 0; i < arrivals.size(); i++) {
        while (j < departures.size() && departures[j] < arrivals[i]) {
            j++;
            platforms--;
        }
        platforms++;
        best = max(best, platforms);
    }
    return best;
}`,
      c: `void insertionSort(int a[], int n) {
    for (int i = 1; i < n; i++) {
        int x = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }
}

int minPlatforms(int arrivals[], int arrivalsSize, int departures[], int departuresSize) {
    insertionSort(arrivals, arrivalsSize);
    insertionSort(departures, departuresSize);
    int platforms = 0;
    int best = 0;
    int j = 0;
    for (int i = 0; i < arrivalsSize; i++) {
        while (j < departuresSize && departures[j] < arrivals[i]) {
            j++;
            platforms--;
        }
        platforms++;
        if (platforms > best) best = platforms;
    }
    return best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  318: {
    code: {
      python: `def can_complete_circuit(gas, cost):
    if sum(gas) < sum(cost):
        return -1
    start, tank = 0, 0
    for i in range(len(gas)):
        tank += gas[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start`,
      javascript: `function canCompleteCircuit(gas, cost) {
  const total = (xs) => xs.reduce((a, b) => a + b, 0);
  if (total(gas) < total(cost)) return -1;
  let start = 0;
  let tank = 0;
  for (let i = 0; i < gas.length; i++) {
    tank += gas[i] - cost[i];
    if (tank < 0) {
      start = i + 1;
      tank = 0;
    }
  }
  return start;
}`,
      java: `static int canCompleteCircuit(int[] gas, int[] cost) {
    int total = 0;
    for (int i = 0; i < gas.length; i++) total += gas[i] - cost[i];
    if (total < 0) return -1;
    int start = 0;
    int tank = 0;
    for (int i = 0; i < gas.length; i++) {
        tank += gas[i] - cost[i];
        if (tank < 0) {
            start = i + 1;
            tank = 0;
        }
    }
    return start;
}`,
      cpp: `int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
    int total = 0;
    int tank = 0;
    int start = 0;
    for (int i = 0; i < gas.size(); i++) {
        int d = gas[i] - cost[i];
        total += d;
        tank += d;
        if (tank < 0) {
            start = i + 1;
            tank = 0;
        }
    }
    return total < 0 ? -1 : start;
}`,
      c: `int canCompleteCircuit(int gas[], int gasSize, int cost[], int costSize) {
    int total = 0;
    int tank = 0;
    int start = 0;
    for (int i = 0; i < gasSize; i++) {
        int d = gas[i] - cost[i];
        total += d;
        tank += d;
        if (tank < 0) {
            start = i + 1;
            tank = 0;
        }
    }
    return total < 0 ? -1 : start;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  319: {
    code: {
      python: `def least_interval(tasks, n):
    counts = {}
    for t in tasks:
        counts[t] = counts.get(t, 0) + 1
    m = max(counts.values())
    k = sum(1 for c in counts.values() if c == m)
    return max(len(tasks), (m - 1) * (n + 1) + k)`,
      javascript: `function leastInterval(tasks, n) {
  const counts = new Map();
  for (const t of tasks) counts.set(t, (counts.get(t) ?? 0) + 1);
  const m = Math.max(...counts.values());
  const k = [...counts.values()].filter((c) => c === m).length;
  return Math.max(tasks.length, (m - 1) * (n + 1) + k);
}`,
      java: `static int leastInterval(char[] tasks, int n) {
    int[] counts = new int[26];
    for (char t : tasks) counts[t - 'A']++;
    int m = 0;
    for (int c : counts) m = Math.max(m, c);
    int k = 0;
    for (int c : counts) {
        if (c == m) k++;
    }
    return Math.max(tasks.length, (m - 1) * (n + 1) + k);
}`,
      cpp: `int leastInterval(vector<char>& tasks, int n) {
    vector<int> counts(26, 0);
    for (char t : tasks) counts[t - 'A']++;
    int m = 0;
    for (int c : counts) m = max(m, c);
    int k = 0;
    for (int c : counts) {
        if (c == m) k++;
    }
    int frame = (m - 1) * (n + 1) + k;
    return max(frame, (int) tasks.size());
}`,
      c: `int leastInterval(char tasks[], int count, int n) {
    int counts[26];
    for (int i = 0; i < 26; i++) counts[i] = 0;
    for (int i = 0; i < count; i++) counts[tasks[i] - 'A']++;
    int m = 0;
    for (int i = 0; i < 26; i++) {
        if (counts[i] > m) m = counts[i];
    }
    int k = 0;
    for (int i = 0; i < 26; i++) {
        if (counts[i] == m) k++;
    }
    int frame = (m - 1) * (n + 1) + k;
    return frame > count ? frame : count;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  320: {
    code: {
      python: `def largest_number(nums):
    texts = [str(x) for x in nums]
    def order(a, b):
        if a + b > b + a:
            return -1
        if a + b < b + a:
            return 1
        return 0
    texts.sort(key=cmp_to_key(order))
    joined = "".join(texts)
    return "0" if joined.startswith("0") else joined`,
      javascript: `function largestNumber(nums) {
  const texts = nums.map(String).sort((a, b) => (b + a > a + b ? 1 : b + a < a + b ? -1 : 0));
  const joined = texts.join("");
  return joined.startsWith("0") ? "0" : joined;
}`,
      java: `static String largestNumber(int[] nums) {
    List<String> texts = new ArrayList<>();
    for (int x : nums) texts.add("" + x);
    texts.sort((a, b) -> (b + a).compareTo(a + b));
    String joined = String.join("", texts);
    return joined.startsWith("0") ? "0" : joined;
}`,
      cpp: `string largestNumber(vector<int>& nums) {
    vector<string> parts;
    for (int x : nums) parts.push_back(to_string(x));
    sort(parts.begin(), parts.end(), [](string a, string b) { return a + b > b + a; });
    string out = "";
    for (string p : parts) out += p;
    if (!out.empty() && out[0] == '0') return "0";
    return out;
}`,
    },
    includes: {
      python: ["from functools import cmp_to_key"],
    },
  },
};
