// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in arrays-matrices, per language. The explanations are hand-written in ../arrays-matrices.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  56: {
    code: {
      python: `def find_min_max(nums):
    smallest = largest = nums[0]
    for x in nums:
        if x < smallest:
            smallest = x
        if x > largest:
            largest = x
    return smallest, largest`,
      javascript: `function findMinMax(nums) {
  let smallest = nums[0];
  let largest = nums[0];
  for (const x of nums) {
    if (x < smallest) smallest = x;
    if (x > largest) largest = x;
  }
  return [smallest, largest];
}`,
      java: `static int[] findMinMax(int[] nums) {
    int smallest = nums[0];
    int largest = nums[0];
    for (int x : nums) {
        if (x < smallest) smallest = x;
        if (x > largest) largest = x;
    }
    return new int[] {smallest, largest};
}`,
      cpp: `vector<int> findMinMax(vector<int>& nums) {
    int smallest = nums[0];
    int largest = nums[0];
    for (int x : nums) {
        if (x < smallest) smallest = x;
        if (x > largest) largest = x;
    }
    vector<int> out;
    out.push_back(smallest);
    out.push_back(largest);
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  57: {
    code: {
      python: `def second_largest(nums):
    first = second = None
    for x in nums:
        if first is None or x > first:
            if first is not None:
                second = first
            first = x
        elif x != first and (second is None or x > second):
            second = x
    return second`,
      javascript: `function secondLargest(nums) {
  let first = null;
  let second = null;
  for (const x of nums) {
    if (first === null || x > first) {
      second = first;
      first = x;
    } else if (x !== first && (second === null || x > second)) {
      second = x;
    }
  }
  return second;
}`,
      java: `static Integer secondLargest(int[] nums) {
    Integer first = null;
    Integer second = null;
    for (int x : nums) {
        if (first == null || x > first) {
            second = first;
            first = x;
        } else if (x != first && (second == null || x > second)) {
            second = x;
        }
    }
    return second;
}`,
      cpp: `int secondLargest(vector<int>& nums) {
    int first = -1;
    int second = -1;
    for (int x : nums) {
        if (x > first) {
            second = first;
            first = x;
        } else if (x != first && x > second) {
            second = x;
        }
    }
    return second;
}`,
      c: `int secondLargest(int nums[], int n) {
    bool hasFirst = false;
    bool hasSecond = false;
    int first = 0;
    int second = 0;
    for (int i = 0; i < n; i++) {
        int x = nums[i];
        if (!hasFirst || x > first) {
            if (hasFirst) {
                second = first;
                hasSecond = true;
            }
            first = x;
            hasFirst = true;
        } else if (x != first && (!hasSecond || x > second)) {
            second = x;
            hasSecond = true;
        }
    }
    return hasSecond ? second : -1;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  58: {
    code: {
      python: `def reverse_in_place(nums):
    i, j = 0, len(nums) - 1
    while i < j:
        nums[i], nums[j] = nums[j], nums[i]
        i += 1
        j -= 1`,
      javascript: `function reverseInPlace(nums) {
  let i = 0;
  let j = nums.length - 1;
  while (i < j) {
    [nums[i], nums[j]] = [nums[j], nums[i]];
    i++;
    j--;
  }
}`,
      java: `static void flip(int[] a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
        i++;
        j--;
    }
}

static void reverseInPlace(int[] nums) {
    flip(nums, 0, nums.length - 1);
}`,
      cpp: `void flip(vector<int>& a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
        i++;
        j--;
    }
}

void reverseInPlace(vector<int>& nums) {
    flip(nums, 0, nums.size() - 1);
}`,
      c: `void reverseInPlace(int nums[], int n) {
    int i = 0;
    int j = n - 1;
    while (i < j) {
        int t = nums[i];
        nums[i] = nums[j];
        nums[j] = t;
        i++;
        j--;
    }
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  59: {
    code: {
      python: `def is_sorted(nums):
    for i in range(1, len(nums)):
        if nums[i] < nums[i - 1]:
            return False
    return True`,
      javascript: `function isSorted(nums) {
  for (let i = 1; i < nums.length; i++) if (nums[i - 1] > nums[i]) return false;
  return true;
}`,
      java: `static boolean isSorted(int[] nums) {
    for (int i = 1; i < nums.length; i++) {
        if (nums[i - 1] > nums[i]) return false;
    }
    return true;
}`,
      cpp: `bool isSorted(vector<int>& nums) {
    for (int i = 1; i < nums.size(); i++) {
        if (nums[i - 1] > nums[i]) return false;
    }
    return true;
}`,
      c: `bool isSorted(int nums[], int n) {
    for (int i = 1; i < n; i++) {
        if (nums[i - 1] > nums[i]) return false;
    }
    return true;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  60: {
    code: {
      python: `def remove_duplicates_sorted(nums):
    if not nums:
        return 0
    k = 1
    for i in range(1, len(nums)):
        if nums[i] != nums[k - 1]:
            nums[k] = nums[i]
            k += 1
    return k`,
      javascript: `function removeDuplicatesSorted(nums) {
  if (nums.length === 0) return 0;
  let k = 1;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[k - 1]) nums[k++] = nums[i];
  }
  return k;
}`,
      java: `static int removeDuplicatesSorted(int[] nums) {
    if (nums.length == 0) return 0;
    int k = 1;
    for (int i = 1; i < nums.length; i++) {
        if (nums[i] != nums[k - 1]) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
      cpp: `int removeDuplicatesSorted(vector<int>& nums) {
    if (nums.empty()) return 0;
    int k = 1;
    for (int i = 1; i < nums.size(); i++) {
        if (nums[i] != nums[k - 1]) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
      c: `int removeDuplicatesSorted(int nums[], int n) {
    if (n == 0) return 0;
    int k = 1;
    for (int i = 1; i < n; i++) {
        if (nums[i] != nums[k - 1]) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  61: {
    code: {
      python: `def move_zeros(nums):
    w = 0
    for x in nums:
        if x != 0:
            nums[w] = x
            w += 1
    for i in range(w, len(nums)):
        nums[i] = 0`,
      javascript: `function moveZeros(nums) {
  let w = 0;
  for (const x of nums) if (x !== 0) nums[w++] = x;
  while (w < nums.length) nums[w++] = 0;
}`,
      java: `static void moveZeros(int[] nums) {
    int w = 0;
    for (int x : nums) {
        if (x != 0) {
            nums[w] = x;
            w++;
        }
    }
    while (w < nums.length) {
        nums[w] = 0;
        w++;
    }
}`,
      cpp: `void moveZeros(vector<int>& nums) {
    int w = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] != 0) {
            nums[w] = nums[i];
            w++;
        }
    }
    while (w < nums.size()) {
        nums[w] = 0;
        w++;
    }
}`,
      c: `void moveZeros(int nums[], int n) {
    int w = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] != 0) {
            nums[w] = nums[i];
            w++;
        }
    }
    while (w < n) {
        nums[w] = 0;
        w++;
    }
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  62: {
    code: {
      python: `def rotate_right(nums, k):
    if not nums:
        return
    k %= len(nums)
    def rev(i, j):
        while i < j:
            nums[i], nums[j] = nums[j], nums[i]
            i += 1
            j -= 1
    rev(0, len(nums) - 1)
    rev(0, k - 1)
    rev(k, len(nums) - 1)`,
      javascript: `function rotateRight(nums, k) {
  const n = nums.length;
  if (n === 0) return;
  k %= n;
  const flip = (i, j) => {
    while (i < j) {
      [nums[i], nums[j]] = [nums[j], nums[i]];
      i++;
      j--;
    }
  };
  flip(0, n - 1);
  flip(0, k - 1);
  flip(k, n - 1);
}`,
      java: `static void flip(int[] a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
        i++;
        j--;
    }
}

static void rotateRight(int[] nums, int k) {
    int n = nums.length;
    if (n == 0) return;
    k %= n;
    flip(nums, 0, n - 1);
    flip(nums, 0, k - 1);
    flip(nums, k, n - 1);
}`,
      cpp: `void flip(vector<int>& a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
        i++;
        j--;
    }
}

void rotateRight(vector<int>& nums, int k) {
    int n = nums.size();
    if (n == 0) return;
    k %= n;
    flip(nums, 0, n - 1);
    flip(nums, 0, k - 1);
    flip(nums, k, n - 1);
}`,
      c: `void reversePart(int nums[], int i, int j) {
    while (i < j) {
        int t = nums[i];
        nums[i] = nums[j];
        nums[j] = t;
        i++;
        j--;
    }
}

void rotateRight(int nums[], int n, int k) {
    if (n == 0) return;
    k = k % n;
    reversePart(nums, 0, n - 1);
    reversePart(nums, 0, k - 1);
    reversePart(nums, k, n - 1);
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  63: {
    code: {
      python: `def missing_number(nums):
    n = len(nums)
    return n * (n + 1) // 2 - sum(nums)`,
      javascript: `function missingNumber(nums) {
  const n = nums.length;
  let total = (n * (n + 1)) / 2;
  for (const x of nums) total -= x;
  return total;
}`,
      java: `static int missingNumber(int[] nums) {
    int n = nums.length;
    int total = n * (n + 1) / 2;
    for (int x : nums) total -= x;
    return total;
}`,
      cpp: `int missingNumber(vector<int>& nums) {
    int n = nums.size();
    int total = n * (n + 1) / 2;
    for (int x : nums) total -= x;
    return total;
}`,
      c: `int missingNumber(int nums[], int n) {
    int total = n * (n + 1) / 2;
    for (int i = 0; i < n; i++) total -= nums[i];
    return total;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  64: {
    code: {
      python: `def single_number(nums):
    result = 0
    for x in nums:
        result ^= x
    return result`,
      javascript: `function singleNumber(nums) {
  let x = 0;
  for (const v of nums) x ^= v;
  return x;
}`,
      java: `static int singleNumber(int[] nums) {
    int x = 0;
    for (int v : nums) x ^= v;
    return x;
}`,
      cpp: `int singleNumber(vector<int>& nums) {
    int x = 0;
    for (int v : nums) x ^= v;
    return x;
}`,
      c: `int singleNumber(int nums[], int n) {
    int x = 0;
    for (int i = 0; i < n; i++) x ^= nums[i];
    return x;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  65: {
    code: {
      python: `def find_duplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return x
        seen.add(x)`,
      javascript: `function findDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return x;
    seen.add(x);
  }
}`,
      java: `static int findDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (seen.contains(x)) return x;
        seen.add(x);
    }
    return -1;
}`,
      cpp: `int findDuplicate(vector<int>& nums) {
    set<int> seen;
    for (int x : nums) {
        if (seen.count(x)) return x;
        seen.insert(x);
    }
    return -1;
}`,
      c: `int findDuplicate(int nums[], int n) {
    bool seen[n + 1];
    for (int i = 0; i <= n; i++) seen[i] = false;
    for (int i = 0; i < n; i++) {
        if (seen[nums[i]]) return nums[i];
        seen[nums[i]] = true;
    }
    return -1;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  66: {
    code: {
      python: `def merge_sorted(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out`,
      javascript: `function mergeSorted(a, b) {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
      java: `static int[] mergeSorted(int[] a, int[] b) {
    int[] out = new int[a.length + b.length];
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
      cpp: `vector<int> mergeSorted(vector<int>& a, vector<int>& b) {
    vector<int> out;
    int i = 0;
    int j = 0;
    while (i < a.size() && j < b.size()) {
        if (a[i] <= b[j]) {
            out.push_back(a[i]);
            i++;
        } else {
            out.push_back(b[j]);
            j++;
        }
    }
    while (i < a.size()) {
        out.push_back(a[i]);
        i++;
    }
    while (j < b.size()) {
        out.push_back(b[j]);
        j++;
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  67: {
    code: {
      python: `def intersection(a, b):
    in_a = set(a)
    found = []
    for x in b:
        if x in in_a and x not in found:
            found.append(x)
    return found`,
      javascript: `function intersection(a, b) {
  const inA = new Set(a);
  const found = new Set();
  for (const x of b) if (inA.has(x)) found.add(x);
  return [...found];
}`,
      java: `static List<Integer> intersection(int[] a, int[] b) {
    Set<Integer> inA = new HashSet<>();
    for (int x : a) inA.add(x);
    Set<Integer> found = new LinkedHashSet<>();
    for (int x : b) {
        if (inA.contains(x)) found.add(x);
    }
    return new ArrayList<>(found);
}`,
      cpp: `vector<int> intersection(vector<int>& a, vector<int>& b) {
    set<int> inA;
    for (int x : a) inA.insert(x);
    set<int> added;
    vector<int> out;
    for (int x : b) {
        if (inA.count(x) && !added.count(x)) {
            added.insert(x);
            out.push_back(x);
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  68: {
    code: {
      python: `def union(a, b):
    out = []
    seen = set()
    for x in a + b:
        if x not in seen:
            seen.add(x)
            out.append(x)
    return out`,
      javascript: `function union(a, b) {
  return [...new Set([...a, ...b])];
}`,
      java: `static List<Integer> union(int[] a, int[] b) {
    Set<Integer> all = new LinkedHashSet<>();
    for (int x : a) all.add(x);
    for (int x : b) all.add(x);
    return new ArrayList<>(all);
}`,
      cpp: `vector<int> unionOf(vector<int>& a, vector<int>& b) {
    set<int> added;
    vector<int> out;
    for (int x : a) {
        if (!added.count(x)) {
            added.insert(x);
            out.push_back(x);
        }
    }
    for (int x : b) {
        if (!added.count(x)) {
            added.insert(x);
            out.push_back(x);
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  69: {
    code: {
      python: `def plus_one(digits):
    digits = digits[:]
    for i in range(len(digits) - 1, -1, -1):
        if digits[i] < 9:
            digits[i] += 1
            return digits
        digits[i] = 0
    return [1] + digits`,
      javascript: `function plusOne(digits) {
  const out = [...digits];
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i] < 9) {
      out[i]++;
      return out;
    }
    out[i] = 0;
  }
  return [1, ...out];
}`,
      java: `static int[] plusOne(int[] digits) {
    int[] out = new int[digits.length];
    for (int i = 0; i < digits.length; i++) out[i] = digits[i];
    for (int i = out.length - 1; i >= 0; i--) {
        if (out[i] < 9) {
            out[i]++;
            return out;
        }
        out[i] = 0;
    }
    int[] bigger = new int[out.length + 1];
    bigger[0] = 1;
    return bigger;
}`,
      cpp: `vector<int> plusOne(vector<int>& digits) {
    vector<int> out = digits;
    for (int i = out.size() - 1; i >= 0; i--) {
        if (out[i] < 9) {
            out[i]++;
            return out;
        }
        out[i] = 0;
    }
    out.insert(out.begin(), 1);
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  70: {
    code: {
      python: `def majority_element(nums):
    candidate, count = None, 0
    for x in nums:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate`,
      javascript: `function majorityElement(nums) {
  let candidate = null;
  let count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}`,
      java: `static int majorityElement(int[] nums) {
    int candidate = 0;
    int count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += x == candidate ? 1 : -1;
    }
    return candidate;
}`,
      cpp: `int majorityElement(vector<int>& nums) {
    int candidate = 0;
    int count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += x == candidate ? 1 : -1;
    }
    return candidate;
}`,
      c: `int majorityElement(int nums[], int n) {
    int candidate = 0;
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (count == 0) candidate = nums[i];
        count += nums[i] == candidate ? 1 : -1;
    }
    return candidate;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  71: {
    code: {
      python: `def max_profit(prices):
    cheapest = float("inf")
    best = 0
    for p in prices:
        cheapest = min(cheapest, p)
        best = max(best, p - cheapest)
    return best`,
      javascript: `function maxProfit(prices) {
  let cheapest = Infinity;
  let best = 0;
  for (const p of prices) {
    cheapest = Math.min(cheapest, p);
    best = Math.max(best, p - cheapest);
  }
  return best;
}`,
      java: `static int maxProfit(int[] prices) {
    int cheapest = Integer.MAX_VALUE;
    int best = 0;
    for (int p : prices) {
        cheapest = Math.min(cheapest, p);
        best = Math.max(best, p - cheapest);
    }
    return best;
}`,
      cpp: `int maxProfit(vector<int>& prices) {
    int cheapest = INT_MAX;
    int best = 0;
    for (int p : prices) {
        cheapest = min(cheapest, p);
        best = max(best, p - cheapest);
    }
    return best;
}`,
      c: `int maxProfit(int prices[], int n) {
    int lowest = INT_MAX;
    int best = 0;
    for (int i = 0; i < n; i++) {
        if (prices[i] < lowest) lowest = prices[i];
        if (prices[i] - lowest > best) best = prices[i] - lowest;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  72: {
    code: {
      python: `def max_profit_many(prices):
    total = 0
    for i in range(1, len(prices)):
        if prices[i] > prices[i - 1]:
            total += prices[i] - prices[i - 1]
    return total`,
      javascript: `function maxProfitMany(prices) {
  let total = 0;
  for (let i = 1; i < prices.length; i++) if (prices[i] > prices[i - 1]) total += prices[i] - prices[i - 1];
  return total;
}`,
      java: `static int maxProfitMany(int[] prices) {
    int total = 0;
    for (int i = 1; i < prices.length; i++) {
        if (prices[i] > prices[i - 1]) total += prices[i] - prices[i - 1];
    }
    return total;
}`,
      cpp: `int maxProfitMany(vector<int>& prices) {
    int total = 0;
    for (int i = 1; i < prices.size(); i++) {
        if (prices[i] > prices[i - 1]) total += prices[i] - prices[i - 1];
    }
    return total;
}`,
      c: `int maxProfitMany(int prices[], int n) {
    int total = 0;
    for (int i = 1; i < n; i++) {
        if (prices[i] > prices[i - 1]) total += prices[i] - prices[i - 1];
    }
    return total;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  73: {
    code: {
      python: `def max_subarray(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best`,
      javascript: `function maxSubarray(nums) {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
      java: `static int maxSubarray(int[] nums) {
    int current = nums[0];
    int best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        current = Math.max(nums[i], current + nums[i]);
        best = Math.max(best, current);
    }
    return best;
}`,
      cpp: `int maxSubarray(vector<int>& nums) {
    int current = nums[0];
    int best = nums[0];
    for (int i = 1; i < nums.size(); i++) {
        current = max(nums[i], current + nums[i]);
        best = max(best, current);
    }
    return best;
}`,
      c: `int maxSubarray(int nums[], int n) {
    int current = nums[0];
    int best = nums[0];
    for (int i = 1; i < n; i++) {
        current = current + nums[i] > nums[i] ? current + nums[i] : nums[i];
        if (current > best) best = current;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  74: {
    code: {
      python: `def product_except_self(nums):
    n = len(nums)
    answer = [1] * n
    left = 1
    for i in range(n):
        answer[i] = left
        left *= nums[i]
    right = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= right
        right *= nums[i]
    return answer`,
      javascript: `function productExceptSelf(nums) {
  const n = nums.length;
  const out = new Array(n).fill(1);
  let left = 1;
  for (let i = 0; i < n; i++) {
    out[i] = left;
    left *= nums[i];
  }
  let right = 1;
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= right;
    right *= nums[i];
  }
  return out;
}`,
      java: `static int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] out = new int[n];
    int left = 1;
    for (int i = 0; i < n; i++) {
        out[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= right;
        right *= nums[i];
    }
    return out;
}`,
      cpp: `vector<int> productExceptSelf(vector<int>& nums) {
    int n = nums.size();
    vector<int> out(n, 1);
    int left = 1;
    for (int i = 0; i < n; i++) {
        out[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= right;
        right *= nums[i];
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  75: {
    code: {
      python: `def majority_third(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    return [x for x, c in counts.items() if c > len(nums) // 3]`,
      javascript: `function majorityThird(nums) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  const out = [];
  for (const [x, c] of counts) if (c > Math.floor(nums.length / 3)) out.push(x);
  return out;
}`,
      java: `static List<Integer> majorityThird(int[] nums) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : nums) counts.put(x, counts.getOrDefault(x, 0) + 1);
    List<Integer> out = new ArrayList<>();
    for (int x : counts.keySet()) {
        if (counts.get(x) > nums.length / 3) out.add(x);
    }
    return out;
}`,
      cpp: `vector<int> majorityThird(vector<int>& nums) {
    map<int, int> counts;
    for (int x : nums) counts[x]++;
    vector<int> out;
    for (auto [x, c] : counts) {
        if (c > nums.size() / 3) out.push_back(x);
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  76: {
    code: {
      python: `def pascal(n):
    rows = []
    for i in range(n):
        row = [1] * (i + 1)
        for j in range(1, i):
            row[j] = rows[-1][j - 1] + rows[-1][j]
        rows.append(row)
    return rows`,
      javascript: `function pascal(n) {
  const rows = [];
  for (let r = 0; r < n; r++) {
    const row = [1];
    for (let j = 1; j < r; j++) row.push(rows[r - 1][j - 1] + rows[r - 1][j]);
    if (r > 0) row.push(1);
    rows.push(row);
  }
  return rows;
}`,
      java: `static List<List<Integer>> pascal(int n) {
    List<List<Integer>> rows = new ArrayList<>();
    for (int r = 0; r < n; r++) {
        List<Integer> row = new ArrayList<>();
        row.add(1);
        for (int j = 1; j < r; j++) row.add(rows.get(r - 1).get(j - 1) + rows.get(r - 1).get(j));
        if (r > 0) row.add(1);
        rows.add(row);
    }
    return rows;
}`,
      cpp: `vector<vector<int>> pascal(int n) {
    vector<vector<int>> rows;
    for (int r = 0; r < n; r++) {
        vector<int> row;
        row.push_back(1);
        for (int j = 1; j < r; j++) row.push_back(rows[r - 1][j - 1] + rows[r - 1][j]);
        if (r > 0) row.push_back(1);
        rows.push_back(row);
    }
    return rows;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  77: {
    code: {
      python: `def transpose(matrix):
    return [[matrix[r][c] for r in range(len(matrix))] for c in range(len(matrix[0]))]`,
      javascript: `function transpose(matrix) {
  return matrix[0].map((_, c) => matrix.map((row) => row[c]));
}`,
      java: `static int[][] transpose(int[][] matrix) {
    int rows = matrix.length;
    int cols = matrix[0].length;
    int[][] out = new int[cols][rows];
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) out[c][r] = matrix[r][c];
    }
    return out;
}`,
      cpp: `vector<vector<int>> transpose(vector<vector<int>>& matrix) {
    int rows = matrix.size();
    int cols = matrix[0].size();
    vector<vector<int>> out(cols, vector<int>(rows, 0));
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) out[c][r] = matrix[r][c];
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  78: {
    code: {
      python: `def rotate_matrix(matrix):
    n = len(matrix)
    for r in range(n):
        for c in range(r + 1, n):
            matrix[r][c], matrix[c][r] = matrix[c][r], matrix[r][c]
    for row in matrix:
        row.reverse()`,
      javascript: `function rotateMatrix(matrix) {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
  }
  for (const row of matrix) row.reverse();
}`,
      java: `static void rotateMatrix(int[][] matrix) {
    int n = matrix.length;
    for (int r = 0; r < n; r++) {
        for (int c = r + 1; c < n; c++) {
            int t = matrix[r][c];
            matrix[r][c] = matrix[c][r];
            matrix[c][r] = t;
        }
    }
    for (int[] row : matrix) {
        for (int i = 0, j = n - 1; i < j; i++, j--) {
            int t = row[i];
            row[i] = row[j];
            row[j] = t;
        }
    }
}`,
      cpp: `void rotateMatrix(vector<vector<int>>& matrix) {
    int n = matrix.size();
    for (int r = 0; r < n; r++) {
        for (int c = r + 1; c < n; c++) {
            int t = matrix[r][c];
            matrix[r][c] = matrix[c][r];
            matrix[c][r] = t;
        }
    }
    for (int r = 0; r < n; r++) {
        int i = 0;
        int j = n - 1;
        while (i < j) {
            int t = matrix[r][i];
            matrix[r][i] = matrix[r][j];
            matrix[r][j] = t;
            i++;
            j--;
        }
    }
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  79: {
    code: {
      python: `def spiral_order(matrix):
    out = []
    if not matrix:
        return out
    top, bottom, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for c in range(left, right + 1):
            out.append(matrix[top][c])
        top += 1
        for r in range(top, bottom + 1):
            out.append(matrix[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1):
                out.append(matrix[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1):
                out.append(matrix[r][left])
            left += 1
    return out`,
      javascript: `function spiralOrder(matrix) {
  const out = [];
  if (matrix.length === 0) return out;
  let top = 0;
  let bottom = matrix.length - 1;
  let left = 0;
  let right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) out.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) out.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) out.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) out.push(matrix[r][left]);
      left++;
    }
  }
  return out;
}`,
      java: `static List<Integer> spiralOrder(int[][] matrix) {
    List<Integer> out = new ArrayList<>();
    if (matrix.length == 0) return out;
    int top = 0;
    int bottom = matrix.length - 1;
    int left = 0;
    int right = matrix[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.add(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.add(matrix[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) out.add(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) out.add(matrix[r][left]);
            left++;
        }
    }
    return out;
}`,
      cpp: `vector<int> spiralOrder(vector<vector<int>>& matrix) {
    vector<int> out;
    if (matrix.empty()) return out;
    int top = 0;
    int bottom = matrix.size() - 1;
    int left = 0;
    int right = matrix[0].size() - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.push_back(matrix[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.push_back(matrix[r][right]);
        right--;
        if (top <= bottom) {
            for (int c = right; c >= left; c--) out.push_back(matrix[bottom][c]);
            bottom--;
        }
        if (left <= right) {
            for (int r = bottom; r >= top; r--) out.push_back(matrix[r][left]);
            left++;
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  80: {
    code: {
      python: `def set_zeroes(matrix):
    rows, cols = set(), set()
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if matrix[r][c] == 0:
                rows.add(r)
                cols.add(c)
    for r in range(len(matrix)):
        for c in range(len(matrix[0])):
            if r in rows or c in cols:
                matrix[r][c] = 0`,
      javascript: `function setZeroes(matrix) {
  const rows = new Set();
  const cols = new Set();
  matrix.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v === 0) {
        rows.add(r);
        cols.add(c);
      }
    }),
  );
  matrix.forEach((row, r) => row.forEach((_, c) => {
    if (rows.has(r) || cols.has(c)) row[c] = 0;
  }));
}`,
      java: `static void setZeroes(int[][] matrix) {
    boolean[] rows = new boolean[matrix.length];
    boolean[] cols = new boolean[matrix[0].length];
    for (int r = 0; r < matrix.length; r++) {
        for (int c = 0; c < matrix[0].length; c++) {
            if (matrix[r][c] == 0) {
                rows[r] = true;
                cols[c] = true;
            }
        }
    }
    for (int r = 0; r < matrix.length; r++) {
        for (int c = 0; c < matrix[0].length; c++) {
            if (rows[r] || cols[c]) matrix[r][c] = 0;
        }
    }
}`,
      cpp: `void setZeroes(vector<vector<int>>& matrix) {
    int rows = matrix.size();
    int cols = matrix[0].size();
    vector<int> zr(rows, 0);
    vector<int> zc(cols, 0);
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (matrix[r][c] == 0) {
                zr[r] = 1;
                zc[c] = 1;
            }
        }
    }
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (zr[r] == 1 || zc[c] == 1) matrix[r][c] = 0;
        }
    }
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  81: {
    code: {
      python: `def leaders(nums):
    out = []
    biggest = None
    for x in reversed(nums):
        if biggest is None or x > biggest:
            out.append(x)
            biggest = x
    out.reverse()
    return out`,
      javascript: `function leaders(nums) {
  const out = [];
  let biggest = -Infinity;
  for (let i = nums.length - 1; i >= 0; i--) {
    if (nums[i] > biggest) {
      out.push(nums[i]);
      biggest = nums[i];
    }
  }
  return out.reverse();
}`,
      java: `static List<Integer> leaders(int[] nums) {
    List<Integer> out = new ArrayList<>();
    int biggest = Integer.MIN_VALUE;
    for (int i = nums.length - 1; i >= 0; i--) {
        if (nums[i] > biggest) {
            out.add(0, nums[i]);
            biggest = nums[i];
        }
    }
    return out;
}`,
      cpp: `vector<int> leaders(vector<int>& nums) {
    vector<int> out;
    int biggest = INT_MIN;
    for (int i = nums.size() - 1; i >= 0; i--) {
        if (nums[i] > biggest) {
            out.insert(out.begin(), nums[i]);
            biggest = nums[i];
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
    },
  },
  82: {
    code: {
      python: `def pivot_index(nums):
    total = sum(nums)
    left = 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1`,
      javascript: `function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}`,
      java: `static int pivotIndex(int[] nums) {
    int total = 0;
    for (int x : nums) total += x;
    int left = 0;
    for (int i = 0; i < nums.length; i++) {
        if (left == total - left - nums[i]) return i;
        left += nums[i];
    }
    return -1;
}`,
      cpp: `int pivotIndex(vector<int>& nums) {
    int total = 0;
    for (int x : nums) total += x;
    int left = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (left == total - left - nums[i]) return i;
        left += nums[i];
    }
    return -1;
}`,
      c: `int pivotIndex(int nums[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += nums[i];
    int left = 0;
    for (int i = 0; i < n; i++) {
        if (left == total - left - nums[i]) return i;
        left += nums[i];
    }
    return -1;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  83: {
    code: {
      python: `def next_permutation(nums):
    i = len(nums) - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = len(nums) - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    nums[i + 1:] = reversed(nums[i + 1:])`,
      javascript: `function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  let a = i + 1;
  let b = nums.length - 1;
  while (a < b) {
    [nums[a], nums[b]] = [nums[b], nums[a]];
    a++;
    b--;
  }
}`,
      java: `static void flip(int[] a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
        i++;
        j--;
    }
}

static void nextPermutation(int[] nums) {
    int i = nums.length - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = nums.length - 1;
        while (nums[j] <= nums[i]) j--;
        int t = nums[i];
        nums[i] = nums[j];
        nums[j] = t;
    }
    flip(nums, i + 1, nums.length - 1);
}`,
      cpp: `void flip(vector<int>& a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i] = a[j];
        a[j] = t;
        i++;
        j--;
    }
}

void nextPermutation(vector<int>& nums) {
    int i = nums.size() - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = nums.size() - 1;
        while (nums[j] <= nums[i]) j--;
        int t = nums[i];
        nums[i] = nums[j];
        nums[j] = t;
    }
    flip(nums, i + 1, nums.size() - 1);
}`,
      c: `void nextPermutation(int nums[], int n) {
    int i = n - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = n - 1;
        while (nums[j] <= nums[i]) j--;
        int t = nums[i];
        nums[i] = nums[j];
        nums[j] = t;
    }
    int a = i + 1;
    int b = n - 1;
    while (a < b) {
        int t = nums[a];
        nums[a] = nums[b];
        nums[b] = t;
        a++;
        b--;
    }
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  84: {
    code: {
      python: `def longest_consecutive(nums):
    values = set(nums)
    best = 0
    for x in values:
        if x - 1 not in values:
            length = 1
            while x + length in values:
                length += 1
            best = max(best, length)
    return best`,
      javascript: `function longestConsecutive(nums) {
  const set = new Set(nums);
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue;
    let length = 1;
    while (set.has(x + length)) length++;
    best = Math.max(best, length);
  }
  return best;
}`,
      java: `static int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (set.contains(x - 1)) continue;
        int length = 1;
        while (set.contains(x + length)) length++;
        best = Math.max(best, length);
    }
    return best;
}`,
      cpp: `int longestConsecutive(vector<int>& nums) {
    set<int> values;
    for (int x : nums) values.insert(x);
    int best = 0;
    for (int x : values) {
        if (values.count(x - 1)) continue;
        int length = 1;
        while (values.count(x + length)) length++;
        best = max(best, length);
    }
    return best;
}`,
      c: `int longestConsecutive(int nums[], int n) {
    if (n == 0) return 0;
    int a[n];
    for (int i = 0; i < n; i++) a[i] = nums[i];
    for (int i = 1; i < n; i++) {
        int x = a[i];
        int j = i - 1;
        while (j >= 0 && a[j] > x) {
            a[j + 1] = a[j];
            j--;
        }
        a[j + 1] = x;
    }
    int best = 1;
    int run = 1;
    for (int i = 1; i < n; i++) {
        if (a[i] == a[i - 1]) continue;
        if (a[i] == a[i - 1] + 1) run++;
        else run = 1;
        if (run > best) best = run;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  85: {
    code: {
      python: `def trap(height):
    n = len(height)
    if n == 0:
        return 0
    left = [0] * n
    right = [0] * n
    left[0] = height[0]
    for i in range(1, n):
        left[i] = max(left[i - 1], height[i])
    right[-1] = height[-1]
    for i in range(n - 2, -1, -1):
        right[i] = max(right[i + 1], height[i])
    return sum(min(left[i], right[i]) - height[i] for i in range(n))`,
      javascript: `function trap(height) {
  const n = height.length;
  const left = new Array(n).fill(0);
  const right = new Array(n).fill(0);
  for (let i = 0; i < n; i++) left[i] = Math.max(height[i], i > 0 ? left[i - 1] : 0);
  for (let i = n - 1; i >= 0; i--) right[i] = Math.max(height[i], i + 1 < n ? right[i + 1] : 0);
  let water = 0;
  for (let i = 0; i < n; i++) water += Math.min(left[i], right[i]) - height[i];
  return water;
}`,
      java: `static int trap(int[] height) {
    int n = height.length;
    int[] left = new int[n];
    int[] right = new int[n];
    for (int i = 0; i < n; i++) left[i] = Math.max(height[i], i > 0 ? left[i - 1] : 0);
    for (int i = n - 1; i >= 0; i--) right[i] = Math.max(height[i], i + 1 < n ? right[i + 1] : 0);
    int water = 0;
    for (int i = 0; i < n; i++) water += Math.min(left[i], right[i]) - height[i];
    return water;
}`,
      cpp: `int trap(vector<int>& height) {
    int n = height.size();
    vector<int> left(n, 0);
    vector<int> right(n, 0);
    for (int i = 0; i < n; i++) left[i] = max(height[i], i > 0 ? left[i - 1] : 0);
    for (int i = n - 1; i >= 0; i--) right[i] = max(height[i], i + 1 < n ? right[i + 1] : 0);
    int water = 0;
    for (int i = 0; i < n; i++) water += min(left[i], right[i]) - height[i];
    return water;
}`,
      c: `int trap(int height[], int n) {
    if (n == 0) return 0;
    int left[n];
    int right[n];
    left[0] = height[0];
    for (int i = 1; i < n; i++) left[i] = height[i] > left[i - 1] ? height[i] : left[i - 1];
    right[n - 1] = height[n - 1];
    for (int i = n - 2; i >= 0; i--) right[i] = height[i] > right[i + 1] ? height[i] : right[i + 1];
    int water = 0;
    for (int i = 0; i < n; i++) water += (left[i] < right[i] ? left[i] : right[i]) - height[i];
    return water;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>", "#include <unordered_set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
