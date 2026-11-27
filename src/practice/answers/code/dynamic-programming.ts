// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in dynamic-programming, per language. The explanations are hand-written in ../dynamic-programming.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  281: {
    code: {
      python: `def climb_stairs(n):
    a, b = 1, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b`,
      javascript: `function climbStairs(n) {
  let a = 1;
  let b = 1;
  for (let i = 1; i < n; i++) [a, b] = [b, a + b];
  return b;
}`,
      java: `static int climbStairs(int n) {
    int a = 1;
    int b = 1;
    for (int i = 1; i < n; i++) {
        int next = a + b;
        a = b;
        b = next;
    }
    return b;
}`,
      cpp: `int climbStairs(int n) {
    int a = 1;
    int b = 1;
    for (int i = 2; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
      c: `int climbStairs(int n) {
    int a = 1;
    int b = 1;
    for (int i = 2; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  282: {
    code: {
      python: `def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    if n < 2:
        return n
    if n not in memo:
        memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]


def fib_table(n):
    t = [0, 1] + [0] * max(0, n - 1)
    for i in range(2, n + 1):
        t[i] = t[i - 1] + t[i - 2]
    return t[n]`,
      javascript: `function fibMemo(n, memo = new Map()) {
  if (n < 2) return n;
  if (!memo.has(n)) memo.set(n, fibMemo(n - 1, memo) + fibMemo(n - 2, memo));
  return memo.get(n);
}

function fibTable(n) {
  const t = [0, 1];
  for (let i = 2; i <= n; i++) t[i] = t[i - 1] + t[i - 2];
  return t[n];
}`,
      java: `static Map<Integer, Long> memo = new HashMap<>();

static long fibMemo(int n) {
    if (n < 2) return n;
    if (!memo.containsKey(n)) memo.put(n, fibMemo(n - 1) + fibMemo(n - 2));
    return memo.get(n);
}

static long fibTable(int n) {
    if (n < 2) return n;
    long[] t = new long[n + 1];
    t[1] = 1;
    for (int i = 2; i <= n; i++) t[i] = t[i - 1] + t[i - 2];
    return t[n];
}`,
      cpp: `map<int, long long> memo;

long long fibMemo(int n) {
    if (n < 2) return n;
    if (memo.count(n)) return memo[n];
    long long v = fibMemo(n - 1) + fibMemo(n - 2);
    memo[n] = v;
    return v;
}

long long fibTable(int n) {
    if (n < 2) return n;
    vector<long long> t(n + 1, 0);
    t[1] = 1;
    for (int i = 2; i <= n; i++) t[i] = t[i - 1] + t[i - 2];
    return t[n];
}`,
      c: `long long memo[100];

long long fibMemo(int n) {
    if (n < 2) return n;
    if (memo[n] != 0) return memo[n];
    memo[n] = fibMemo(n - 1) + fibMemo(n - 2);
    return memo[n];
}

long long fibTable(int n) {
    if (n < 2) return n;
    long long t[n + 1];
    t[0] = 0;
    t[1] = 1;
    for (int i = 2; i <= n; i++) t[i] = t[i - 1] + t[i - 2];
    return t[n];
}`,
    },
    includes: {
      cpp: ["#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  283: {
    code: {
      python: `def min_cost_climbing(cost):
    n = len(cost)
    best = [0] * (n + 1)
    for i in range(2, n + 1):
        best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2])
    return best[n]`,
      javascript: `function minCostClimbing(cost) {
  const n = cost.length;
  const best = new Array(n + 1).fill(0);
  for (let i = 2; i <= n; i++) best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);
  return best[n];
}`,
      java: `static int minCostClimbing(int[] cost) {
    int n = cost.length;
    int[] best = new int[n + 1];
    for (int i = 2; i <= n; i++) best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);
    return best[n];
}`,
      cpp: `int minCostClimbing(vector<int>& cost) {
    int n = cost.size();
    vector<int> best(n + 1, 0);
    for (int i = 2; i <= n; i++) best[i] = min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);
    return best[n];
}`,
      c: `int minCostClimbing(int cost[], int n) {
    int best[n + 1];
    best[0] = 0;
    best[1] = 0;
    for (int i = 2; i <= n; i++) {
        int a = best[i - 1] + cost[i - 1];
        int b = best[i - 2] + cost[i - 2];
        best[i] = a < b ? a : b;
    }
    return best[n];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  284: {
    code: {
      python: `def rob(nums):
    before, prev = 0, 0
    for x in nums:
        before, prev = prev, max(prev, before + x)
    return prev`,
      javascript: `function robRow(houses) {
  let before = 0;
  let prev = 0;
  for (const x of houses) [before, prev] = [prev, Math.max(prev, before + x)];
  return prev;
}

function rob(nums) {
  return robRow(nums);
}`,
      java: `static int robRange(int[] nums, int from, int to) {
    int before = 0;
    int prev = 0;
    for (int i = from; i < to; i++) {
        int next = Math.max(prev, before + nums[i]);
        before = prev;
        prev = next;
    }
    return prev;
}

static int rob(int[] nums) {
    return robRange(nums, 0, nums.length);
}`,
      cpp: `int robRange(vector<int>& nums, int from, int to) {
    int take = 0;
    int skip = 0;
    for (int i = from; i < to; i++) {
        int t = skip + nums[i];
        skip = max(skip, take);
        take = t;
    }
    return max(take, skip);
}

int rob(vector<int>& nums) {
    return robRange(nums, 0, nums.size());
}`,
      c: `int robRange(int nums[], int from, int to) {
    int take = 0;
    int skip = 0;
    for (int i = from; i < to; i++) {
        int t = skip + nums[i];
        skip = skip > take ? skip : take;
        take = t;
    }
    return take > skip ? take : skip;
}

int rob(int nums[], int n) {
    return robRange(nums, 0, n);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  285: {
    code: {
      python: `def rob_circle(nums):
    def line(houses):
        before, prev = 0, 0
        for x in houses:
            before, prev = prev, max(prev, before + x)
        return prev
    if len(nums) == 1:
        return nums[0]
    return max(line(nums[1:]), line(nums[:-1]))`,
      javascript: `function robRow(houses) {
  let before = 0;
  let prev = 0;
  for (const x of houses) [before, prev] = [prev, Math.max(prev, before + x)];
  return prev;
}

function robCircle(nums) {
  if (nums.length === 1) return nums[0];
  return Math.max(robRow(nums.slice(1)), robRow(nums.slice(0, -1)));
}`,
      java: `static int robRange(int[] nums, int from, int to) {
    int before = 0;
    int prev = 0;
    for (int i = from; i < to; i++) {
        int next = Math.max(prev, before + nums[i]);
        before = prev;
        prev = next;
    }
    return prev;
}

static int robCircle(int[] nums) {
    if (nums.length == 1) return nums[0];
    return Math.max(robRange(nums, 1, nums.length), robRange(nums, 0, nums.length - 1));
}`,
      cpp: `int robRange(vector<int>& nums, int from, int to) {
    int take = 0;
    int skip = 0;
    for (int i = from; i < to; i++) {
        int t = skip + nums[i];
        skip = max(skip, take);
        take = t;
    }
    return max(take, skip);
}

int robCircle(vector<int>& nums) {
    int n = nums.size();
    if (n == 1) return nums[0];
    return max(robRange(nums, 0, n - 1), robRange(nums, 1, n));
}`,
      c: `int robRange(int nums[], int from, int to) {
    int take = 0;
    int skip = 0;
    for (int i = from; i < to; i++) {
        int t = skip + nums[i];
        skip = skip > take ? skip : take;
        take = t;
    }
    return take > skip ? take : skip;
}

int robCircle(int nums[], int n) {
    if (n == 1) return nums[0];
    int a = robRange(nums, 0, n - 1);
    int b = robRange(nums, 1, n);
    return a > b ? a : b;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  286: {
    code: {
      python: `def coin_change(coins, amount):
    big = amount + 1
    best = [0] + [big] * amount
    for x in range(1, amount + 1):
        for c in coins:
            if c <= x and best[x - c] + 1 < best[x]:
                best[x] = best[x - c] + 1
    return best[amount] if best[amount] != big else -1`,
      javascript: `function coinChange(coins, amount) {
  const best = [0, ...new Array(amount).fill(Infinity)];
  for (let x = 1; x <= amount; x++) {
    for (const c of coins) if (c <= x) best[x] = Math.min(best[x], best[x - c] + 1);
  }
  return best[amount] === Infinity ? -1 : best[amount];
}`,
      java: `static int coinChange(int[] coins, int amount) {
    int[] best = new int[amount + 1];
    for (int x = 1; x <= amount; x++) {
        best[x] = Integer.MAX_VALUE;
        for (int c : coins) {
            if (c <= x && best[x - c] != Integer.MAX_VALUE) best[x] = Math.min(best[x], best[x - c] + 1);
        }
    }
    return best[amount] == Integer.MAX_VALUE ? -1 : best[amount];
}`,
      cpp: `int coinChange(vector<int>& coins, int amount) {
    vector<int> best(amount + 1, INT_MAX);
    best[0] = 0;
    for (int a = 1; a <= amount; a++) {
        for (int c : coins) {
            if (c <= a && best[a - c] != INT_MAX) best[a] = min(best[a], best[a - c] + 1);
        }
    }
    return best[amount] == INT_MAX ? -1 : best[amount];
}`,
      c: `int coinChange(int coins[], int n, int amount) {
    int best[amount + 1];
    best[0] = 0;
    for (int a = 1; a <= amount; a++) {
        best[a] = INT_MAX;
        for (int i = 0; i < n; i++) {
            int c = coins[i];
            if (c <= a && best[a - c] != INT_MAX && best[a - c] + 1 < best[a]) best[a] = best[a - c] + 1;
        }
    }
    return best[amount] == INT_MAX ? -1 : best[amount];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  287: {
    code: {
      python: `def coin_ways(amount, coins):
    ways = [1] + [0] * amount
    for c in coins:
        for x in range(c, amount + 1):
            ways[x] += ways[x - c]
    return ways[amount]`,
      javascript: `function coinWays(amount, coins) {
  const ways = [1, ...new Array(amount).fill(0)];
  for (const c of coins) for (let x = c; x <= amount; x++) ways[x] += ways[x - c];
  return ways[amount];
}`,
      java: `static int coinWays(int amount, int[] coins) {
    int[] ways = new int[amount + 1];
    ways[0] = 1;
    for (int c : coins) {
        for (int x = c; x <= amount; x++) ways[x] += ways[x - c];
    }
    return ways[amount];
}`,
      cpp: `int coinWays(int amount, vector<int>& coins) {
    vector<int> ways(amount + 1, 0);
    ways[0] = 1;
    for (int c : coins) {
        for (int a = c; a <= amount; a++) ways[a] += ways[a - c];
    }
    return ways[amount];
}`,
      c: `int coinWays(int amount, int coins[], int n) {
    int ways[amount + 1];
    for (int a = 0; a <= amount; a++) ways[a] = 0;
    ways[0] = 1;
    for (int i = 0; i < n; i++) {
        for (int a = coins[i]; a <= amount; a++) ways[a] += ways[a - coins[i]];
    }
    return ways[amount];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  288: {
    code: {
      python: `def lis_length(nums):
    best = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                best[i] = max(best[i], best[j] + 1)
    return max(best, default=0)`,
      javascript: `function lisLength(nums) {
  const best = new Array(nums.length).fill(1);
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) if (nums[j] < nums[i]) best[i] = Math.max(best[i], best[j] + 1);
  }
  return Math.max(0, ...best);
}`,
      java: `static int lisLength(int[] nums) {
    int[] best = new int[nums.length];
    int answer = 0;
    for (int i = 0; i < nums.length; i++) {
        best[i] = 1;
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i]) best[i] = Math.max(best[i], best[j] + 1);
        }
        answer = Math.max(answer, best[i]);
    }
    return answer;
}`,
      cpp: `int lisLength(vector<int>& nums) {
    int n = nums.size();
    vector<int> len(n, 1);
    int best = 0;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i]) len[i] = max(len[i], len[j] + 1);
        }
        best = max(best, len[i]);
    }
    return best;
}`,
      c: `int lisLength(int nums[], int n) {
    int len[n + 1];
    int best = 0;
    for (int i = 0; i < n; i++) {
        len[i] = 1;
        for (int j = 0; j < i; j++) {
            if (nums[j] < nums[i] && len[j] + 1 > len[i]) len[i] = len[j] + 1;
        }
        if (len[i] > best) best = len[i];
    }
    return best;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  289: {
    code: {
      python: `def lcs(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                t[i][j] = t[i - 1][j - 1] + 1
            else:
                t[i][j] = max(t[i - 1][j], t[i][j - 1])
    return t[len(a)][len(b)]`,
      javascript: `function lcs(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    }
  }
  return t[a.length][b.length];
}`,
      java: `static int lcs(String a, String b) {
    int[][] t = new int[a.length() + 1][b.length() + 1];
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) t[i][j] = t[i - 1][j - 1] + 1;
            else t[i][j] = Math.max(t[i - 1][j], t[i][j - 1]);
        }
    }
    return t[a.length()][b.length()];
}`,
      cpp: `int lcs(string a, string b) {
    int m = a.size();
    int n = b.size();
    vector<vector<int>> t(m + 1, vector<int>(n + 1, 0));
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) t[i][j] = t[i - 1][j - 1] + 1;
            else t[i][j] = max(t[i - 1][j], t[i][j - 1]);
        }
    }
    return t[m][n];
}`,
      c: `int lcs(char a[], char b[]) {
    int m = strlen(a);
    int n = strlen(b);
    int t[m + 1][n + 1];
    for (int i = 0; i <= m; i++) {
        for (int j = 0; j <= n; j++) {
            if (i == 0 || j == 0) t[i][j] = 0;
            else if (a[i - 1] == b[j - 1]) t[i][j] = t[i - 1][j - 1] + 1;
            else t[i][j] = t[i - 1][j] > t[i][j - 1] ? t[i - 1][j] : t[i][j - 1];
        }
    }
    return t[m][n];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  290: {
    code: {
      python: `def edit_distance(a, b):
    t = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        t[i][0] = i
    for j in range(len(b) + 1):
        t[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                t[i][j] = t[i - 1][j - 1]
            else:
                t[i][j] = 1 + min(t[i - 1][j], t[i][j - 1], t[i - 1][j - 1])
    return t[len(a)][len(b)]`,
      javascript: `function editDistance(a, b) {
  const t = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j], t[i][j - 1], t[i - 1][j - 1]);
    }
  }
  return t[a.length][b.length];
}`,
      java: `static int editDistance(String a, String b) {
    int[][] t = new int[a.length() + 1][b.length() + 1];
    for (int i = 0; i <= a.length(); i++) t[i][0] = i;
    for (int j = 0; j <= b.length(); j++) t[0][j] = j;
    for (int i = 1; i <= a.length(); i++) {
        for (int j = 1; j <= b.length(); j++) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) t[i][j] = t[i - 1][j - 1];
            else t[i][j] = 1 + Math.min(t[i - 1][j], Math.min(t[i][j - 1], t[i - 1][j - 1]));
        }
    }
    return t[a.length()][b.length()];
}`,
      cpp: `int editDistance(string a, string b) {
    int m = a.size();
    int n = b.size();
    vector<vector<int>> t(m + 1, vector<int>(n + 1, 0));
    for (int i = 0; i <= m; i++) t[i][0] = i;
    for (int j = 0; j <= n; j++) t[0][j] = j;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (a[i - 1] == b[j - 1]) t[i][j] = t[i - 1][j - 1];
            else t[i][j] = 1 + min(t[i - 1][j - 1], min(t[i - 1][j], t[i][j - 1]));
        }
    }
    return t[m][n];
}`,
      c: `int editDistance(char a[], char b[]) {
    int m = strlen(a);
    int n = strlen(b);
    int t[m + 1][n + 1];
    for (int i = 0; i <= m; i++) {
        for (int j = 0; j <= n; j++) {
            if (i == 0) t[i][j] = j;
            else if (j == 0) t[i][j] = i;
            else if (a[i - 1] == b[j - 1]) t[i][j] = t[i - 1][j - 1];
            else {
                int best = t[i - 1][j - 1];
                if (t[i - 1][j] < best) best = t[i - 1][j];
                if (t[i][j - 1] < best) best = t[i][j - 1];
                t[i][j] = best + 1;
            }
        }
    }
    return t[m][n];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  291: {
    code: {
      python: `def knapsack(weights, values, capacity):
    best = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for c in range(capacity, w - 1, -1):
            best[c] = max(best[c], best[c - w] + v)
    return best[capacity]`,
      javascript: `function knapsack(weights, values, capacity) {
  const best = new Array(capacity + 1).fill(0);
  weights.forEach((w, i) => {
    for (let c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + values[i]);
  });
  return best[capacity];
}`,
      java: `static int knapsack(int[] weights, int[] values, int capacity) {
    int[] best = new int[capacity + 1];
    for (int i = 0; i < weights.length; i++) {
        for (int c = capacity; c >= weights[i]; c--) best[c] = Math.max(best[c], best[c - weights[i]] + values[i]);
    }
    return best[capacity];
}`,
      cpp: `int knapsack(vector<int>& weights, vector<int>& values, int capacity) {
    vector<int> best(capacity + 1, 0);
    for (int i = 0; i < weights.size(); i++) {
        for (int c = capacity; c >= weights[i]; c--) best[c] = max(best[c], best[c - weights[i]] + values[i]);
    }
    return best[capacity];
}`,
      c: `int knapsack(int weights[], int weightsSize, int values[], int valuesSize, int capacity) {
    int best[capacity + 1];
    for (int c = 0; c <= capacity; c++) best[c] = 0;
    for (int i = 0; i < weightsSize; i++) {
        for (int c = capacity; c >= weights[i]; c--) {
            if (best[c - weights[i]] + values[i] > best[c]) best[c] = best[c - weights[i]] + values[i];
        }
    }
    return best[capacity];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  292: {
    code: {
      python: `def subset_sum(nums, target):
    sums = {0}
    for x in nums:
        sums = sums | {s + x for s in sums}
    return target in sums`,
      javascript: `function reachable(nums) {
  let sums = new Set([0]);
  for (const x of nums) sums = new Set([...sums, ...[...sums].map((s) => s + x)]);
  return sums;
}

function subsetSum(nums, target) {
  return reachable(nums).has(target);
}`,
      java: `static boolean reachable(int[] nums, int target) {
    boolean[] can = new boolean[target + 1];
    can[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; s--) {
            if (can[s - x]) can[s] = true;
        }
    }
    return can[target];
}

static boolean subsetSum(int[] nums, int target) {
    return reachable(nums, target);
}`,
      cpp: `bool subsetSum(vector<int>& nums, int target) {
    vector<bool> can(target + 1, false);
    can[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; s--) {
            if (can[s - x]) can[s] = true;
        }
    }
    return can[target];
}`,
      c: `bool subsetSum(int nums[], int n, int target) {
    bool can[target + 1];
    for (int s = 0; s <= target; s++) can[s] = false;
    can[0] = true;
    for (int i = 0; i < n; i++) {
        for (int s = target; s >= nums[i]; s--) {
            if (can[s - nums[i]]) can[s] = true;
        }
    }
    return can[target];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  293: {
    code: {
      python: `def can_partition(nums):
    total = sum(nums)
    if total % 2:
        return False
    sums = {0}
    for x in nums:
        sums = sums | {s + x for s in sums}
    return total // 2 in sums`,
      javascript: `function reachable(nums) {
  let sums = new Set([0]);
  for (const x of nums) sums = new Set([...sums, ...[...sums].map((s) => s + x)]);
  return sums;
}

function canPartition(nums) {
  const total = nums.reduce((a, b) => a + b, 0);
  return total % 2 === 0 && reachable(nums).has(total / 2);
}`,
      java: `static boolean reachable(int[] nums, int target) {
    boolean[] can = new boolean[target + 1];
    can[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; s--) {
            if (can[s - x]) can[s] = true;
        }
    }
    return can[target];
}

static boolean canPartition(int[] nums) {
    int total = 0;
    for (int x : nums) total += x;
    return total % 2 == 0 && reachable(nums, total / 2);
}`,
      cpp: `bool subsetSum(vector<int>& nums, int target) {
    vector<bool> can(target + 1, false);
    can[0] = true;
    for (int x : nums) {
        for (int s = target; s >= x; s--) {
            if (can[s - x]) can[s] = true;
        }
    }
    return can[target];
}

bool canPartition(vector<int>& nums) {
    int total = 0;
    for (int x : nums) total += x;
    if (total % 2 == 1) return false;
    return subsetSum(nums, total / 2);
}`,
      c: `bool subsetSum(int nums[], int n, int target) {
    bool can[target + 1];
    for (int s = 0; s <= target; s++) can[s] = false;
    can[0] = true;
    for (int i = 0; i < n; i++) {
        for (int s = target; s >= nums[i]; s--) {
            if (can[s - nums[i]]) can[s] = true;
        }
    }
    return can[target];
}

bool canPartition(int nums[], int n) {
    int total = 0;
    for (int i = 0; i < n; i++) total += nums[i];
    if (total % 2 == 1) return false;
    return subsetSum(nums, n, total / 2);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  294: {
    code: {
      python: `def grid_paths(m, n):
    t = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            t[r][c] = t[r - 1][c] + t[r][c - 1]
    return t[m - 1][n - 1]`,
      javascript: `function gridPaths(m, n) {
  const t = Array.from({ length: m }, () => new Array(n).fill(1));
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) t[r][c] = t[r - 1][c] + t[r][c - 1];
  return t[m - 1][n - 1];
}`,
      java: `static int gridPaths(int m, int n) {
    int[][] t = new int[m][n];
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) t[r][c] = r == 0 || c == 0 ? 1 : t[r - 1][c] + t[r][c - 1];
    }
    return t[m - 1][n - 1];
}`,
      cpp: `int gridPaths(int m, int n) {
    vector<vector<int>> t(m, vector<int>(n, 1));
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) t[r][c] = t[r - 1][c] + t[r][c - 1];
    }
    return t[m - 1][n - 1];
}`,
      c: `int gridPaths(int m, int n) {
    int t[m][n];
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) t[r][c] = (r == 0 || c == 0) ? 1 : t[r - 1][c] + t[r][c - 1];
    }
    return t[m - 1][n - 1];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  295: {
    code: {
      python: `def paths_with_obstacles(grid):
    rows, cols = len(grid), len(grid[0])
    t = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                t[r][c] = 0
            elif r == 0 and c == 0:
                t[r][c] = 1
            else:
                t[r][c] = (t[r - 1][c] if r > 0 else 0) + (t[r][c - 1] if c > 0 else 0)
    return t[rows - 1][cols - 1]`,
      javascript: `function pathsWithObstacles(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const t = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 1) t[r][c] = 0;
      else if (r === 0 && c === 0) t[r][c] = 1;
      else t[r][c] = (r > 0 ? t[r - 1][c] : 0) + (c > 0 ? t[r][c - 1] : 0);
    }
  }
  return t[rows - 1][cols - 1];
}`,
      java: `static int pathsWithObstacles(int[][] grid) {
    int rows = grid.length;
    int cols = grid[0].length;
    int[][] t = new int[rows][cols];
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (grid[r][c] == 1) t[r][c] = 0;
            else if (r == 0 && c == 0) t[r][c] = 1;
            else t[r][c] = (r > 0 ? t[r - 1][c] : 0) + (c > 0 ? t[r][c - 1] : 0);
        }
    }
    return t[rows - 1][cols - 1];
}`,
      cpp: `int pathsWithObstacles(vector<vector<int>>& grid) {
    int m = grid.size();
    int n = grid[0].size();
    vector<vector<int>> t(m, vector<int>(n, 0));
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (grid[r][c] == 1) continue;
            if (r == 0 && c == 0) t[r][c] = 1;
            else {
                if (r > 0) t[r][c] += t[r - 1][c];
                if (c > 0) t[r][c] += t[r][c - 1];
            }
        }
    }
    return t[m - 1][n - 1];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
    },
  },
  296: {
    code: {
      python: `def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    t = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                t[r][c] = grid[0][0]
            elif r == 0:
                t[r][c] = t[r][c - 1] + grid[r][c]
            elif c == 0:
                t[r][c] = t[r - 1][c] + grid[r][c]
            else:
                t[r][c] = min(t[r - 1][c], t[r][c - 1]) + grid[r][c]
    return t[rows - 1][cols - 1]`,
      javascript: `function minPathSum(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const t = Array.from({ length: rows }, () => new Array(cols).fill(0));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (r === 0 && c === 0) t[r][c] = grid[0][0];
      else if (r === 0) t[r][c] = t[r][c - 1] + grid[r][c];
      else if (c === 0) t[r][c] = t[r - 1][c] + grid[r][c];
      else t[r][c] = Math.min(t[r - 1][c], t[r][c - 1]) + grid[r][c];
    }
  }
  return t[rows - 1][cols - 1];
}`,
      java: `static int minPathSum(int[][] grid) {
    int rows = grid.length;
    int cols = grid[0].length;
    int[][] t = new int[rows][cols];
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (r == 0 && c == 0) t[r][c] = grid[0][0];
            else if (r == 0) t[r][c] = t[r][c - 1] + grid[r][c];
            else if (c == 0) t[r][c] = t[r - 1][c] + grid[r][c];
            else t[r][c] = Math.min(t[r - 1][c], t[r][c - 1]) + grid[r][c];
        }
    }
    return t[rows - 1][cols - 1];
}`,
      cpp: `int minPathSum(vector<vector<int>>& grid) {
    int m = grid.size();
    int n = grid[0].size();
    vector<vector<int>> t(m, vector<int>(n, 0));
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) {
            if (r == 0 && c == 0) t[r][c] = grid[r][c];
            else if (r == 0) t[r][c] = t[r][c - 1] + grid[r][c];
            else if (c == 0) t[r][c] = t[r - 1][c] + grid[r][c];
            else t[r][c] = min(t[r - 1][c], t[r][c - 1]) + grid[r][c];
        }
    }
    return t[m - 1][n - 1];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
    },
  },
  297: {
    code: {
      python: `def num_decodings(s):
    ways = [1] + [0] * len(s)
    for i in range(1, len(s) + 1):
        if s[i - 1] != "0":
            ways[i] += ways[i - 1]
        if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:
            ways[i] += ways[i - 2]
    return ways[len(s)]`,
      javascript: `function numDecodings(s) {
  const ways = [1, ...new Array(s.length).fill(0)];
  for (let i = 1; i <= s.length; i++) {
    if (s[i - 1] !== "0") ways[i] += ways[i - 1];
    if (i >= 2) {
      const two = Number(s.slice(i - 2, i));
      if (two >= 10 && two <= 26) ways[i] += ways[i - 2];
    }
  }
  return ways[s.length];
}`,
      java: `static int numDecodings(String s) {
    int[] ways = new int[s.length() + 1];
    ways[0] = 1;
    for (int i = 1; i <= s.length(); i++) {
        if (s.charAt(i - 1) != '0') ways[i] += ways[i - 1];
        if (i >= 2) {
            int two = Integer.parseInt(s.substring(i - 2, i));
            if (two >= 10 && two <= 26) ways[i] += ways[i - 2];
        }
    }
    return ways[s.length()];
}`,
      cpp: `int numDecodings(string s) {
    int n = s.size();
    vector<int> ways(n + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (s[i - 1] != '0') ways[i] += ways[i - 1];
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (s[i - 2] != '0' && two <= 26) ways[i] += ways[i - 2];
        }
    }
    return ways[n];
}`,
      c: `int numDecodings(char s[]) {
    int n = strlen(s);
    int ways[n + 1];
    for (int i = 0; i <= n; i++) ways[i] = 0;
    ways[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (s[i - 1] != '0') ways[i] += ways[i - 1];
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (s[i - 2] != '0' && two <= 26) ways[i] += ways[i - 2];
        }
    }
    return ways[n];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  298: {
    code: {
      python: `def word_break(s, words):
    words = set(words)
    ok = [True] + [False] * len(s)
    for i in range(1, len(s) + 1):
        for j in range(i):
            if ok[j] and s[j:i] in words:
                ok[i] = True
                break
    return ok[len(s)]`,
      javascript: `function wordBreak(s, words) {
  const dict = new Set(words);
  const ok = [true, ...new Array(s.length).fill(false)];
  for (let i = 1; i <= s.length; i++) {
    for (let j = 0; j < i; j++) {
      if (ok[j] && dict.has(s.slice(j, i))) {
        ok[i] = true;
        break;
      }
    }
  }
  return ok[s.length];
}`,
      java: `static boolean wordBreak(String s, String[] words) {
    Set<String> dict = new HashSet<>();
    for (String w : words) dict.add(w);
    boolean[] ok = new boolean[s.length() + 1];
    ok[0] = true;
    for (int i = 1; i <= s.length(); i++) {
        for (int j = 0; j < i; j++) {
            if (ok[j] && dict.contains(s.substring(j, i))) {
                ok[i] = true;
                break;
            }
        }
    }
    return ok[s.length()];
}`,
      cpp: `bool wordBreak(string s, vector<string> words) {
    set<string> dict;
    for (string w : words) dict.insert(w);
    int n = s.size();
    vector<bool> ok(n + 1, false);
    ok[0] = true;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) {
            if (ok[j] && dict.count(s.substr(j, i - j))) {
                ok[i] = true;
                break;
            }
        }
    }
    return ok[n];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
    },
  },
  299: {
    code: {
      python: `def max_product(nums):
    big = small = best = nums[0]
    for x in nums[1:]:
        big, small = max(x, x * big, x * small), min(x, x * big, x * small)
        best = max(best, big)
    return best`,
      javascript: `function maxProduct(nums) {
  let big = nums[0];
  let small = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    const x = nums[i];
    [big, small] = [Math.max(x, x * big, x * small), Math.min(x, x * big, x * small)];
    best = Math.max(best, big);
  }
  return best;
}`,
      java: `static int maxProduct(int[] nums) {
    int big = nums[0];
    int small = nums[0];
    int best = nums[0];
    for (int i = 1; i < nums.length; i++) {
        int x = nums[i];
        int a = Math.max(x, Math.max(x * big, x * small));
        int b = Math.min(x, Math.min(x * big, x * small));
        big = a;
        small = b;
        best = Math.max(best, big);
    }
    return best;
}`,
      cpp: `int maxProduct(vector<int>& nums) {
    int big = nums[0];
    int small = nums[0];
    int best = nums[0];
    for (int i = 1; i < nums.size(); i++) {
        int x = nums[i];
        int a = max(x, max(x * big, x * small));
        int b = min(x, min(x * big, x * small));
        big = a;
        small = b;
        best = max(best, big);
    }
    return best;
}`,
      c: `int maxProduct(int nums[], int n) {
    int big = nums[0];
    int small = nums[0];
    int best = nums[0];
    for (int i = 1; i < n; i++) {
        int x = nums[i];
        int a = x * big;
        int b = x * small;
        int hi = x;
        if (a > hi) hi = a;
        if (b > hi) hi = b;
        int lo = x;
        if (a < lo) lo = a;
        if (b < lo) lo = b;
        big = hi;
        small = lo;
        if (big > best) best = big;
    }
    return best;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  300: {
    code: {
      python: `def longest_pal_subseq(s):
    n = len(s)
    if n == 0:
        return 0
    t = [[0] * n for _ in range(n)]
    for i in range(n - 1, -1, -1):
        t[i][i] = 1
        for j in range(i + 1, n):
            if s[i] == s[j]:
                t[i][j] = t[i + 1][j - 1] + 2
            else:
                t[i][j] = max(t[i + 1][j], t[i][j - 1])
    return t[0][n - 1]`,
      javascript: `function longestPalSubseq(s) {
  const n = s.length;
  if (n === 0) return 0;
  const t = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    t[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      t[i][j] = s[i] === s[j] ? t[i + 1][j - 1] + 2 : Math.max(t[i + 1][j], t[i][j - 1]);
    }
  }
  return t[0][n - 1];
}`,
      java: `static int longestPalSubseq(String s) {
    int n = s.length();
    if (n == 0) return 0;
    int[][] t = new int[n][n];
    for (int i = n - 1; i >= 0; i--) {
        t[i][i] = 1;
        for (int j = i + 1; j < n; j++) {
            if (s.charAt(i) == s.charAt(j)) t[i][j] = t[i + 1][j - 1] + 2;
            else t[i][j] = Math.max(t[i + 1][j], t[i][j - 1]);
        }
    }
    return t[0][n - 1];
}`,
      cpp: `int longestPalSubseq(string s) {
    int n = s.size();
    if (n == 0) return 0;
    vector<vector<int>> t(n, vector<int>(n, 0));
    for (int i = n - 1; i >= 0; i--) {
        t[i][i] = 1;
        for (int j = i + 1; j < n; j++) {
            if (s[i] == s[j]) t[i][j] = t[i + 1][j - 1] + 2;
            else t[i][j] = max(t[i + 1][j], t[i][j - 1]);
        }
    }
    return t[0][n - 1];
}`,
      c: `int longestPalSubseq(char s[]) {
    int n = strlen(s);
    if (n == 0) return 0;
    int t[n][n];
    for (int i = n - 1; i >= 0; i--) {
        for (int j = 0; j < n; j++) t[i][j] = 0;
        t[i][i] = 1;
        for (int j = i + 1; j < n; j++) {
            if (s[i] == s[j]) t[i][j] = (i + 1 <= j - 1 ? t[i + 1][j - 1] : 0) + 2;
            else t[i][j] = t[i + 1][j] > t[i][j - 1] ? t[i + 1][j] : t[i][j - 1];
        }
    }
    return t[0][n - 1];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  301: {
    code: {
      python: `def can_jump(nums):
    furthest = 0
    for i, x in enumerate(nums):
        if i > furthest:
            return False
        furthest = max(furthest, i + x)
    return True`,
      javascript: `function canJump(nums) {
  let furthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > furthest) return false;
    furthest = Math.max(furthest, i + nums[i]);
  }
  return true;
}`,
      java: `static boolean canJump(int[] nums) {
    int furthest = 0;
    for (int i = 0; i < nums.length; i++) {
        if (i > furthest) return false;
        furthest = Math.max(furthest, i + nums[i]);
    }
    return true;
}`,
      cpp: `bool canJump(vector<int>& nums) {
    int reach = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (i > reach) return false;
        reach = max(reach, i + nums[i]);
    }
    return true;
}`,
      c: `bool canJump(int nums[], int n) {
    int reach = 0;
    for (int i = 0; i < n; i++) {
        if (i > reach) return false;
        if (i + nums[i] > reach) reach = i + nums[i];
    }
    return true;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  302: {
    code: {
      python: `def min_jumps(nums):
    jumps, end, furthest = 0, 0, 0
    for i in range(len(nums) - 1):
        furthest = max(furthest, i + nums[i])
        if i == end:
            jumps += 1
            end = furthest
    return jumps`,
      javascript: `function minJumps(nums) {
  let jumps = 0;
  let end = 0;
  let furthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    furthest = Math.max(furthest, i + nums[i]);
    if (i === end) {
      jumps++;
      end = furthest;
    }
  }
  return jumps;
}`,
      java: `static int minJumps(int[] nums) {
    int jumps = 0;
    int end = 0;
    int furthest = 0;
    for (int i = 0; i < nums.length - 1; i++) {
        furthest = Math.max(furthest, i + nums[i]);
        if (i == end) {
            jumps++;
            end = furthest;
        }
    }
    return jumps;
}`,
      cpp: `int minJumps(vector<int>& nums) {
    int jumps = 0;
    int end = 0;
    int far = 0;
    for (int i = 0; i + 1 < nums.size(); i++) {
        far = max(far, i + nums[i]);
        if (i == end) {
            jumps++;
            end = far;
        }
    }
    return jumps;
}`,
      c: `int minJumps(int nums[], int n) {
    int jumps = 0;
    int end = 0;
    int far = 0;
    for (int i = 0; i + 1 < n; i++) {
        if (i + nums[i] > far) far = i + nums[i];
        if (i == end) {
            jumps++;
            end = far;
        }
    }
    return jumps;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  303: {
    code: {
      python: `def max_profit_cooldown(prices):
    holding, sold, resting = float("-inf"), 0, 0
    for p in prices:
        holding, sold, resting = max(holding, resting - p), holding + p, max(resting, sold)
    return max(sold, resting)`,
      javascript: `function maxProfitCooldown(prices) {
  let holding = -Infinity;
  let sold = 0;
  let resting = 0;
  for (const p of prices) [holding, sold, resting] = [Math.max(holding, resting - p), holding + p, Math.max(resting, sold)];
  return Math.max(sold, resting);
}`,
      java: `static int maxProfitCooldown(int[] prices) {
    int holding = Integer.MIN_VALUE / 2;
    int sold = 0;
    int resting = 0;
    for (int p : prices) {
        int h = Math.max(holding, resting - p);
        int s = holding + p;
        int r = Math.max(resting, sold);
        holding = h;
        sold = s;
        resting = r;
    }
    return Math.max(sold, resting);
}`,
      cpp: `int maxProfitCooldown(vector<int>& prices) {
    int hold = INT_MIN;
    int sold = 0;
    int rest = 0;
    for (int p : prices) {
        int prevSold = sold;
        sold = hold == INT_MIN ? 0 : hold + p;
        hold = max(hold, rest - p);
        rest = max(rest, prevSold);
    }
    return max(sold, rest);
}`,
      c: `int maxProfitCooldown(int prices[], int n) {
    int hold = INT_MIN;
    int sold = 0;
    int rest = 0;
    for (int i = 0; i < n; i++) {
        int prevSold = sold;
        sold = hold == INT_MIN ? 0 : hold + prices[i];
        if (rest - prices[i] > hold) hold = rest - prices[i];
        if (prevSold > rest) rest = prevSold;
    }
    return sold > rest ? sold : rest;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  304: {
    code: {
      python: `def is_match(s, p):
    memo = {}
    def m(i, j):
        if (i, j) in memo:
            return memo[(i, j)]
        if j == len(p):
            ans = i == len(s)
        else:
            first = i < len(s) and p[j] in (s[i], ".")
            if j + 1 < len(p) and p[j + 1] == "*":
                ans = m(i, j + 2) or (first and m(i + 1, j))
            else:
                ans = first and m(i + 1, j + 1)
        memo[(i, j)] = ans
        return ans
    return m(0, 0)`,
      javascript: `function isMatch(s, p) {
  const memo = new Map();
  const m = (i, j) => {
    const key = i + "," + j;
    if (memo.has(key)) return memo.get(key);
    let ans;
    if (j === p.length) ans = i === s.length;
    else {
      const first = i < s.length && (p[j] === s[i] || p[j] === ".");
      if (j + 1 < p.length && p[j + 1] === "*") ans = m(i, j + 2) || (first && m(i + 1, j));
      else ans = first && m(i + 1, j + 1);
    }
    memo.set(key, ans);
    return ans;
  };
  return m(0, 0);
}`,
      java: `static int[][] memo;

static boolean m(String s, String p, int i, int j) {
    if (memo[i][j] != 0) return memo[i][j] == 1;
    boolean ans;
    if (j == p.length()) {
        ans = i == s.length();
    } else {
        boolean first = i < s.length() && (p.charAt(j) == s.charAt(i) || p.charAt(j) == '.');
        if (j + 1 < p.length() && p.charAt(j + 1) == '*') ans = m(s, p, i, j + 2) || (first && m(s, p, i + 1, j));
        else ans = first && m(s, p, i + 1, j + 1);
    }
    memo[i][j] = ans ? 1 : 2;
    return ans;
}

static boolean isMatch(String s, String p) {
    memo = new int[s.length() + 1][p.length() + 1];
    return m(s, p, 0, 0);
}`,
      cpp: `bool m(string& s, string& p, int i, int j, vector<vector<int>>& memo) {
    if (memo[i][j] != 0) return memo[i][j] == 1;
    bool ans;
    if (j == p.size()) {
        ans = i == s.size();
    } else {
        bool first = i < s.size() && (p[j] == '.' || p[j] == s[i]);
        if (j + 1 < p.size() && p[j + 1] == '*') ans = m(s, p, i, j + 2, memo) || (first && m(s, p, i + 1, j, memo));
        else ans = first && m(s, p, i + 1, j + 1, memo);
    }
    memo[i][j] = ans ? 1 : 2;
    return ans;
}

bool isMatch(string s, string p) {
    vector<vector<int>> memo(s.size() + 1, vector<int>(p.size() + 1, 0));
    return m(s, p, 0, 0, memo);
}`,
      c: `bool matchFrom(char s[], char p[], int i, int j, int n, int m, int memo[]) {
    int key = i * (m + 1) + j;
    if (memo[key] != 0) return memo[key] == 1;
    bool ans;
    if (j == m) {
        ans = i == n;
    } else {
        bool first = i < n && (p[j] == '.' || p[j] == s[i]);
        if (j + 1 < m && p[j + 1] == '*') ans = matchFrom(s, p, i, j + 2, n, m, memo) || (first && matchFrom(s, p, i + 1, j, n, m, memo));
        else ans = first && matchFrom(s, p, i + 1, j + 1, n, m, memo);
    }
    memo[key] = ans ? 1 : 2;
    return ans;
}

bool isMatch(char s[], char p[]) {
    int n = strlen(s);
    int m = strlen(p);
    int memo[(n + 1) * (m + 1)];
    for (int k = 0; k < (n + 1) * (m + 1); k++) memo[k] = 0;
    return matchFrom(s, p, 0, 0, n, m, memo);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  305: {
    code: {
      python: `def max_coins(nums):
    a = [1] + nums + [1]
    n = len(a)
    best = [[0] * n for _ in range(n)]
    for width in range(2, n):
        for l in range(0, n - width):
            r = l + width
            for k in range(l + 1, r):
                best[l][r] = max(best[l][r], best[l][k] + a[l] * a[k] * a[r] + best[k][r])
    return best[0][n - 1]`,
      javascript: `function maxCoins(nums) {
  const a = [1, ...nums, 1];
  const n = a.length;
  const best = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let width = 2; width < n; width++) {
    for (let l = 0; l + width < n; l++) {
      const r = l + width;
      for (let k = l + 1; k < r; k++) best[l][r] = Math.max(best[l][r], best[l][k] + a[l] * a[k] * a[r] + best[k][r]);
    }
  }
  return best[0][n - 1];
}`,
      java: `static int maxCoins(int[] nums) {
    int n = nums.length + 2;
    int[] a = new int[n];
    a[0] = 1;
    a[n - 1] = 1;
    for (int i = 0; i < nums.length; i++) a[i + 1] = nums[i];
    int[][] best = new int[n][n];
    for (int width = 2; width < n; width++) {
        for (int l = 0; l + width < n; l++) {
            int r = l + width;
            for (int k = l + 1; k < r; k++) best[l][r] = Math.max(best[l][r], best[l][k] + a[l] * a[k] * a[r] + best[k][r]);
        }
    }
    return best[0][n - 1];
}`,
      cpp: `int maxCoins(vector<int>& nums) {
    vector<int> b;
    b.push_back(1);
    for (int x : nums) b.push_back(x);
    b.push_back(1);
    int n = b.size();
    vector<vector<int>> t(n, vector<int>(n, 0));
    for (int len = 2; len < n; len++) {
        for (int left = 0; left + len < n; left++) {
            int right = left + len;
            for (int k = left + 1; k < right; k++) t[left][right] = max(t[left][right], t[left][k] + b[left] * b[k] * b[right] + t[k][right]);
        }
    }
    return t[0][n - 1];
}`,
      c: `int maxCoins(int nums[], int n) {
    int size = n + 2;
    int b[size];
    b[0] = 1;
    for (int i = 0; i < n; i++) b[i + 1] = nums[i];
    b[size - 1] = 1;
    int t[size][size];
    for (int i = 0; i < size; i++) {
        for (int j = 0; j < size; j++) t[i][j] = 0;
    }
    for (int len = 2; len < size; len++) {
        for (int left = 0; left + len < size; left++) {
            int right = left + len;
            for (int k = left + 1; k < right; k++) {
                int v = t[left][k] + b[left] * b[k] * b[right] + t[k][right];
                if (v > t[left][right]) t[left][right] = v;
            }
        }
    }
    return t[0][size - 1];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>", "#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
