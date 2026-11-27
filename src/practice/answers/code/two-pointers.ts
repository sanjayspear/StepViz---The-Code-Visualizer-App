// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in two-pointers, per language. The explanations are hand-written in ../two-pointers.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  111: {
    code: {
      python: `def two_sum_sorted(nums, target):
    i, j = 0, len(nums) - 1
    while i < j:
        s = nums[i] + nums[j]
        if s == target:
            return [i, j]
        if s < target:
            i += 1
        else:
            j -= 1`,
      javascript: `function twoSumSorted(nums, target) {
  let i = 0;
  let j = nums.length - 1;
  while (i < j) {
    const s = nums[i] + nums[j];
    if (s === target) return [i, j];
    if (s < target) i++;
    else j--;
  }
  return [];
}`,
      java: `static int[] twoSumSorted(int[] nums, int target) {
    int i = 0;
    int j = nums.length - 1;
    while (i < j) {
        int s = nums[i] + nums[j];
        if (s == target) return new int[] {i, j};
        if (s < target) i++;
        else j--;
    }
    return new int[0];
}`,
      cpp: `vector<int> twoSumSorted(vector<int>& nums, int target) {
    int i = 0;
    int j = nums.size() - 1;
    while (i < j) {
        int s = nums[i] + nums[j];
        if (s == target) {
        vector<int> out;
        out.push_back(i);
        out.push_back(j);
        return out;
        }
        if (s < target) i++;
        else j--;
    }
    vector<int> none;
    return none;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  112: {
    code: {
      python: `def reverse_vowels(s):
    chars = list(s)
    i, j = 0, len(chars) - 1
    vowels = "aeiouAEIOU"
    while i < j:
        if chars[i] not in vowels:
            i += 1
        elif chars[j] not in vowels:
            j -= 1
        else:
            chars[i], chars[j] = chars[j], chars[i]
            i += 1
            j -= 1
    return "".join(chars)`,
      javascript: `function reverseVowels(s) {
  const chars = [...s];
  const vowels = "aeiouAEIOU";
  let i = 0;
  let j = chars.length - 1;
  while (i < j) {
    if (!vowels.includes(chars[i])) i++;
    else if (!vowels.includes(chars[j])) j--;
    else {
      [chars[i], chars[j]] = [chars[j], chars[i]];
      i++;
      j--;
    }
  }
  return chars.join("");
}`,
      java: `static boolean vowel(char c) {
    return "aeiouAEIOU".indexOf(c) >= 0;
}

static String reverseVowels(String s) {
    char[] chars = s.toCharArray();
    int i = 0;
    int j = chars.length - 1;
    while (i < j) {
        if (!vowel(chars[i])) i++;
        else if (!vowel(chars[j])) j--;
        else {
            char t = chars[i];
            chars[i] = chars[j];
            chars[j] = t;
            i++;
            j--;
        }
    }
    return new String(chars);
}`,
      cpp: `bool vowel(char c) {
    string v = "aeiouAEIOU";
    return v.find(c) != string::npos;
}

string reverseVowels(string s) {
    int i = 0;
    int j = s.size() - 1;
    while (i < j) {
        if (!vowel(s[i])) i++;
        else if (!vowel(s[j])) j--;
        else {
            char t = s[i];
            s[i] = s[j];
            s[j] = t;
            i++;
            j--;
        }
    }
    return s;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  113: {
    code: {
      python: `def remove_element(nums, val):
    k = 0
    for x in nums:
        if x != val:
            nums[k] = x
            k += 1
    return k`,
      javascript: `function removeElement(nums, val) {
  let k = 0;
  for (const x of nums) if (x !== val) nums[k++] = x;
  return k;
}`,
      java: `static int removeElement(int[] nums, int val) {
    int k = 0;
    for (int x : nums) {
        if (x != val) {
            nums[k] = x;
            k++;
        }
    }
    return k;
}`,
      cpp: `int removeElement(vector<int>& nums, int val) {
    int k = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] != val) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
      c: `int removeElement(int nums[], int n, int val) {
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] != val) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  114: {
    code: {
      python: `def sorted_squares(nums):
    n = len(nums)
    out = [0] * n
    i, j = 0, n - 1
    for w in range(n - 1, -1, -1):
        if abs(nums[i]) > abs(nums[j]):
            out[w] = nums[i] * nums[i]
            i += 1
        else:
            out[w] = nums[j] * nums[j]
            j -= 1
    return out`,
      javascript: `function sortedSquares(nums) {
  const n = nums.length;
  const out = new Array(n).fill(0);
  let i = 0;
  let j = n - 1;
  for (let w = n - 1; w >= 0; w--) {
    if (Math.abs(nums[i]) > Math.abs(nums[j])) out[w] = nums[i] * nums[i++];
    else out[w] = nums[j] * nums[j--];
  }
  return out;
}`,
      java: `static int[] sortedSquares(int[] nums) {
    int n = nums.length;
    int[] out = new int[n];
    int i = 0;
    int j = n - 1;
    for (int w = n - 1; w >= 0; w--) {
        if (Math.abs(nums[i]) > Math.abs(nums[j])) {
            out[w] = nums[i] * nums[i];
            i++;
        } else {
            out[w] = nums[j] * nums[j];
            j--;
        }
    }
    return out;
}`,
      cpp: `vector<int> sortedSquares(vector<int>& nums) {
    int n = nums.size();
    vector<int> out(n, 0);
    int i = 0;
    int j = n - 1;
    for (int w = n - 1; w >= 0; w--) {
        if (abs(nums[i]) > abs(nums[j])) {
            out[w] = nums[i] * nums[i];
            i++;
        } else {
            out[w] = nums[j] * nums[j];
            j--;
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  115: {
    code: {
      python: `def merge_into(a, m, b, n):
    i, j, w = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and a[i] > b[j]:
            a[w] = a[i]
            i -= 1
        else:
            a[w] = b[j]
            j -= 1
        w -= 1`,
      javascript: `function mergeInto(a, m, b, n) {
  let i = m - 1;
  let j = n - 1;
  let w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && a[i] > b[j]) a[w--] = a[i--];
    else a[w--] = b[j--];
  }
}`,
      java: `static void mergeInto(int[] a, int m, int[] b, int n) {
    int i = m - 1;
    int j = n - 1;
    int w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && a[i] > b[j]) {
            a[w] = a[i];
            i--;
        } else {
            a[w] = b[j];
            j--;
        }
        w--;
    }
}`,
      cpp: `void mergeInto(vector<int>& a, int m, vector<int>& b, int n) {
    int i = m - 1;
    int j = n - 1;
    int w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && a[i] > b[j]) {
            a[w] = a[i];
            i--;
        } else {
            a[w] = b[j];
            j--;
        }
        w--;
    }
}`,
      c: `void mergeInto(int a[], int m, int b[], int n) {
    int i = m - 1;
    int j = n - 1;
    int w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && a[i] > b[j]) {
            a[w] = a[i];
            i--;
        } else {
            a[w] = b[j];
            j--;
        }
        w--;
    }
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  116: {
    code: {
      python: `def negatives_first(nums):
    k = 0
    for i in range(len(nums)):
        if nums[i] < 0:
            nums[i], nums[k] = nums[k], nums[i]
            k += 1`,
      javascript: `function negativesFirst(nums) {
  let k = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] < 0) {
      [nums[i], nums[k]] = [nums[k], nums[i]];
      k++;
    }
  }
}`,
      java: `static void negativesFirst(int[] nums) {
    int k = 0;
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] < 0) {
            int t = nums[i];
            nums[i] = nums[k];
            nums[k] = t;
            k++;
        }
    }
}`,
      cpp: `void negativesFirst(vector<int>& nums) {
    int k = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] < 0) {
            int t = nums[i];
            nums[i] = nums[k];
            nums[k] = t;
            k++;
        }
    }
}`,
      c: `void negativesFirst(int nums[], int n) {
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (nums[i] < 0) {
            int t = nums[i];
            nums[i] = nums[k];
            nums[k] = t;
            k++;
        }
    }
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  117: {
    code: {
      python: `def backspace_compare(s, t):
    def real(text):
        out = []
        for ch in text:
            if ch == "#":
                if out:
                    out.pop()
            else:
                out.append(ch)
        return out
    return real(s) == real(t)`,
      javascript: `function backspaceCompare(s, t) {
  const real = (text) => {
    const out = [];
    for (const ch of text) {
      if (ch === "#") out.pop();
      else out.push(ch);
    }
    return out.join("");
  };
  return real(s) === real(t);
}`,
      java: `static String real(String text) {
    StringBuilder out = new StringBuilder();
    for (int i = 0; i < text.length(); i++) {
        char c = text.charAt(i);
        if (c == '#') {
            if (out.length() > 0) out.deleteCharAt(out.length() - 1);
        } else {
            out.append(c);
        }
    }
    return out.toString();
}

static boolean backspaceCompare(String s, String t) {
    return real(s).equals(real(t));
}`,
      cpp: `string real(string text) {
    string out = "";
    for (char c : text) {
        if (c == '#') {
            if (!out.empty()) out.pop_back();
        } else {
            out.push_back(c);
        }
    }
    return out;
}

bool backspaceCompare(string s, string t) {
    return real(s) == real(t);
}`,
      c: `void real(char text[], char out[]) {
    int len = 0;
    for (int i = 0; text[i] != '\\0'; i++) {
        if (text[i] == '#') {
            if (len > 0) len--;
        } else {
            out[len] = text[i];
            len++;
        }
    }
    out[len] = '\\0';
}

bool backspaceCompare(char s[], char t[]) {
    char a[strlen(s) + 1];
    char b[strlen(t) + 1];
    real(s, a);
    real(t, b);
    return strcmp(a, b) == 0;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  118: {
    code: {
      python: `def palindrome_after_one_delete(s):
    def is_pal(i, j):
        while i < j:
            if s[i] != s[j]:
                return False
            i += 1
            j -= 1
        return True
    i, j = 0, len(s) - 1
    while i < j:
        if s[i] != s[j]:
            return is_pal(i + 1, j) or is_pal(i, j - 1)
        i += 1
        j -= 1
    return True`,
      javascript: `function palindromeAfterOneDelete(s) {
  const isPal = (i, j) => {
    while (i < j) if (s[i++] !== s[j--]) return false;
    return true;
  };
  let i = 0;
  let j = s.length - 1;
  while (i < j) {
    if (s[i] !== s[j]) return isPal(i + 1, j) || isPal(i, j - 1);
    i++;
    j--;
  }
  return true;
}`,
      java: `static boolean isPal(String s, int i, int j) {
    while (i < j) {
        if (s.charAt(i) != s.charAt(j)) return false;
        i++;
        j--;
    }
    return true;
}

static boolean palindromeAfterOneDelete(String s) {
    int i = 0;
    int j = s.length() - 1;
    while (i < j) {
        if (s.charAt(i) != s.charAt(j)) return isPal(s, i + 1, j) || isPal(s, i, j - 1);
        i++;
        j--;
    }
    return true;
}`,
      cpp: `bool isPal(string s, int i, int j) {
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}

bool palindromeAfterOneDelete(string s) {
    int i = 0;
    int j = s.size() - 1;
    while (i < j) {
        if (s[i] != s[j]) return isPal(s, i + 1, j) || isPal(s, i, j - 1);
        i++;
        j--;
    }
    return true;
}`,
      c: `bool isPal(char s[], int i, int j) {
    while (i < j) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}

bool palindromeAfterOneDelete(char s[]) {
    int i = 0;
    int j = strlen(s) - 1;
    while (i < j) {
        if (s[i] != s[j]) return isPal(s, i + 1, j) || isPal(s, i, j - 1);
        i++;
        j--;
    }
    return true;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  119: {
    code: {
      python: `def has_pair_with_difference(nums, k):
    i, j = 0, 1
    while j < len(nums):
        if i == j:
            j += 1
            continue
        d = nums[j] - nums[i]
        if d == k:
            return True
        if d < k:
            j += 1
        else:
            i += 1
    return False`,
      javascript: `function hasPairWithDifference(nums, k) {
  let i = 0;
  let j = 1;
  while (j < nums.length) {
    if (i === j) {
      j++;
      continue;
    }
    const d = nums[j] - nums[i];
    if (d === k) return true;
    if (d < k) j++;
    else i++;
  }
  return false;
}`,
      java: `static boolean hasPairWithDifference(int[] nums, int k) {
    int i = 0;
    int j = 1;
    while (j < nums.length) {
        if (i == j) {
            j++;
            continue;
        }
        int d = nums[j] - nums[i];
        if (d == k) return true;
        if (d < k) j++;
        else i++;
    }
    return false;
}`,
      cpp: `bool hasPairWithDifference(vector<int>& nums, int k) {
    int i = 0;
    int j = 1;
    while (j < nums.size()) {
        if (i == j) {
            j++;
            continue;
        }
        int d = nums[j] - nums[i];
        if (d == k) return true;
        if (d < k) j++;
        else i++;
    }
    return false;
}`,
      c: `bool hasPairWithDifference(int nums[], int n, int k) {
    int i = 0;
    int j = 1;
    while (j < n) {
        if (i == j) {
            j++;
            continue;
        }
        int d = nums[j] - nums[i];
        if (d == k) return true;
        if (d < k) j++;
        else i++;
    }
    return false;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  120: {
    code: {
      python: `def max_area(height):
    i, j = 0, len(height) - 1
    best = 0
    while i < j:
        best = max(best, (j - i) * min(height[i], height[j]))
        if height[i] < height[j]:
            i += 1
        else:
            j -= 1
    return best`,
      javascript: `function maxArea(height) {
  let i = 0;
  let j = height.length - 1;
  let best = 0;
  while (i < j) {
    best = Math.max(best, (j - i) * Math.min(height[i], height[j]));
    if (height[i] < height[j]) i++;
    else j--;
  }
  return best;
}`,
      java: `static int maxArea(int[] height) {
    int i = 0;
    int j = height.length - 1;
    int best = 0;
    while (i < j) {
        best = Math.max(best, (j - i) * Math.min(height[i], height[j]));
        if (height[i] < height[j]) i++;
        else j--;
    }
    return best;
}`,
      cpp: `int maxArea(vector<int>& height) {
    int i = 0;
    int j = height.size() - 1;
    int best = 0;
    while (i < j) {
        best = max(best, (j - i) * min(height[i], height[j]));
        if (height[i] < height[j]) i++;
        else j--;
    }
    return best;
}`,
      c: `int maxArea(int height[], int n) {
    int i = 0;
    int j = n - 1;
    int best = 0;
    while (i < j) {
        int h = height[i] < height[j] ? height[i] : height[j];
        if ((j - i) * h > best) best = (j - i) * h;
        if (height[i] < height[j]) i++;
        else j--;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  121: {
    code: {
      python: `def three_sum(nums):
    nums = sorted(nums)
    out = []
    for i in range(len(nums)):
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            s = nums[i] + nums[lo] + nums[hi]
            if s < 0:
                lo += 1
            elif s > 0:
                hi -= 1
            else:
                out.append([nums[i], nums[lo], nums[hi]])
                while lo < hi and nums[lo] == nums[lo + 1]:
                    lo += 1
                lo += 1
                hi -= 1
    return out`,
      javascript: `function threeSum(nums) {
  nums = nums.slice().sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let lo = i + 1;
    let hi = nums.length - 1;
    while (lo < hi) {
      const s = nums[i] + nums[lo] + nums[hi];
      if (s < 0) lo++;
      else if (s > 0) hi--;
      else {
        out.push([nums[i], nums[lo], nums[hi]]);
        while (lo < hi && nums[lo] === nums[lo + 1]) lo++;
        lo++;
        hi--;
      }
    }
  }
  return out;
}`,
      java: `static List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> out = new ArrayList<>();
    for (int i = 0; i < nums.length; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int lo = i + 1;
        int hi = nums.length - 1;
        while (lo < hi) {
            int s = nums[i] + nums[lo] + nums[hi];
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                List<Integer> t = new ArrayList<>();
                t.add(nums[i]);
                t.add(nums[lo]);
                t.add(nums[hi]);
                out.add(t);
                while (lo < hi && nums[lo] == nums[lo + 1]) lo++;
                lo++;
                hi--;
            }
        }
    }
    return out;
}`,
      cpp: `vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    for (int i = 0; i < nums.size(); i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int lo = i + 1;
        int hi = nums.size() - 1;
        while (lo < hi) {
            int s = nums[i] + nums[lo] + nums[hi];
            if (s < 0) lo++;
            else if (s > 0) hi--;
            else {
                vector<int> t;
                t.push_back(nums[i]);
                t.push_back(nums[lo]);
                t.push_back(nums[hi]);
                out.push_back(t);
                while (lo < hi && nums[lo] == nums[lo + 1]) lo++;
                lo++;
                hi--;
            }
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  122: {
    code: {
      python: `def three_sum_closest(nums, target):
    nums = sorted(nums)
    best = nums[0] + nums[1] + nums[2]
    for i in range(len(nums) - 2):
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            s = nums[i] + nums[lo] + nums[hi]
            if abs(s - target) < abs(best - target):
                best = s
            if s < target:
                lo += 1
            elif s > target:
                hi -= 1
            else:
                return s
    return best`,
      javascript: `function threeSumClosest(nums, target) {
  nums = nums.slice().sort((a, b) => a - b);
  let best = nums[0] + nums[1] + nums[2];
  for (let i = 0; i < nums.length - 2; i++) {
    let lo = i + 1;
    let hi = nums.length - 1;
    while (lo < hi) {
      const s = nums[i] + nums[lo] + nums[hi];
      if (Math.abs(s - target) < Math.abs(best - target)) best = s;
      if (s < target) lo++;
      else if (s > target) hi--;
      else return s;
    }
  }
  return best;
}`,
      java: `static int threeSumClosest(int[] nums, int target) {
    Arrays.sort(nums);
    int best = nums[0] + nums[1] + nums[2];
    for (int i = 0; i < nums.length - 2; i++) {
        int lo = i + 1;
        int hi = nums.length - 1;
        while (lo < hi) {
            int s = nums[i] + nums[lo] + nums[hi];
            if (Math.abs(s - target) < Math.abs(best - target)) best = s;
            if (s < target) lo++;
            else if (s > target) hi--;
            else return s;
        }
    }
    return best;
}`,
      cpp: `int threeSumClosest(vector<int>& nums, int target) {
    sort(nums.begin(), nums.end());
    int best = nums[0] + nums[1] + nums[2];
    for (int i = 0; i + 2 < nums.size(); i++) {
        int lo = i + 1;
        int hi = nums.size() - 1;
        while (lo < hi) {
            int s = nums[i] + nums[lo] + nums[hi];
            if (abs(s - target) < abs(best - target)) best = s;
            if (s < target) lo++;
            else if (s > target) hi--;
            else return s;
        }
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

int threeSumClosest(int nums[], int n, int target) {
    insertionSort(nums, n);
    int best = nums[0] + nums[1] + nums[2];
    for (int i = 0; i + 2 < n; i++) {
        int lo = i + 1;
        int hi = n - 1;
        while (lo < hi) {
            int s = nums[i] + nums[lo] + nums[hi];
            if (abs(s - target) < abs(best - target)) best = s;
            if (s < target) lo++;
            else if (s > target) hi--;
            else return s;
        }
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  123: {
    code: {
      python: `def four_sum(nums, target):
    nums = sorted(nums)
    out = []
    n = len(nums)
    for a in range(n):
        if a > 0 and nums[a] == nums[a - 1]:
            continue
        for b in range(a + 1, n):
            if b > a + 1 and nums[b] == nums[b - 1]:
                continue
            lo, hi = b + 1, n - 1
            while lo < hi:
                s = nums[a] + nums[b] + nums[lo] + nums[hi]
                if s < target:
                    lo += 1
                elif s > target:
                    hi -= 1
                else:
                    out.append([nums[a], nums[b], nums[lo], nums[hi]])
                    while lo < hi and nums[lo] == nums[lo + 1]:
                        lo += 1
                    lo += 1
                    hi -= 1
    return out`,
      javascript: `function fourSum(nums, target) {
  nums = nums.slice().sort((a, b) => a - b);
  const out = [];
  const n = nums.length;
  for (let a = 0; a < n; a++) {
    if (a > 0 && nums[a] === nums[a - 1]) continue;
    for (let b = a + 1; b < n; b++) {
      if (b > a + 1 && nums[b] === nums[b - 1]) continue;
      let lo = b + 1;
      let hi = n - 1;
      while (lo < hi) {
        const s = nums[a] + nums[b] + nums[lo] + nums[hi];
        if (s < target) lo++;
        else if (s > target) hi--;
        else {
          out.push([nums[a], nums[b], nums[lo], nums[hi]]);
          while (lo < hi && nums[lo] === nums[lo + 1]) lo++;
          lo++;
          hi--;
        }
      }
    }
  }
  return out;
}`,
      java: `static List<List<Integer>> fourSum(int[] nums, int target) {
    Arrays.sort(nums);
    List<List<Integer>> out = new ArrayList<>();
    int n = nums.length;
    for (int a = 0; a < n; a++) {
        if (a > 0 && nums[a] == nums[a - 1]) continue;
        for (int b = a + 1; b < n; b++) {
            if (b > a + 1 && nums[b] == nums[b - 1]) continue;
            int lo = b + 1;
            int hi = n - 1;
            while (lo < hi) {
                int s = nums[a] + nums[b] + nums[lo] + nums[hi];
                if (s < target) lo++;
                else if (s > target) hi--;
                else {
                    List<Integer> t = new ArrayList<>();
                    t.add(nums[a]);
                    t.add(nums[b]);
                    t.add(nums[lo]);
                    t.add(nums[hi]);
                    out.add(t);
                    while (lo < hi && nums[lo] == nums[lo + 1]) lo++;
                    lo++;
                    hi--;
                }
            }
        }
    }
    return out;
}`,
      cpp: `vector<vector<int>> fourSum(vector<int>& nums, int target) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    int n = nums.size();
    for (int a = 0; a < n; a++) {
        if (a > 0 && nums[a] == nums[a - 1]) continue;
        for (int b = a + 1; b < n; b++) {
            if (b > a + 1 && nums[b] == nums[b - 1]) continue;
            int lo = b + 1;
            int hi = n - 1;
            while (lo < hi) {
                int s = nums[a] + nums[b] + nums[lo] + nums[hi];
                if (s < target) lo++;
                else if (s > target) hi--;
                else {
                    vector<int> t;
                    t.push_back(nums[a]);
                    t.push_back(nums[b]);
                    t.push_back(nums[lo]);
                    t.push_back(nums[hi]);
                    out.push_back(t);
                    while (lo < hi && nums[lo] == nums[lo + 1]) lo++;
                    lo++;
                    hi--;
                }
            }
        }
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  124: {
    code: {
      python: `def sort_colors(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1`,
      javascript: `function sortColors(nums) {
  let low = 0;
  let mid = 0;
  let high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++;
      mid++;
    } else if (nums[mid] === 1) mid++;
    else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;
    }
  }
}`,
      java: `static void sortColors(int[] nums) {
    int low = 0;
    int mid = 0;
    int high = nums.length - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            int t = nums[low];
            nums[low] = nums[mid];
            nums[mid] = t;
            low++;
            mid++;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            int t = nums[mid];
            nums[mid] = nums[high];
            nums[high] = t;
            high--;
        }
    }
}`,
      cpp: `void sortColors(vector<int>& nums) {
    int low = 0;
    int mid = 0;
    int high = nums.size() - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            int t = nums[low];
            nums[low] = nums[mid];
            nums[mid] = t;
            low++;
            mid++;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            int t = nums[mid];
            nums[mid] = nums[high];
            nums[high] = t;
            high--;
        }
    }
}`,
      c: `void sortColors(int nums[], int n) {
    int low = 0;
    int mid = 0;
    int high = n - 1;
    while (mid <= high) {
        if (nums[mid] == 0) {
            int t = nums[low];
            nums[low] = nums[mid];
            nums[mid] = t;
            low++;
            mid++;
        } else if (nums[mid] == 1) {
            mid++;
        } else {
            int t = nums[mid];
            nums[mid] = nums[high];
            nums[high] = t;
            high--;
        }
    }
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  125: {
    code: {
      python: `def remove_extra_duplicates(nums):
    k = 0
    for x in nums:
        if k < 2 or x != nums[k - 2]:
            nums[k] = x
            k += 1
    return k`,
      javascript: `function removeExtraDuplicates(nums) {
  let k = 0;
  for (const x of nums) {
    if (k < 2 || x !== nums[k - 2]) nums[k++] = x;
  }
  return k;
}`,
      java: `static int removeExtraDuplicates(int[] nums) {
    int k = 0;
    for (int x : nums) {
        if (k < 2 || x != nums[k - 2]) {
            nums[k] = x;
            k++;
        }
    }
    return k;
}`,
      cpp: `int removeExtraDuplicates(vector<int>& nums) {
    int k = 0;
    for (int i = 0; i < nums.size(); i++) {
        if (k < 2 || nums[i] != nums[k - 2]) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
      c: `int removeExtraDuplicates(int nums[], int n) {
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (k < 2 || nums[i] != nums[k - 2]) {
            nums[k] = nums[i];
            k++;
        }
    }
    return k;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  126: {
    code: {
      python: `def count_pairs_below(nums, target):
    i, j = 0, len(nums) - 1
    count = 0
    while i < j:
        if nums[i] + nums[j] < target:
            count += j - i
            i += 1
        else:
            j -= 1
    return count`,
      javascript: `function countPairsBelow(nums, target) {
  let i = 0;
  let j = nums.length - 1;
  let count = 0;
  while (i < j) {
    if (nums[i] + nums[j] < target) {
      count += j - i;
      i++;
    } else j--;
  }
  return count;
}`,
      java: `static int countPairsBelow(int[] nums, int target) {
    int i = 0;
    int j = nums.length - 1;
    int count = 0;
    while (i < j) {
        if (nums[i] + nums[j] < target) {
            count += j - i;
            i++;
        } else {
            j--;
        }
    }
    return count;
}`,
      cpp: `int countPairsBelow(vector<int>& nums, int target) {
    int i = 0;
    int j = nums.size() - 1;
    int count = 0;
    while (i < j) {
        if (nums[i] + nums[j] < target) {
            count += j - i;
            i++;
        } else {
            j--;
        }
    }
    return count;
}`,
      c: `int countPairsBelow(int nums[], int n, int target) {
    int i = 0;
    int j = n - 1;
    int count = 0;
    while (i < j) {
        if (nums[i] + nums[j] < target) {
            count += j - i;
            i++;
        } else {
            j--;
        }
    }
    return count;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  127: {
    code: {
      python: `def num_boats(people, limit):
    people = sorted(people)
    i, j = 0, len(people) - 1
    boats = 0
    while i <= j:
        if people[i] + people[j] <= limit:
            i += 1
        j -= 1
        boats += 1
    return boats`,
      javascript: `function numBoats(people, limit) {
  people = people.slice().sort((a, b) => a - b);
  let i = 0;
  let j = people.length - 1;
  let boats = 0;
  while (i <= j) {
    if (people[i] + people[j] <= limit) i++;
    j--;
    boats++;
  }
  return boats;
}`,
      java: `static int numBoats(int[] people, int limit) {
    Arrays.sort(people);
    int i = 0;
    int j = people.length - 1;
    int boats = 0;
    while (i <= j) {
        if (people[i] + people[j] <= limit) i++;
        j--;
        boats++;
    }
    return boats;
}`,
      cpp: `int numBoats(vector<int>& people, int limit) {
    sort(people.begin(), people.end());
    int i = 0;
    int j = people.size() - 1;
    int boats = 0;
    while (i <= j) {
        if (people[i] + people[j] <= limit) i++;
        j--;
        boats++;
    }
    return boats;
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

int numBoats(int people[], int n, int limit) {
    insertionSort(people, n);
    int i = 0;
    int j = n - 1;
    int boats = 0;
    while (i <= j) {
        if (people[i] + people[j] <= limit) i++;
        j--;
        boats++;
    }
    return boats;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  128: {
    code: {
      python: `def shortest_unsorted(nums):
    n = len(nums)
    end, start = -1, 0
    biggest = float("-inf")
    for i in range(n):
        if nums[i] < biggest:
            end = i
        else:
            biggest = nums[i]
    smallest = float("inf")
    for i in range(n - 1, -1, -1):
        if nums[i] > smallest:
            start = i
        else:
            smallest = nums[i]
    return end - start + 1 if end != -1 else 0`,
      javascript: `function shortestUnsorted(nums) {
  const n = nums.length;
  let end = -1;
  let start = 0;
  let biggest = -Infinity;
  for (let i = 0; i < n; i++) {
    if (nums[i] < biggest) end = i;
    else biggest = nums[i];
  }
  let smallest = Infinity;
  for (let i = n - 1; i >= 0; i--) {
    if (nums[i] > smallest) start = i;
    else smallest = nums[i];
  }
  return end === -1 ? 0 : end - start + 1;
}`,
      java: `static int shortestUnsorted(int[] nums) {
    int n = nums.length;
    int end = -1;
    int start = 0;
    int biggest = Integer.MIN_VALUE;
    for (int i = 0; i < n; i++) {
        if (nums[i] < biggest) end = i;
        else biggest = nums[i];
    }
    int smallest = Integer.MAX_VALUE;
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] > smallest) start = i;
        else smallest = nums[i];
    }
    return end == -1 ? 0 : end - start + 1;
}`,
      cpp: `int shortestUnsorted(vector<int>& nums) {
    int n = nums.size();
    int end = -1;
    int start = 0;
    int biggest = INT_MIN;
    for (int i = 0; i < n; i++) {
        if (nums[i] < biggest) end = i;
        else biggest = nums[i];
    }
    int smallest = INT_MAX;
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] > smallest) start = i;
        else smallest = nums[i];
    }
    return end == -1 ? 0 : end - start + 1;
}`,
      c: `int shortestUnsorted(int nums[], int n) {
    int end = -1;
    int start = 0;
    int biggest = INT_MIN;
    for (int i = 0; i < n; i++) {
        if (nums[i] < biggest) end = i;
        else biggest = nums[i];
    }
    int smallest = INT_MAX;
    for (int i = n - 1; i >= 0; i--) {
        if (nums[i] > smallest) start = i;
        else smallest = nums[i];
    }
    return end == -1 ? 0 : end - start + 1;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  129: {
    code: {
      python: `def smallest_difference(a, b):
    i = j = 0
    best = float("inf")
    while i < len(a) and j < len(b):
        best = min(best, abs(a[i] - b[j]))
        if a[i] < b[j]:
            i += 1
        else:
            j += 1
    return best`,
      javascript: `function smallestDifference(a, b) {
  let i = 0;
  let j = 0;
  let best = Infinity;
  while (i < a.length && j < b.length) {
    best = Math.min(best, Math.abs(a[i] - b[j]));
    if (a[i] < b[j]) i++;
    else j++;
  }
  return best;
}`,
      java: `static int smallestDifference(int[] a, int[] b) {
    int i = 0;
    int j = 0;
    int best = Integer.MAX_VALUE;
    while (i < a.length && j < b.length) {
        best = Math.min(best, Math.abs(a[i] - b[j]));
        if (a[i] < b[j]) i++;
        else j++;
    }
    return best;
}`,
      cpp: `int smallestDifference(vector<int>& a, vector<int>& b) {
    int i = 0;
    int j = 0;
    int best = INT_MAX;
    while (i < a.size() && j < b.size()) {
        best = min(best, abs(a[i] - b[j]));
        if (a[i] < b[j]) i++;
        else j++;
    }
    return best;
}`,
      c: `int smallestDifference(int a[], int aSize, int b[], int bSize) {
    int i = 0;
    int j = 0;
    int best = INT_MAX;
    while (i < aSize && j < bSize) {
        int d = abs(a[i] - b[j]);
        if (d < best) best = d;
        if (a[i] < b[j]) i++;
        else j++;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  130: {
    code: {
      python: `def triangle_count(nums):
    nums = sorted(nums)
    count = 0
    for k in range(len(nums) - 1, 1, -1):
        lo, hi = 0, k - 1
        while lo < hi:
            if nums[lo] + nums[hi] > nums[k]:
                count += hi - lo
                hi -= 1
            else:
                lo += 1
    return count`,
      javascript: `function triangleCount(nums) {
  nums = nums.slice().sort((a, b) => a - b);
  let count = 0;
  for (let k = nums.length - 1; k > 1; k--) {
    let lo = 0;
    let hi = k - 1;
    while (lo < hi) {
      if (nums[lo] + nums[hi] > nums[k]) {
        count += hi - lo;
        hi--;
      } else lo++;
    }
  }
  return count;
}`,
      java: `static int triangleCount(int[] nums) {
    Arrays.sort(nums);
    int count = 0;
    for (int k = nums.length - 1; k > 1; k--) {
        int lo = 0;
        int hi = k - 1;
        while (lo < hi) {
            if (nums[lo] + nums[hi] > nums[k]) {
                count += hi - lo;
                hi--;
            } else {
                lo++;
            }
        }
    }
    return count;
}`,
      cpp: `int triangleCount(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    int count = 0;
    for (int k = nums.size() - 1; k > 1; k--) {
        int lo = 0;
        int hi = k - 1;
        while (lo < hi) {
            if (nums[lo] + nums[hi] > nums[k]) {
                count += hi - lo;
                hi--;
            } else {
                lo++;
            }
        }
    }
    return count;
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

int triangleCount(int nums[], int n) {
    insertionSort(nums, n);
    int count = 0;
    for (int k = n - 1; k > 1; k--) {
        int lo = 0;
        int hi = k - 1;
        while (lo < hi) {
            if (nums[lo] + nums[hi] > nums[k]) {
                count += hi - lo;
                hi--;
            } else {
                lo++;
            }
        }
    }
    return count;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
