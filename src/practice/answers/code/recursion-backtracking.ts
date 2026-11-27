// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in recursion-backtracking, per language. The explanations are hand-written in ../recursion-backtracking.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  191: {
    code: {
      python: `def print_numbers(n):
    if n == 0:
        return
    print_numbers(n - 1)
    print(n)`,
      javascript: `function printNumbers(n) {
  if (n === 0) return;
  printNumbers(n - 1);
  console.log(n);
}`,
      java: `static void printNumbers(int n) {
    if (n == 0) return;
    printNumbers(n - 1);
    System.out.println(n);
}`,
      cpp: `void printNumbers(int n) {
    if (n == 0) return;
    printNumbers(n - 1);
    cout << n << endl;
}`,
      c: `void printNumbers(int n) {
    if (n == 0) return;
    printNumbers(n - 1);
    printf("%d\\n", n);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  192: {
    code: {
      python: `def array_sum(nums):
    if not nums:
        return 0
    return nums[0] + array_sum(nums[1:])`,
      javascript: `function arraySum(nums) {
  if (nums.length === 0) return 0;
  return nums[0] + arraySum(nums.slice(1));
}`,
      java: `static int arraySum(int[] nums) {
    return sumFrom(nums, 0);
}

static int sumFrom(int[] nums, int i) {
    if (i == nums.length) return 0;
    return nums[i] + sumFrom(nums, i + 1);
}`,
      cpp: `int sumFrom(vector<int>& nums, int i) {
    if (i == nums.size()) return 0;
    return nums[i] + sumFrom(nums, i + 1);
}

int arraySum(vector<int>& nums) {
    return sumFrom(nums, 0);
}`,
      c: `int arraySum(int nums[], int n) {
    if (n == 0) return 0;
    return nums[n - 1] + arraySum(nums, n - 1);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  193: {
    code: {
      python: `def reverse_string(s):
    if s == "":
        return ""
    return reverse_string(s[1:]) + s[0]`,
      javascript: `function reverseString(s) {
  if (s === "") return "";
  return reverseString(s.slice(1)) + s[0];
}`,
      java: `static String reverseString(String s) {
    if (s.isEmpty()) return "";
    return reverseString(s.substring(1)) + s.charAt(0);
}`,
      cpp: `string reverseString(string s) {
    if (s.size() <= 1) return s;
    return reverseString(s.substr(1)) + s[0];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>"],
    },
  },
  194: {
    code: {
      python: `def is_palindrome_rec(s):
    if len(s) <= 1:
        return True
    if s[0] != s[-1]:
        return False
    return is_palindrome_rec(s[1:-1])`,
      javascript: `function isPalindromeRec(s) {
  if (s.length <= 1) return true;
  if (s[0] !== s[s.length - 1]) return false;
  return isPalindromeRec(s.slice(1, -1));
}`,
      java: `static boolean isPalindromeRec(String s) {
    if (s.length() <= 1) return true;
    if (s.charAt(0) != s.charAt(s.length() - 1)) return false;
    return isPalindromeRec(s.substring(1, s.length() - 1));
}`,
      cpp: `bool isPalindromeRec(string s) {
    if (s.size() <= 1) return true;
    if (s[0] != s[s.size() - 1]) return false;
    return isPalindromeRec(s.substr(1, s.size() - 2));
}`,
      c: `bool isPalBetween(char s[], int i, int j) {
    if (i >= j) return true;
    if (s[i] != s[j]) return false;
    return isPalBetween(s, i + 1, j - 1);
}

bool isPalindromeRec(char s[]) {
    return isPalBetween(s, 0, strlen(s) - 1);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  195: {
    code: {
      python: `def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return half * half * x`,
      javascript: `function power(x, n) {
  if (n === 0) return 1;
  const half = power(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}`,
      java: `static long power(long x, int n) {
    if (n == 0) return 1;
    long half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}`,
      cpp: `long long power(long long x, int n) {
    if (n == 0) return 1;
    long long half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}`,
      c: `long long power(long long x, int n) {
    if (n == 0) return 1;
    long long half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  196: {
    code: {
      python: `def count_paths(m, n):
    memo = {}
    def paths(r, c):
        if r == 0 or c == 0:
            return 1
        if (r, c) not in memo:
            memo[(r, c)] = paths(r - 1, c) + paths(r, c - 1)
        return memo[(r, c)]
    return paths(m - 1, n - 1)`,
      javascript: `function countPaths(m, n) {
  const memo = new Map();
  const paths = (r, c) => {
    if (r === 0 || c === 0) return 1;
    const key = r + "," + c;
    if (!memo.has(key)) memo.set(key, paths(r - 1, c) + paths(r, c - 1));
    return memo.get(key);
  };
  return paths(m - 1, n - 1);
}`,
      java: `static int paths(int r, int c, int[][] memo) {
    if (r == 0 || c == 0) return 1;
    if (memo[r][c] == 0) memo[r][c] = paths(r - 1, c, memo) + paths(r, c - 1, memo);
    return memo[r][c];
}

static int countPaths(int m, int n) {
    return paths(m - 1, n - 1, new int[m][n]);
}`,
      cpp: `int countPaths(int m, int n) {
    vector<vector<int>> ways(m, vector<int>(n, 1));
    for (int r = 1; r < m; r++) {
        for (int c = 1; c < n; c++) ways[r][c] = ways[r - 1][c] + ways[r][c - 1];
    }
    return ways[m - 1][n - 1];
}`,
      c: `int countPaths(int m, int n) {
    int ways[m][n];
    for (int r = 0; r < m; r++) {
        for (int c = 0; c < n; c++) ways[r][c] = (r == 0 || c == 0) ? 1 : ways[r - 1][c] + ways[r][c - 1];
    }
    return ways[m - 1][n - 1];
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  197: {
    code: {
      python: `def flood_fill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image
    def paint(r, c):
        if r < 0 or c < 0 or r >= len(image) or c >= len(image[0]) or image[r][c] != old:
            return
        image[r][c] = color
        paint(r + 1, c)
        paint(r - 1, c)
        paint(r, c + 1)
        paint(r, c - 1)
    paint(sr, sc)
    return image`,
      javascript: `function floodFill(image, sr, sc, color) {
  const old = image[sr][sc];
  if (old === color) return image;
  const paint = (r, c) => {
    if (r < 0 || c < 0 || r >= image.length || c >= image[0].length || image[r][c] !== old) return;
    image[r][c] = color;
    paint(r + 1, c);
    paint(r - 1, c);
    paint(r, c + 1);
    paint(r, c - 1);
  };
  paint(sr, sc);
  return image;
}`,
      java: `static void paint(int[][] image, int r, int c, int old, int color) {
    if (r < 0 || c < 0 || r >= image.length || c >= image[0].length || image[r][c] != old) return;
    image[r][c] = color;
    paint(image, r + 1, c, old, color);
    paint(image, r - 1, c, old, color);
    paint(image, r, c + 1, old, color);
    paint(image, r, c - 1, old, color);
}

static int[][] floodFill(int[][] image, int sr, int sc, int color) {
    int old = image[sr][sc];
    if (old != color) paint(image, sr, sc, old, color);
    return image;
}`,
      cpp: `void fill(vector<vector<int>>& image, int r, int c, int from, int to) {
    if (r < 0 || c < 0 || r >= image.size() || c >= image[0].size()) return;
    if (image[r][c] != from) return;
    image[r][c] = to;
    fill(image, r + 1, c, from, to);
    fill(image, r - 1, c, from, to);
    fill(image, r, c + 1, from, to);
    fill(image, r, c - 1, from, to);
}

vector<vector<int>> floodFill(vector<vector<int>> image, int sr, int sc, int color) {
    int from = image[sr][sc];
    if (from != color) fill(image, sr, sc, from, color);
    return image;
}`,
    },
  },
  198: {
    code: {
      python: `def hanoi(n, source, target, spare):
    if n == 0:
        return
    hanoi(n - 1, source, spare, target)
    print("Move disk", n, "from", source, "to", target)
    hanoi(n - 1, spare, target, source)`,
      javascript: `function hanoi(n, source, target, spare) {
  if (n === 0) return;
  hanoi(n - 1, source, spare, target);
  console.log("Move disk", n, "from", source, "to", target);
  hanoi(n - 1, spare, target, source);
}`,
      java: `static void hanoi(int n, String source, String target, String spare) {
    if (n == 0) return;
    hanoi(n - 1, source, spare, target);
    System.out.println("Move disk " + n + " from " + source + " to " + target);
    hanoi(n - 1, spare, target, source);
}`,
      cpp: `void hanoi(int n, string source, string target, string spare) {
    if (n == 0) return;
    hanoi(n - 1, source, spare, target);
    cout << "Move disk " << n << " from " << source << " to " << target << endl;
    hanoi(n - 1, spare, target, source);
}`,
      c: `void hanoi(int n, char source[], char target[], char spare[]) {
    if (n == 0) return;
    hanoi(n - 1, source, spare, target);
    printf("Move disk %d from %s to %s\\n", n, source, target);
    hanoi(n - 1, spare, target, source);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  199: {
    code: {
      python: `def subsets(nums):
    out = []
    def backtrack(i, chosen):
        if i == len(nums):
            out.append(chosen[:])
            return
        backtrack(i + 1, chosen)
        chosen.append(nums[i])
        backtrack(i + 1, chosen)
        chosen.pop()
    backtrack(0, [])
    return out`,
      javascript: `function subsets(nums) {
  const out = [];
  const chosen = [];
  const backtrack = (i) => {
    if (i === nums.length) {
      out.push([...chosen]);
      return;
    }
    backtrack(i + 1);
    chosen.push(nums[i]);
    backtrack(i + 1);
    chosen.pop();
  };
  backtrack(0);
  return out;
}`,
      java: `static void build(int[] nums, int i, List<Integer> chosen, List<List<Integer>> out) {
    if (i == nums.length) {
        out.add(new ArrayList<>(chosen));
        return;
    }
    build(nums, i + 1, chosen, out);
    chosen.add(nums[i]);
    build(nums, i + 1, chosen, out);
    chosen.remove(chosen.size() - 1);
}

static List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> out = new ArrayList<>();
    build(nums, 0, new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(vector<int>& nums, int i, vector<int>& now, vector<vector<int>>& out) {
    if (i == nums.size()) {
        out.push_back(now);
        return;
    }
    build(nums, i + 1, now, out);
    now.push_back(nums[i]);
    build(nums, i + 1, now, out);
    now.pop_back();
}

vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> out;
    vector<int> now;
    build(nums, 0, now, out);
    return out;
}`,
    },
  },
  200: {
    code: {
      python: `def subsets_with_dup(nums):
    nums = sorted(nums)
    out = []
    def backtrack(start, chosen):
        out.append(chosen[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            chosen.append(nums[i])
            backtrack(i + 1, chosen)
            chosen.pop()
    backtrack(0, [])
    return out`,
      javascript: `function subsetsWithDup(nums) {
  nums = nums.slice().sort((a, b) => a - b);
  const out = [];
  const chosen = [];
  const backtrack = (start) => {
    out.push([...chosen]);
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      chosen.push(nums[i]);
      backtrack(i + 1);
      chosen.pop();
    }
  };
  backtrack(0);
  return out;
}`,
      java: `static void build(int[] nums, int start, List<Integer> chosen, List<List<Integer>> out) {
    out.add(new ArrayList<>(chosen));
    for (int i = start; i < nums.length; i++) {
        if (i > start && nums[i] == nums[i - 1]) continue;
        chosen.add(nums[i]);
        build(nums, i + 1, chosen, out);
        chosen.remove(chosen.size() - 1);
    }
}

static List<List<Integer>> subsetsWithDup(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> out = new ArrayList<>();
    build(nums, 0, new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(vector<int>& nums, int start, vector<int>& now, vector<vector<int>>& out) {
    out.push_back(now);
    for (int i = start; i < nums.size(); i++) {
        if (i > start && nums[i] == nums[i - 1]) continue;
        now.push_back(nums[i]);
        build(nums, i + 1, now, out);
        now.pop_back();
    }
}

vector<vector<int>> subsetsWithDup(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    vector<int> now;
    build(nums, 0, now, out);
    return out;
}`,
    },
  },
  201: {
    code: {
      python: `def permutations(nums):
    out = []
    used = [False] * len(nums)
    def backtrack(chosen):
        if len(chosen) == len(nums):
            out.append(chosen[:])
            return
        for i in range(len(nums)):
            if not used[i]:
                used[i] = True
                chosen.append(nums[i])
                backtrack(chosen)
                chosen.pop()
                used[i] = False
    backtrack([])
    return out`,
      javascript: `function permutations(nums) {
  const out = [];
  const used = new Array(nums.length).fill(false);
  const chosen = [];
  const backtrack = () => {
    if (chosen.length === nums.length) {
      out.push([...chosen]);
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      chosen.push(nums[i]);
      backtrack();
      chosen.pop();
      used[i] = false;
    }
  };
  backtrack();
  return out;
}`,
      java: `static void build(int[] nums, boolean[] used, List<Integer> chosen, List<List<Integer>> out) {
    if (chosen.size() == nums.length) {
        out.add(new ArrayList<>(chosen));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        chosen.add(nums[i]);
        build(nums, used, chosen, out);
        chosen.remove(chosen.size() - 1);
        used[i] = false;
    }
}

static List<List<Integer>> permutations(int[] nums) {
    List<List<Integer>> out = new ArrayList<>();
    build(nums, new boolean[nums.length], new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(vector<int>& nums, vector<int>& used, vector<int>& now, vector<vector<int>>& out) {
    if (now.size() == nums.size()) {
        out.push_back(now);
        return;
    }
    for (int i = 0; i < nums.size(); i++) {
        if (used[i]) continue;
        used[i] = 1;
        now.push_back(nums[i]);
        build(nums, used, now, out);
        now.pop_back();
        used[i] = 0;
    }
}

vector<vector<int>> permutations(vector<int>& nums) {
    vector<vector<int>> out;
    vector<int> now;
    vector<int> used(nums.size(), 0);
    build(nums, used, now, out);
    return out;
}`,
    },
  },
  202: {
    code: {
      python: `def unique_permutations(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    out = []
    def backtrack(chosen):
        if len(chosen) == len(nums):
            out.append(chosen[:])
            return
        for x in counts:
            if counts[x] > 0:
                counts[x] -= 1
                chosen.append(x)
                backtrack(chosen)
                chosen.pop()
                counts[x] += 1
    backtrack([])
    return out`,
      javascript: `function uniquePermutations(nums) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  const out = [];
  const chosen = [];
  const backtrack = () => {
    if (chosen.length === nums.length) {
      out.push([...chosen]);
      return;
    }
    for (const [x, c] of counts) {
      if (c === 0) continue;
      counts.set(x, c - 1);
      chosen.push(x);
      backtrack();
      chosen.pop();
      counts.set(x, c);
    }
  };
  backtrack();
  return out;
}`,
      java: `static void build(int[] nums, boolean[] used, List<Integer> chosen, List<List<Integer>> out) {
    if (chosen.size() == nums.length) {
        out.add(new ArrayList<>(chosen));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
        used[i] = true;
        chosen.add(nums[i]);
        build(nums, used, chosen, out);
        chosen.remove(chosen.size() - 1);
        used[i] = false;
    }
}

static List<List<Integer>> uniquePermutations(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> out = new ArrayList<>();
    build(nums, new boolean[nums.length], new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(vector<int>& nums, vector<int>& used, vector<int>& now, vector<vector<int>>& out) {
    if (now.size() == nums.size()) {
        out.push_back(now);
        return;
    }
    for (int i = 0; i < nums.size(); i++) {
        if (used[i]) continue;
        if (i > 0 && nums[i] == nums[i - 1] && !used[i - 1]) continue;
        used[i] = 1;
        now.push_back(nums[i]);
        build(nums, used, now, out);
        now.pop_back();
        used[i] = 0;
    }
}

vector<vector<int>> uniquePermutations(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    vector<int> now;
    vector<int> used(nums.size(), 0);
    build(nums, used, now, out);
    return out;
}`,
    },
  },
  203: {
    code: {
      python: `def combine(n, k):
    out = []
    def backtrack(start, chosen):
        if len(chosen) == k:
            out.append(chosen[:])
            return
        for x in range(start, n + 1):
            chosen.append(x)
            backtrack(x + 1, chosen)
            chosen.pop()
    backtrack(1, [])
    return out`,
      javascript: `function combine(n, k) {
  const out = [];
  const chosen = [];
  const backtrack = (start) => {
    if (chosen.length === k) {
      out.push([...chosen]);
      return;
    }
    for (let x = start; x <= n; x++) {
      chosen.push(x);
      backtrack(x + 1);
      chosen.pop();
    }
  };
  backtrack(1);
  return out;
}`,
      java: `static void build(int n, int k, int start, List<Integer> chosen, List<List<Integer>> out) {
    if (chosen.size() == k) {
        out.add(new ArrayList<>(chosen));
        return;
    }
    for (int x = start; x <= n; x++) {
        chosen.add(x);
        build(n, k, x + 1, chosen, out);
        chosen.remove(chosen.size() - 1);
    }
}

static List<List<Integer>> combine(int n, int k) {
    List<List<Integer>> out = new ArrayList<>();
    build(n, k, 1, new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(int n, int k, int start, vector<int>& now, vector<vector<int>>& out) {
    if (now.size() == k) {
        out.push_back(now);
        return;
    }
    for (int x = start; x <= n; x++) {
        now.push_back(x);
        build(n, k, x + 1, now, out);
        now.pop_back();
    }
}

vector<vector<int>> combine(int n, int k) {
    vector<vector<int>> out;
    vector<int> now;
    build(n, k, 1, now, out);
    return out;
}`,
    },
  },
  204: {
    code: {
      python: `def combination_sum(candidates, target):
    out = []
    def backtrack(start, remaining, chosen):
        if remaining == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] <= remaining:
                chosen.append(candidates[i])
                backtrack(i, remaining - candidates[i], chosen)
                chosen.pop()
    backtrack(0, target, [])
    return out`,
      javascript: `function combinationSum(candidates, target) {
  const out = [];
  const chosen = [];
  const backtrack = (start, remaining) => {
    if (remaining === 0) {
      out.push([...chosen]);
      return;
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > remaining) continue;
      chosen.push(candidates[i]);
      backtrack(i, remaining - candidates[i]);
      chosen.pop();
    }
  };
  backtrack(0, target);
  return out;
}`,
      java: `static void build(int[] c, int start, int remaining, List<Integer> chosen, List<List<Integer>> out) {
    if (remaining == 0) {
        out.add(new ArrayList<>(chosen));
        return;
    }
    for (int i = start; i < c.length; i++) {
        if (c[i] > remaining) continue;
        chosen.add(c[i]);
        build(c, i, remaining - c[i], chosen, out);
        chosen.remove(chosen.size() - 1);
    }
}

static List<List<Integer>> combinationSum(int[] candidates, int target) {
    List<List<Integer>> out = new ArrayList<>();
    build(candidates, 0, target, new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(vector<int>& c, int start, int left, vector<int>& now, vector<vector<int>>& out) {
    if (left == 0) {
        out.push_back(now);
        return;
    }
    for (int i = start; i < c.size(); i++) {
        if (c[i] > left) continue;
        now.push_back(c[i]);
        build(c, i, left - c[i], now, out);
        now.pop_back();
    }
}

vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
    vector<vector<int>> out;
    vector<int> now;
    build(candidates, 0, target, now, out);
    return out;
}`,
    },
  },
  205: {
    code: {
      python: `def combination_sum_once(candidates, target):
    nums = sorted(candidates)
    out = []
    def backtrack(start, remaining, chosen):
        if remaining == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue
            if nums[i] > remaining:
                break
            chosen.append(nums[i])
            backtrack(i + 1, remaining - nums[i], chosen)
            chosen.pop()
    backtrack(0, target, [])
    return out`,
      javascript: `function combinationSumOnce(candidates, target) {
  const nums = candidates.slice().sort((a, b) => a - b);
  const out = [];
  const chosen = [];
  const backtrack = (start, remaining) => {
    if (remaining === 0) {
      out.push([...chosen]);
      return;
    }
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue;
      if (nums[i] > remaining) break;
      chosen.push(nums[i]);
      backtrack(i + 1, remaining - nums[i]);
      chosen.pop();
    }
  };
  backtrack(0, target);
  return out;
}`,
      java: `static void build(int[] c, int start, int remaining, List<Integer> chosen, List<List<Integer>> out) {
    if (remaining == 0) {
        out.add(new ArrayList<>(chosen));
        return;
    }
    for (int i = start; i < c.length; i++) {
        if (i > start && c[i] == c[i - 1]) continue;
        if (c[i] > remaining) break;
        chosen.add(c[i]);
        build(c, i + 1, remaining - c[i], chosen, out);
        chosen.remove(chosen.size() - 1);
    }
}

static List<List<Integer>> combinationSumOnce(int[] candidates, int target) {
    Arrays.sort(candidates);
    List<List<Integer>> out = new ArrayList<>();
    build(candidates, 0, target, new ArrayList<>(), out);
    return out;
}`,
      cpp: `void build(vector<int>& c, int start, int left, vector<int>& now, vector<vector<int>>& out) {
    if (left == 0) {
        out.push_back(now);
        return;
    }
    for (int i = start; i < c.size(); i++) {
        if (i > start && c[i] == c[i - 1]) continue;
        if (c[i] > left) break;
        now.push_back(c[i]);
        build(c, i + 1, left - c[i], now, out);
        now.pop_back();
    }
}

vector<vector<int>> combinationSumOnce(vector<int>& candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<vector<int>> out;
    vector<int> now;
    build(candidates, 0, target, now, out);
    return out;
}`,
    },
  },
  206: {
    code: {
      python: `def letter_combinations(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    if not digits:
        return []
    out = []
    def backtrack(i, text):
        if i == len(digits):
            out.append(text)
            return
        for ch in keys[digits[i]]:
            backtrack(i + 1, text + ch)
    backtrack(0, "")
    return out`,
      javascript: `function letterCombinations(digits) {
  const keys = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
  if (digits === "") return [];
  const out = [];
  const backtrack = (i, text) => {
    if (i === digits.length) {
      out.push(text);
      return;
    }
    for (const ch of keys[digits[i]]) backtrack(i + 1, text + ch);
  };
  backtrack(0, "");
  return out;
}`,
      java: `static String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

static void build(String digits, int i, String text, List<String> out) {
    if (i == digits.length()) {
        out.add(text);
        return;
    }
    String letters = KEYS[digits.charAt(i) - '0'];
    for (int k = 0; k < letters.length(); k++) build(digits, i + 1, text + letters.charAt(k), out);
}

static List<String> letterCombinations(String digits) {
    List<String> out = new ArrayList<>();
    if (!digits.isEmpty()) build(digits, 0, "", out);
    return out;
}`,
      cpp: `void build(string& digits, int i, string now, vector<string>& keys, vector<string>& out) {
    if (i == digits.size()) {
        out.push_back(now);
        return;
    }
    string letters = keys[digits[i] - '0'];
    for (char c : letters) build(digits, i + 1, now + c, keys, out);
}

vector<string> letterCombinations(string digits) {
    vector<string> out;
    if (digits.empty()) return out;
    vector<string> keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    build(digits, 0, "", keys, out);
    return out;
}`,
    },
  },
  207: {
    code: {
      python: `def generate_parentheses(n):
    out = []
    def backtrack(text, opened, closed):
        if len(text) == 2 * n:
            out.append(text)
            return
        if opened < n:
            backtrack(text + "(", opened + 1, closed)
        if closed < opened:
            backtrack(text + ")", opened, closed + 1)
    backtrack("", 0, 0)
    return out`,
      javascript: `function generateParentheses(n) {
  const out = [];
  const backtrack = (text, opened, closed) => {
    if (text.length === 2 * n) {
      out.push(text);
      return;
    }
    if (opened < n) backtrack(text + "(", opened + 1, closed);
    if (closed < opened) backtrack(text + ")", opened, closed + 1);
  };
  backtrack("", 0, 0);
  return out;
}`,
      java: `static void build(int n, String text, int opened, int closed, List<String> out) {
    if (text.length() == 2 * n) {
        out.add(text);
        return;
    }
    if (opened < n) build(n, text + "(", opened + 1, closed, out);
    if (closed < opened) build(n, text + ")", opened, closed + 1, out);
}

static List<String> generateParentheses(int n) {
    List<String> out = new ArrayList<>();
    build(n, "", 0, 0, out);
    return out;
}`,
      cpp: `void build(int open, int close, string now, vector<string>& out) {
    if (open == 0 && close == 0) {
        out.push_back(now);
        return;
    }
    if (open > 0) build(open - 1, close, now + "(", out);
    if (close > open) build(open, close - 1, now + ")", out);
}

vector<string> generateParentheses(int n) {
    vector<string> out;
    build(n, n, "", out);
    return out;
}`,
    },
  },
  208: {
    code: {
      python: `def palindrome_partitions(s):
    out = []
    def backtrack(start, parts):
        if start == len(s):
            out.append(parts[:])
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:
                parts.append(piece)
                backtrack(end, parts)
                parts.pop()
    backtrack(0, [])
    return out`,
      javascript: `function palindromePartitions(s) {
  const out = [];
  const parts = [];
  const isPal = (t) => {
    for (let i = 0, j = t.length - 1; i < j; i++, j--) if (t[i] !== t[j]) return false;
    return true;
  };
  const backtrack = (start) => {
    if (start === s.length) {
      out.push([...parts]);
      return;
    }
    for (let end = start + 1; end <= s.length; end++) {
      const piece = s.slice(start, end);
      if (!isPal(piece)) continue;
      parts.push(piece);
      backtrack(end);
      parts.pop();
    }
  };
  backtrack(0);
  return out;
}`,
      java: `static boolean isPal(String t) {
    for (int i = 0, j = t.length() - 1; i < j; i++, j--) {
        if (t.charAt(i) != t.charAt(j)) return false;
    }
    return true;
}

static void build(String s, int start, List<String> parts, List<List<String>> out) {
    if (start == s.length()) {
        out.add(new ArrayList<>(parts));
        return;
    }
    for (int end = start + 1; end <= s.length(); end++) {
        String piece = s.substring(start, end);
        if (!isPal(piece)) continue;
        parts.add(piece);
        build(s, end, parts, out);
        parts.remove(parts.size() - 1);
    }
}

static List<List<String>> palindromePartitions(String s) {
    List<List<String>> out = new ArrayList<>();
    build(s, 0, new ArrayList<>(), out);
    return out;
}`,
      cpp: `bool isPal(string& s, int i, int j) {
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}

void build(string& s, int start, vector<string>& now, vector<vector<string>>& out) {
    if (start == s.size()) {
        out.push_back(now);
        return;
    }
    for (int end = start + 1; end <= s.size(); end++) {
        if (!isPal(s, start, end - 1)) continue;
        now.push_back(s.substr(start, end - start));
        build(s, end, now, out);
        now.pop_back();
    }
}

vector<vector<string>> palindromePartitions(string s) {
    vector<vector<string>> out;
    vector<string> now;
    build(s, 0, now, out);
    return out;
}`,
    },
  },
  209: {
    code: {
      python: `def word_exists(board, word):
    rows, cols = len(board), len(board[0])
    def found(r, c, i):
        if i == len(word):
            return True
        if r < 0 or c < 0 or r >= rows or c >= cols or board[r][c] != word[i]:
            return False
        saved = board[r][c]
        board[r][c] = "#"
        ok = found(r + 1, c, i + 1) or found(r - 1, c, i + 1) or found(r, c + 1, i + 1) or found(r, c - 1, i + 1)
        board[r][c] = saved
        return ok
    return any(found(r, c, 0) for r in range(rows) for c in range(cols))`,
      javascript: `function wordExists(board, word) {
  const rows = board.length;
  const cols = board[0].length;
  const found = (r, c, i) => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== word[i]) return false;
    const saved = board[r][c];
    board[r][c] = "#";
    const ok = found(r + 1, c, i + 1) || found(r - 1, c, i + 1) || found(r, c + 1, i + 1) || found(r, c - 1, i + 1);
    board[r][c] = saved;
    return ok;
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (found(r, c, 0)) return true;
  return false;
}`,
      java: `static boolean found(char[][] board, String word, int r, int c, int i) {
    if (i == word.length()) return true;
    if (r < 0 || c < 0 || r >= board.length || c >= board[0].length || board[r][c] != word.charAt(i)) return false;
    char saved = board[r][c];
    board[r][c] = '#';
    boolean ok = found(board, word, r + 1, c, i + 1) || found(board, word, r - 1, c, i + 1)
        || found(board, word, r, c + 1, i + 1) || found(board, word, r, c - 1, i + 1);
    board[r][c] = saved;
    return ok;
}

static boolean wordExists(char[][] board, String word) {
    for (int r = 0; r < board.length; r++) {
        for (int c = 0; c < board[0].length; c++) {
            if (found(board, word, r, c, 0)) return true;
        }
    }
    return false;
}`,
      cpp: `bool walk(vector<vector<char>>& board, string& word, int r, int c, int i) {
    if (i == word.size()) return true;
    if (r < 0 || c < 0 || r >= board.size() || c >= board[0].size()) return false;
    if (board[r][c] != word[i]) return false;
    char keep = board[r][c];
    board[r][c] = '#';
    bool found = walk(board, word, r + 1, c, i + 1) || walk(board, word, r - 1, c, i + 1) || walk(board, word, r, c + 1, i + 1) || walk(board, word, r, c - 1, i + 1);
    board[r][c] = keep;
    return found;
}

bool wordExists(vector<vector<char>>& board, string word) {
    for (int r = 0; r < board.size(); r++) {
        for (int c = 0; c < board[0].size(); c++) {
            if (walk(board, word, r, c, 0)) return true;
        }
    }
    return false;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
    },
  },
  210: {
    code: {
      python: `def rat_paths(maze):
    n = len(maze)
    out = []
    if maze[0][0] == 0:
        return out
    seen = {(0, 0)}
    def walk(r, c, path):
        if (r, c) == (n - 1, n - 1):
            out.append(path)
            return
        for letter, dr, dc in (("D", 1, 0), ("L", 0, -1), ("R", 0, 1), ("U", -1, 0)):
            a, b = r + dr, c + dc
            if 0 <= a < n and 0 <= b < n and maze[a][b] == 1 and (a, b) not in seen:
                seen.add((a, b))
                walk(a, b, path + letter)
                seen.remove((a, b))
    walk(0, 0, "")
    return out`,
      javascript: `function ratPaths(maze) {
  const n = maze.length;
  const out = [];
  if (maze[0][0] === 0) return out;
  const seen = new Set(["0,0"]);
  const walk = (r, c, path) => {
    if (r === n - 1 && c === n - 1) {
      out.push(path);
      return;
    }
    for (const [letter, dr, dc] of [["D", 1, 0], ["L", 0, -1], ["R", 0, 1], ["U", -1, 0]]) {
      const a = r + dr;
      const b = c + dc;
      const key = a + "," + b;
      if (a >= 0 && a < n && b >= 0 && b < n && maze[a][b] === 1 && !seen.has(key)) {
        seen.add(key);
        walk(a, b, path + letter);
        seen.delete(key);
      }
    }
  };
  walk(0, 0, "");
  return out;
}`,
      java: `static void walk(int[][] maze, boolean[][] seen, int r, int c, String path, List<String> out) {
    int n = maze.length;
    if (r == n - 1 && c == n - 1) {
        out.add(path);
        return;
    }
    int[] dr = {1, 0, 0, -1};
    int[] dc = {0, -1, 1, 0};
    String letters = "DLRU";
    for (int k = 0; k < 4; k++) {
        int a = r + dr[k];
        int b = c + dc[k];
        if (a >= 0 && a < n && b >= 0 && b < n && maze[a][b] == 1 && !seen[a][b]) {
            seen[a][b] = true;
            walk(maze, seen, a, b, path + letters.charAt(k), out);
            seen[a][b] = false;
        }
    }
}

static List<String> ratPaths(int[][] maze) {
    List<String> out = new ArrayList<>();
    int n = maze.length;
    if (maze[0][0] == 0) return out;
    boolean[][] seen = new boolean[n][n];
    seen[0][0] = true;
    walk(maze, seen, 0, 0, "", out);
    return out;
}`,
      cpp: `void walk(vector<vector<int>>& maze, int r, int c, string path, vector<string>& out) {
    int n = maze.size();
    if (r < 0 || c < 0 || r >= n || c >= n || maze[r][c] != 1) return;
    if (r == n - 1 && c == n - 1) {
        out.push_back(path);
        return;
    }
    maze[r][c] = 2;
    walk(maze, r + 1, c, path + "D", out);
    walk(maze, r, c - 1, path + "L", out);
    walk(maze, r, c + 1, path + "R", out);
    walk(maze, r - 1, c, path + "U", out);
    maze[r][c] = 1;
}

vector<string> ratPaths(vector<vector<int>>& maze) {
    vector<string> out;
    walk(maze, 0, 0, "", out);
    return out;
}`,
    },
  },
  211: {
    code: {
      python: `def restore_ip(s):
    out = []
    def backtrack(start, parts):
        if len(parts) == 4:
            if start == len(s):
                out.append(".".join(parts))
            return
        for size in (1, 2, 3):
            piece = s[start:start + size]
            if len(piece) < size:
                break
            if (piece[0] == "0" and size > 1) or int(piece) > 255:
                continue
            parts.append(piece)
            backtrack(start + size, parts)
            parts.pop()
    backtrack(0, [])
    return out`,
      javascript: `function restoreIp(s) {
  const out = [];
  const parts = [];
  const backtrack = (start) => {
    if (parts.length === 4) {
      if (start === s.length) out.push(parts.join("."));
      return;
    }
    for (let size = 1; size <= 3; size++) {
      const piece = s.slice(start, start + size);
      if (piece.length < size) break;
      if ((piece[0] === "0" && size > 1) || Number(piece) > 255) continue;
      parts.push(piece);
      backtrack(start + size);
      parts.pop();
    }
  };
  backtrack(0);
  return out;
}`,
      java: `static void build(String s, int start, List<String> parts, List<String> out) {
    if (parts.size() == 4) {
        if (start == s.length()) out.add(String.join(".", parts));
        return;
    }
    for (int size = 1; size <= 3; size++) {
        if (start + size > s.length()) break;
        String piece = s.substring(start, start + size);
        if ((piece.charAt(0) == '0' && size > 1) || Integer.parseInt(piece) > 255) continue;
        parts.add(piece);
        build(s, start + size, parts, out);
        parts.remove(parts.size() - 1);
    }
}

static List<String> restoreIp(String s) {
    List<String> out = new ArrayList<>();
    build(s, 0, new ArrayList<>(), out);
    return out;
}`,
      cpp: `bool validPart(string p) {
    if (p.empty() || p.size() > 3) return false;
    if (p.size() > 1 && p[0] == '0') return false;
    return stoi(p) <= 255;
}

void build(string& s, int start, int parts, string now, vector<string>& out) {
    if (parts == 4) {
        if (start == s.size()) out.push_back(now);
        return;
    }
    for (int len = 1; len <= 3 && start + len <= s.size(); len++) {
        string p = s.substr(start, len);
        if (!validPart(p)) continue;
        build(s, start + len, parts + 1, parts == 0 ? p : now + "." + p, out);
    }
}

vector<string> restoreIp(string s) {
    vector<string> out;
    build(s, 0, 0, "", out);
    return out;
}`,
    },
  },
  212: {
    code: {
      python: `def gray_code(n):
    if n == 0:
        return [0]
    smaller = gray_code(n - 1)
    top = 1 << (n - 1)
    return smaller + [top + x for x in reversed(smaller)]`,
      javascript: `function grayCode(n) {
  if (n === 0) return [0];
  const smaller = grayCode(n - 1);
  const top = 1 << (n - 1);
  return [...smaller, ...smaller.slice().reverse().map((x) => top + x)];
}`,
      java: `static List<Integer> grayCode(int n) {
    List<Integer> out = new ArrayList<>();
    if (n == 0) {
        out.add(0);
        return out;
    }
    List<Integer> smaller = grayCode(n - 1);
    int top = 1 << (n - 1);
    out.addAll(smaller);
    for (int i = smaller.size() - 1; i >= 0; i--) out.add(top + smaller.get(i));
    return out;
}`,
      cpp: `vector<int> grayCode(int n) {
    if (n == 0) {
        vector<int> base = {0};
        return base;
    }
    vector<int> out = grayCode(n - 1);
    for (int i = out.size() - 1; i >= 0; i--) out.push_back(out[i] + (1 << (n - 1)));
    return out;
}`,
    },
  },
  213: {
    code: {
      python: `def solve_n_queens(n):
    out = []
    cols, downs, ups = set(), set(), set()
    placed = []
    def backtrack(r):
        if r == n:
            out.append(["." * c + "Q" + "." * (n - c - 1) for c in placed])
            return
        for c in range(n):
            if c in cols or r - c in downs or r + c in ups:
                continue
            cols.add(c)
            downs.add(r - c)
            ups.add(r + c)
            placed.append(c)
            backtrack(r + 1)
            placed.pop()
            cols.remove(c)
            downs.remove(r - c)
            ups.remove(r + c)
    backtrack(0)
    return out`,
      javascript: `function solveNQueens(n) {
  const out = [];
  const cols = new Set();
  const downs = new Set();
  const ups = new Set();
  const placed = [];
  const backtrack = (r) => {
    if (r === n) {
      out.push(placed.map((c) => ".".repeat(c) + "Q" + ".".repeat(n - c - 1)));
      return;
    }
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || downs.has(r - c) || ups.has(r + c)) continue;
      cols.add(c);
      downs.add(r - c);
      ups.add(r + c);
      placed.push(c);
      backtrack(r + 1);
      placed.pop();
      cols.delete(c);
      downs.delete(r - c);
      ups.delete(r + c);
    }
  };
  backtrack(0);
  return out;
}`,
      java: `static void place(int n, int r, int[] cols, List<List<String>> out) {
    if (r == n) {
        List<String> board = new ArrayList<>();
        for (int c : cols) {
            String row = "";
            for (int k = 0; k < n; k++) row += k == c ? "Q" : ".";
            board.add(row);
        }
        out.add(board);
        return;
    }
    for (int c = 0; c < n; c++) {
        boolean ok = true;
        for (int q = 0; q < r; q++) {
            if (cols[q] == c || Math.abs(cols[q] - c) == r - q) {
                ok = false;
                break;
            }
        }
        if (!ok) continue;
        cols[r] = c;
        place(n, r + 1, cols, out);
    }
}

static List<List<String>> solveNQueens(int n) {
    List<List<String>> out = new ArrayList<>();
    place(n, 0, new int[n], out);
    return out;
}`,
      cpp: `bool safe(vector<string>& board, int r, int c) {
    int n = board.size();
    for (int i = 0; i < r; i++) {
        if (board[i][c] == 'Q') return false;
        int d = r - i;
        if (c - d >= 0 && board[i][c - d] == 'Q') return false;
        if (c + d < n && board[i][c + d] == 'Q') return false;
    }
    return true;
}

void place(vector<string>& board, int r, vector<vector<string>>& out) {
    if (r == board.size()) {
        out.push_back(board);
        return;
    }
    for (int c = 0; c < board.size(); c++) {
        if (!safe(board, r, c)) continue;
        board[r][c] = 'Q';
        place(board, r + 1, out);
        board[r][c] = '.';
    }
}

vector<vector<string>> solveNQueens(int n) {
    vector<vector<string>> out;
    vector<string> board(n, string(n, '.'));
    place(board, 0, out);
    return out;
}`,
    },
  },
  214: {
    code: {
      python: `def solve_sudoku(board):
    def allowed(r, c, d):
        for i in range(9):
            if board[r][i] == d or board[i][c] == d:
                return False
            if board[3 * (r // 3) + i // 3][3 * (c // 3) + i % 3] == d:
                return False
        return True
    def solve():
        for r in range(9):
            for c in range(9):
                if board[r][c] == ".":
                    for d in "123456789":
                        if allowed(r, c, d):
                            board[r][c] = d
                            if solve():
                                return True
                            board[r][c] = "."
                    return False
        return True
    solve()`,
      javascript: `function solveSudoku(board) {
  const allowed = (r, c, d) => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === d || board[i][c] === d) return false;
      if (board[3 * Math.floor(r / 3) + Math.floor(i / 3)][3 * Math.floor(c / 3) + (i % 3)] === d) return false;
    }
    return true;
  };
  const solve = () => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] !== ".") continue;
        for (const d of "123456789") {
          if (!allowed(r, c, d)) continue;
          board[r][c] = d;
          if (solve()) return true;
          board[r][c] = ".";
        }
        return false;
      }
    }
    return true;
  };
  solve();
}`,
      java: `static boolean allowed(char[][] board, int r, int c, char d) {
    for (int i = 0; i < 9; i++) {
        if (board[r][i] == d || board[i][c] == d) return false;
        if (board[3 * (r / 3) + i / 3][3 * (c / 3) + i % 3] == d) return false;
    }
    return true;
}

static boolean solve(char[][] board) {
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            if (board[r][c] != '.') continue;
            for (char d = '1'; d <= '9'; d++) {
                if (!allowed(board, r, c, d)) continue;
                board[r][c] = d;
                if (solve(board)) return true;
                board[r][c] = '.';
            }
            return false;
        }
    }
    return true;
}

static void solveSudoku(char[][] board) {
    solve(board);
}`,
      cpp: `bool fits(vector<vector<char>>& board, int r, int c, char d) {
    for (int i = 0; i < 9; i++) {
        if (board[r][i] == d || board[i][c] == d) return false;
        if (board[r / 3 * 3 + i / 3][c / 3 * 3 + i % 3] == d) return false;
    }
    return true;
}

bool solve(vector<vector<char>>& board) {
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            if (board[r][c] != '.') continue;
            for (char d = '1'; d <= '9'; d++) {
                if (!fits(board, r, c, d)) continue;
                board[r][c] = d;
                if (solve(board)) return true;
                board[r][c] = '.';
            }
            return false;
        }
    }
    return true;
}

void solveSudoku(vector<vector<char>>& board) {
    solve(board);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
    },
  },
  215: {
    code: {
      python: `def word_break_all(s, words):
    words = set(words)
    memo = {}
    def sentences(start):
        if start == len(s):
            return [""]
        if start in memo:
            return memo[start]
        out = []
        for end in range(start + 1, len(s) + 1):
            word = s[start:end]
            if word in words:
                for rest in sentences(end):
                    out.append(word + (" " + rest if rest else ""))
        memo[start] = out
        return out
    return sentences(0)`,
      javascript: `function wordBreakAll(s, words) {
  const dict = new Set(words);
  const memo = new Map();
  const sentences = (start) => {
    if (start === s.length) return [""];
    if (memo.has(start)) return memo.get(start);
    const out = [];
    for (let end = start + 1; end <= s.length; end++) {
      const word = s.slice(start, end);
      if (!dict.has(word)) continue;
      for (const rest of sentences(end)) out.push(rest ? word + " " + rest : word);
    }
    memo.set(start, out);
    return out;
  };
  return sentences(0);
}`,
      java: `static List<String> sentences(String s, int start, Set<String> dict, Map<Integer, List<String>> memo) {
    if (memo.containsKey(start)) return memo.get(start);
    List<String> out = new ArrayList<>();
    if (start == s.length()) {
        out.add("");
        return out;
    }
    for (int end = start + 1; end <= s.length(); end++) {
        String word = s.substring(start, end);
        if (!dict.contains(word)) continue;
        for (String rest : sentences(s, end, dict, memo)) out.add(rest.isEmpty() ? word : word + " " + rest);
    }
    memo.put(start, out);
    return out;
}

static List<String> wordBreakAll(String s, String[] words) {
    Set<String> dict = new HashSet<>();
    for (String w : words) dict.add(w);
    return sentences(s, 0, dict, new HashMap<>());
}`,
      cpp: `vector<string> from(string& s, int start, vector<string>& words, vector<vector<string>>& memo, vector<int>& done) {
    if (done[start]) return memo[start];
    vector<string> out;
    if (start == s.size()) {
        out.push_back("");
    } else {
        for (string w : words) {
            if (s.substr(start, w.size()) != w) continue;
            vector<string> rest = from(s, start + w.size(), words, memo, done);
            for (string r : rest) out.push_back(r.empty() ? w : w + " " + r);
        }
    }
    memo[start] = out;
    done[start] = 1;
    return out;
}

vector<string> wordBreakAll(string s, vector<string> words) {
    vector<vector<string>> memo(s.size() + 1);
    vector<int> done(s.size() + 1, 0);
    return from(s, 0, words, memo, done);
}`,
    },
  },
};
