// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in sliding-window, per language. The explanations are hand-written in ../sliding-window.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  131: {
    code: {
      python: `def max_sum_k(nums, k):
    window = sum(nums[:k])
    best = window
    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]
        best = max(best, window)
    return best`,
      javascript: `function maxSumK(nums, k) {
  let window = 0;
  for (let i = 0; i < k; i++) window += nums[i];
  let best = window;
  for (let i = k; i < nums.length; i++) {
    window += nums[i] - nums[i - k];
    best = Math.max(best, window);
  }
  return best;
}`,
      java: `static int maxSumK(int[] nums, int k) {
    int window = 0;
    for (int i = 0; i < k; i++) window += nums[i];
    int best = window;
    for (int i = k; i < nums.length; i++) {
        window += nums[i] - nums[i - k];
        best = Math.max(best, window);
    }
    return best;
}`,
      cpp: `int maxSumK(vector<int>& nums, int k) {
    int window = 0;
    for (int i = 0; i < k; i++) window += nums[i];
    int best = window;
    for (int i = k; i < nums.size(); i++) {
        window += nums[i] - nums[i - k];
        best = max(best, window);
    }
    return best;
}`,
      c: `int maxSumK(int nums[], int n, int k) {
    int window = 0;
    for (int i = 0; i < k; i++) window += nums[i];
    int best = window;
    for (int i = k; i < n; i++) {
        window += nums[i] - nums[i - k];
        if (window > best) best = window;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  132: {
    code: {
      python: `def window_averages(nums, k):
    out = []
    total = 0
    for i, x in enumerate(nums):
        total += x
        if i >= k:
            total -= nums[i - k]
        if i >= k - 1:
            out.append(total / k)
    return out`,
      javascript: `function windowAverages(nums, k) {
  const out = [];
  let total = 0;
  for (let i = 0; i < nums.length; i++) {
    total += nums[i];
    if (i >= k) total -= nums[i - k];
    if (i >= k - 1) out.push(total / k);
  }
  return out;
}`,
      java: `static double[] windowAverages(int[] nums, int k) {
    if (k > nums.length) return new double[0];
    double[] out = new double[nums.length - k + 1];
    int total = 0;
    for (int i = 0; i < nums.length; i++) {
        total += nums[i];
        if (i >= k) total -= nums[i - k];
        if (i >= k - 1) out[i - k + 1] = (double) total / k;
    }
    return out;
}`,
      cpp: `vector<double> windowAverages(vector<int>& nums, int k) {
    vector<double> out;
    int total = 0;
    for (int i = 0; i < nums.size(); i++) {
        total += nums[i];
        if (i >= k) total -= nums[i - k];
        if (i >= k - 1) out.push_back((double) total / k);
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  133: {
    code: {
      python: `def first_negatives(nums, k):
    negs = deque()
    out = []
    for i, x in enumerate(nums):
        if x < 0:
            negs.append(i)
        if negs and negs[0] <= i - k:
            negs.popleft()
        if i >= k - 1:
            out.append(nums[negs[0]] if negs else 0)
    return out`,
      javascript: `function firstNegatives(nums, k) {
  const negs = [];
  let head = 0;
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] < 0) negs.push(i);
    if (head < negs.length && negs[head] <= i - k) head++;
    if (i >= k - 1) out.push(head < negs.length ? nums[negs[head]] : 0);
  }
  return out;
}`,
      java: `static int[] firstNegatives(int[] nums, int k) {
    int[] out = new int[nums.length - k + 1];
    ArrayDeque<Integer> negs = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        if (nums[i] < 0) negs.addLast(i);
        if (!negs.isEmpty() && negs.peekFirst() <= i - k) negs.pollFirst();
        if (i >= k - 1) out[i - k + 1] = negs.isEmpty() ? 0 : nums[negs.peekFirst()];
    }
    return out;
}`,
      cpp: `vector<int> firstNegatives(vector<int>& nums, int k) {
    vector<int> negs;
    int head = 0;
    vector<int> out;
    for (int i = 0; i < nums.size(); i++) {
        if (nums[i] < 0) negs.push_back(i);
        if (head < negs.size() && negs[head] <= i - k) head++;
        if (i >= k - 1) out.push_back(head < negs.size() ? nums[negs[head]] : 0);
    }
    return out;
}`,
    },
    includes: {
      python: ["from collections import deque"],
      cpp: ["#include <climits>"],
    },
  },
  134: {
    code: {
      python: `def max_vowels(s, k):
    vowels = set("aeiou")
    count = sum(1 for ch in s[:k] if ch in vowels)
    best = count
    for i in range(k, len(s)):
        count += (s[i] in vowels) - (s[i - k] in vowels)
        best = max(best, count)
    return best`,
      javascript: `function maxVowels(s, k) {
  const isVowel = (ch) => "aeiou".includes(ch);
  let count = 0;
  for (let i = 0; i < k; i++) if (isVowel(s[i])) count++;
  let best = count;
  for (let i = k; i < s.length; i++) {
    count += (isVowel(s[i]) ? 1 : 0) - (isVowel(s[i - k]) ? 1 : 0);
    best = Math.max(best, count);
  }
  return best;
}`,
      java: `static int maxVowels(String s, int k) {
    int count = 0;
    for (int i = 0; i < k; i++) if ("aeiou".indexOf(s.charAt(i)) >= 0) count++;
    int best = count;
    for (int i = k; i < s.length(); i++) {
        if ("aeiou".indexOf(s.charAt(i)) >= 0) count++;
        if ("aeiou".indexOf(s.charAt(i - k)) >= 0) count--;
        best = Math.max(best, count);
    }
    return best;
}`,
      cpp: `bool isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

int maxVowels(string s, int k) {
    int count = 0;
    for (int i = 0; i < k; i++) {
        if (isVowel(s[i])) count++;
    }
    int best = count;
    for (int i = k; i < s.size(); i++) {
        if (isVowel(s[i])) count++;
        if (isVowel(s[i - k])) count--;
        best = max(best, count);
    }
    return best;
}`,
      c: `bool isVowel(char c) {
    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u';
}

int maxVowels(char s[], int k) {
    int n = strlen(s);
    int count = 0;
    for (int i = 0; i < k; i++) {
        if (isVowel(s[i])) count++;
    }
    int best = count;
    for (int i = k; i < n; i++) {
        if (isVowel(s[i])) count++;
        if (isVowel(s[i - k])) count--;
        if (count > best) best = count;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  135: {
    code: {
      python: `def longest_unique_substring(s):
    last = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best`,
      javascript: `function longestUniqueSubstring(s) {
  const last = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;
    last.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      java: `static int longestUniqueSubstring(String s) {
    Map<Character, Integer> last = new HashMap<>();
    int left = 0;
    int best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (last.containsKey(c) && last.get(c) >= left) left = last.get(c) + 1;
        last.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      cpp: `int longestUniqueSubstring(string s) {
    vector<int> last(128, -1);
    int left = 0;
    int best = 0;
    for (int right = 0; right < s.size(); right++) {
        char c = s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        best = max(best, right - left + 1);
    }
    return best;
}`,
      c: `int longestUniqueSubstring(char s[]) {
    int last[128];
    for (int i = 0; i < 128; i++) last[i] = -1;
    int left = 0;
    int best = 0;
    for (int right = 0; s[right] != '\\0'; right++) {
        char c = s[right];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  136: {
    code: {
      python: `def longest_k_distinct(s, k):
    counts = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while len(counts) > k:
            counts[s[left]] -= 1
            if counts[s[left]] == 0:
                del counts[s[left]]
            left += 1
        best = max(best, right - left + 1)
    return best`,
      javascript: `function longestKDistinct(s, k) {
  const counts = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    counts.set(s[right], (counts.get(s[right]) ?? 0) + 1);
    while (counts.size > k) {
      counts.set(s[left], counts.get(s[left]) - 1);
      if (counts.get(s[left]) === 0) counts.delete(s[left]);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      java: `static int longestKDistinct(String s, int k) {
    Map<Character, Integer> counts = new HashMap<>();
    int left = 0;
    int best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        counts.put(c, counts.getOrDefault(c, 0) + 1);
        while (counts.size() > k) {
            char d = s.charAt(left);
            int n = counts.get(d) - 1;
            if (n == 0) counts.remove(d);
            else counts.put(d, n);
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      cpp: `int longestKDistinct(string s, int k) {
    map<char, int> counts;
    int left = 0;
    int best = 0;
    for (int right = 0; right < s.size(); right++) {
        counts[s[right]]++;
        while (counts.size() > k) {
            counts[s[left]]--;
            if (counts[s[left]] == 0) counts.erase(s[left]);
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
      c: `int longestKDistinct(char s[], int k) {
    int counts[128];
    for (int i = 0; i < 128; i++) counts[i] = 0;
    int different = 0;
    int left = 0;
    int best = 0;
    for (int right = 0; s[right] != '\\0'; right++) {
        if (counts[s[right]] == 0) different++;
        counts[s[right]]++;
        while (different > k) {
            counts[s[left]]--;
            if (counts[s[left]] == 0) different--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  137: {
    code: {
      python: `def character_replacement(s, k):
    counts = {}
    left = 0
    top = 0
    best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        top = max(top, counts[ch])
        while right - left + 1 - top > k:
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
      javascript: `function characterReplacement(s, k) {
  const counts = new Map();
  let left = 0;
  let top = 0;
  let best = 0;
  for (let right = 0; right < s.length; right++) {
    counts.set(s[right], (counts.get(s[right]) ?? 0) + 1);
    top = Math.max(top, counts.get(s[right]));
    while (right - left + 1 - top > k) {
      counts.set(s[left], counts.get(s[left]) - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      java: `static int characterReplacement(String s, int k) {
    int[] counts = new int[128];
    int left = 0;
    int top = 0;
    int best = 0;
    for (int right = 0; right < s.length(); right++) {
        counts[s.charAt(right)]++;
        top = Math.max(top, counts[s.charAt(right)]);
        while (right - left + 1 - top > k) {
            counts[s.charAt(left)]--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      cpp: `int characterReplacement(string s, int k) {
    vector<int> counts(128, 0);
    int left = 0;
    int top = 0;
    int best = 0;
    for (int right = 0; right < s.size(); right++) {
        counts[s[right]]++;
        top = max(top, counts[s[right]]);
        while (right - left + 1 - top > k) {
            counts[s[left]]--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
      c: `int characterReplacement(char s[], int k) {
    int counts[128];
    for (int i = 0; i < 128; i++) counts[i] = 0;
    int left = 0;
    int top = 0;
    int best = 0;
    for (int right = 0; s[right] != '\\0'; right++) {
        counts[s[right]]++;
        if (counts[s[right]] > top) top = counts[s[right]];
        while (right - left + 1 - top > k) {
            counts[s[left]]--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  138: {
    code: {
      python: `def longest_ones(nums, k):
    left = 0
    zeros = 0
    best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > k:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
      javascript: `function longestOnes(nums, k) {
  let left = 0;
  let zeros = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > k) if (nums[left++] === 0) zeros--;
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      java: `static int longestOnes(int[] nums, int k) {
    int left = 0;
    int zeros = 0;
    int best = 0;
    for (int right = 0; right < nums.length; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      cpp: `int longestOnes(vector<int>& nums, int k) {
    int left = 0;
    int zeros = 0;
    int best = 0;
    for (int right = 0; right < nums.size(); right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
      c: `int longestOnes(int nums[], int n, int k) {
    int left = 0;
    int zeros = 0;
    int best = 0;
    for (int right = 0; right < n; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > k) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  139: {
    code: {
      python: `def min_subarray_len(target, nums):
    left = 0
    total = 0
    best = float("inf")
    for right, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float("inf") else best`,
      javascript: `function minSubarrayLen(target, nums) {
  let left = 0;
  let total = 0;
  let best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    total += nums[right];
    while (total >= target) {
      best = Math.min(best, right - left + 1);
      total -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}`,
      java: `static int minSubarrayLen(int target, int[] nums) {
    int left = 0;
    int total = 0;
    int best = Integer.MAX_VALUE;
    for (int right = 0; right < nums.length; right++) {
        total += nums[right];
        while (total >= target) {
            best = Math.min(best, right - left + 1);
            total -= nums[left];
            left++;
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}`,
      cpp: `int minSubarrayLen(int target, vector<int>& nums) {
    int left = 0;
    int total = 0;
    int best = INT_MAX;
    for (int right = 0; right < nums.size(); right++) {
        total += nums[right];
        while (total >= target) {
            best = min(best, right - left + 1);
            total -= nums[left];
            left++;
        }
    }
    return best == INT_MAX ? 0 : best;
}`,
      c: `int minSubarrayLen(int target, int nums[], int n) {
    int left = 0;
    int total = 0;
    int best = INT_MAX;
    for (int right = 0; right < n; right++) {
        total += nums[right];
        while (total >= target) {
            if (right - left + 1 < best) best = right - left + 1;
            total -= nums[left];
            left++;
        }
    }
    return best == INT_MAX ? 0 : best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  140: {
    code: {
      python: `def longest_two_values(nums):
    counts = {}
    left = 0
    best = 0
    for right, x in enumerate(nums):
        counts[x] = counts.get(x, 0) + 1
        while len(counts) > 2:
            counts[nums[left]] -= 1
            if counts[nums[left]] == 0:
                del counts[nums[left]]
            left += 1
        best = max(best, right - left + 1)
    return best`,
      javascript: `function longestTwoValues(nums) {
  const counts = new Map();
  let left = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    counts.set(nums[right], (counts.get(nums[right]) ?? 0) + 1);
    while (counts.size > 2) {
      counts.set(nums[left], counts.get(nums[left]) - 1);
      if (counts.get(nums[left]) === 0) counts.delete(nums[left]);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`,
      java: `static int atMost(int[] nums, int limit) {
    if (limit < 0) return 0;
    Map<Integer, Integer> counts = new HashMap<>();
    int left = 0;
    int total = 0;
    for (int right = 0; right < nums.length; right++) {
        counts.put(nums[right], counts.getOrDefault(nums[right], 0) + 1);
        while (counts.size() > limit) {
            int c = counts.get(nums[left]) - 1;
            if (c == 0) counts.remove(nums[left]);
            else counts.put(nums[left], c);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}

static int longestTwoValues(int[] nums) {
    Map<Integer, Integer> counts = new HashMap<>();
    int left = 0;
    int best = 0;
    for (int right = 0; right < nums.length; right++) {
        counts.put(nums[right], counts.getOrDefault(nums[right], 0) + 1);
        while (counts.size() > 2) {
            int c = counts.get(nums[left]) - 1;
            if (c == 0) counts.remove(nums[left]);
            else counts.put(nums[left], c);
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
      cpp: `int longestTwoValues(vector<int>& nums) {
    map<int, int> counts;
    int left = 0;
    int best = 0;
    for (int right = 0; right < nums.size(); right++) {
        counts[nums[right]]++;
        while (counts.size() > 2) {
            counts[nums[left]]--;
            if (counts[nums[left]] == 0) counts.erase(nums[left]);
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best;
}`,
      c: `int windowWith(int nums[], int n, int limit, bool longest) {
    if (limit < 0) return 0;
    int values[n + 1];
    int counts[n + 1];
    int size = 0;
    int left = 0;
    int total = 0;
    for (int right = 0; right < n; right++) {
        int at = -1;
        for (int i = 0; i < size; i++) {
            if (values[i] == nums[right]) at = i;
        }
        if (at == -1) {
            values[size] = nums[right];
            counts[size] = 0;
            at = size;
            size++;
        }
        counts[at]++;
        while (size > limit) {
            for (int i = 0; i < size; i++) {
                if (values[i] == nums[left]) {
                    counts[i]--;
                    if (counts[i] == 0) {
                        values[i] = values[size - 1];
                        counts[i] = counts[size - 1];
                        size--;
                    }
                    break;
                }
            }
            left++;
        }
        if (longest) {
            if (right - left + 1 > total) total = right - left + 1;
        } else {
            total += right - left + 1;
        }
    }
    return total;
}

int longestTwoValues(int nums[], int n) {
    return windowWith(nums, n, 2, true);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  141: {
    code: {
      python: `def contains_permutation(p, s):
    if len(p) > len(s):
        return False
    need = {}
    for ch in p:
        need[ch] = need.get(ch, 0) + 1
    window = {}
    for i, ch in enumerate(s):
        window[ch] = window.get(ch, 0) + 1
        if i >= len(p):
            old = s[i - len(p)]
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if window == need:
            return True
    return False`,
      javascript: `function windowMatches(text, word) {
  const need = new Map();
  for (const ch of word) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map();
  const same = () => window.size === need.size && [...need].every(([ch, n]) => window.get(ch) === n);
  const starts = [];
  const m = word.length;
  for (let i = 0; i < text.length; i++) {
    window.set(text[i], (window.get(text[i]) ?? 0) + 1);
    if (i >= m) {
      const old = text[i - m];
      window.set(old, window.get(old) - 1);
      if (window.get(old) === 0) window.delete(old);
    }
    if (i >= m - 1 && same()) starts.push(i - m + 1);
  }
  return starts;
}

function containsPermutation(p, s) {
  return windowMatches(s, p).length > 0;
}`,
      java: `static List<Integer> matches(String text, String word) {
    List<Integer> out = new ArrayList<>();
    int m = word.length();
    if (m > text.length()) return out;
    int[] need = new int[26];
    int[] have = new int[26];
    for (int i = 0; i < m; i++) need[word.charAt(i) - 'a']++;
    for (int i = 0; i < text.length(); i++) {
        have[text.charAt(i) - 'a']++;
        if (i >= m) have[text.charAt(i - m) - 'a']--;
        if (i < m - 1) continue;
        boolean same = true;
        for (int c = 0; c < 26; c++) {
            if (need[c] != have[c]) {
                same = false;
                break;
            }
        }
        if (same) out.add(i - m + 1);
    }
    return out;
}

static boolean containsPermutation(String p, String s) {
    return !matches(s, p).isEmpty();
}`,
      cpp: `vector<int> matches(string text, string word) {
    vector<int> out;
    int m = word.size();
    if (m > text.size()) return out;
    vector<int> need(128, 0);
    vector<int> have(128, 0);
    for (char c : word) need[c]++;
    for (int i = 0; i < text.size(); i++) {
        have[text[i]]++;
        if (i >= m) have[text[i - m]]--;
        if (i >= m - 1 && need == have) out.push_back(i - m + 1);
    }
    return out;
}

bool containsPermutation(string p, string s) {
    return !matches(s, p).empty();
}`,
      c: `bool sameCounts(int a[], int b[]) {
    for (int i = 0; i < 26; i++) {
        if (a[i] != b[i]) return false;
    }
    return true;
}

int countMatches(char text[], char word[]) {
    int n = strlen(text);
    int m = strlen(word);
    if (m > n) return 0;
    int need[26];
    int have[26];
    for (int i = 0; i < 26; i++) {
        need[i] = 0;
        have[i] = 0;
    }
    for (int i = 0; i < m; i++) need[word[i] - 'a']++;
    int count = 0;
    for (int i = 0; i < n; i++) {
        have[text[i] - 'a']++;
        if (i >= m) have[text[i - m] - 'a']--;
        if (i >= m - 1 && sameCounts(need, have)) count++;
    }
    return count;
}

bool containsPermutation(char p[], char s[]) {
    return countMatches(s, p) > 0;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  142: {
    code: {
      python: `def find_anagrams(text, pattern):
    need = {}
    for ch in pattern:
        need[ch] = need.get(ch, 0) + 1
    window = {}
    out = []
    m = len(pattern)
    for i, ch in enumerate(text):
        window[ch] = window.get(ch, 0) + 1
        if i >= m:
            old = text[i - m]
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if i >= m - 1 and window == need:
            out.append(i - m + 1)
    return out`,
      javascript: `function windowMatches(text, word) {
  const need = new Map();
  for (const ch of word) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map();
  const same = () => window.size === need.size && [...need].every(([ch, n]) => window.get(ch) === n);
  const starts = [];
  const m = word.length;
  for (let i = 0; i < text.length; i++) {
    window.set(text[i], (window.get(text[i]) ?? 0) + 1);
    if (i >= m) {
      const old = text[i - m];
      window.set(old, window.get(old) - 1);
      if (window.get(old) === 0) window.delete(old);
    }
    if (i >= m - 1 && same()) starts.push(i - m + 1);
  }
  return starts;
}

function findAnagrams(text, pattern) {
  return windowMatches(text, pattern);
}`,
      java: `static List<Integer> matches(String text, String word) {
    List<Integer> out = new ArrayList<>();
    int m = word.length();
    if (m > text.length()) return out;
    int[] need = new int[26];
    int[] have = new int[26];
    for (int i = 0; i < m; i++) need[word.charAt(i) - 'a']++;
    for (int i = 0; i < text.length(); i++) {
        have[text.charAt(i) - 'a']++;
        if (i >= m) have[text.charAt(i - m) - 'a']--;
        if (i < m - 1) continue;
        boolean same = true;
        for (int c = 0; c < 26; c++) {
            if (need[c] != have[c]) {
                same = false;
                break;
            }
        }
        if (same) out.add(i - m + 1);
    }
    return out;
}

static List<Integer> findAnagrams(String text, String pattern) {
    return matches(text, pattern);
}`,
      cpp: `vector<int> matches(string text, string word) {
    vector<int> out;
    int m = word.size();
    if (m > text.size()) return out;
    vector<int> need(128, 0);
    vector<int> have(128, 0);
    for (char c : word) need[c]++;
    for (int i = 0; i < text.size(); i++) {
        have[text[i]]++;
        if (i >= m) have[text[i - m]]--;
        if (i >= m - 1 && need == have) out.push_back(i - m + 1);
    }
    return out;
}

vector<int> findAnagrams(string text, string pattern) {
    return matches(text, pattern);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  143: {
    code: {
      python: `def products_below_k(nums, k):
    if k <= 1:
        return 0
    product = 1
    left = 0
    count = 0
    for right, x in enumerate(nums):
        product *= x
        while product >= k:
            product //= nums[left]
            left += 1
        count += right - left + 1
    return count`,
      javascript: `function productsBelowK(nums, k) {
  if (k <= 1) return 0;
  let product = 1;
  let left = 0;
  let count = 0;
  for (let right = 0; right < nums.length; right++) {
    product *= nums[right];
    while (product >= k) product /= nums[left++];
    count += right - left + 1;
  }
  return count;
}`,
      java: `static int productsBelowK(int[] nums, int k) {
    if (k <= 1) return 0;
    long product = 1;
    int left = 0;
    int count = 0;
    for (int right = 0; right < nums.length; right++) {
        product *= nums[right];
        while (product >= k) {
            product /= nums[left];
            left++;
        }
        count += right - left + 1;
    }
    return count;
}`,
      cpp: `int productsBelowK(vector<int>& nums, int k) {
    if (k <= 1) return 0;
    long long product = 1;
    int left = 0;
    int count = 0;
    for (int right = 0; right < nums.size(); right++) {
        product *= nums[right];
        while (product >= k) {
            product /= nums[left];
            left++;
        }
        count += right - left + 1;
    }
    return count;
}`,
      c: `int productsBelowK(int nums[], int n, int k) {
    if (k <= 1) return 0;
    long long product = 1;
    int left = 0;
    int count = 0;
    for (int right = 0; right < n; right++) {
        product *= nums[right];
        while (product >= k) {
            product /= nums[left];
            left++;
        }
        count += right - left + 1;
    }
    return count;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  144: {
    code: {
      python: `def longest_after_delete(nums):
    left = 0
    zeros = 0
    best = 0
    for right, x in enumerate(nums):
        if x == 0:
            zeros += 1
        while zeros > 1:
            if nums[left] == 0:
                zeros -= 1
            left += 1
        best = max(best, right - left + 1)
    return best - 1`,
      javascript: `function longestAfterDelete(nums) {
  let left = 0;
  let zeros = 0;
  let best = 0;
  for (let right = 0; right < nums.length; right++) {
    if (nums[right] === 0) zeros++;
    while (zeros > 1) if (nums[left++] === 0) zeros--;
    best = Math.max(best, right - left + 1);
  }
  return best - 1;
}`,
      java: `static int longestAfterDelete(int[] nums) {
    int left = 0;
    int zeros = 0;
    int best = 0;
    for (int right = 0; right < nums.length; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > 1) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        best = Math.max(best, right - left + 1);
    }
    return best - 1;
}`,
      cpp: `int longestAfterDelete(vector<int>& nums) {
    int left = 0;
    int zeros = 0;
    int best = 0;
    for (int right = 0; right < nums.size(); right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > 1) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        best = max(best, right - left + 1);
    }
    return best - 1;
}`,
      c: `int longestAfterDelete(int nums[], int n) {
    int left = 0;
    int zeros = 0;
    int best = 0;
    for (int right = 0; right < n; right++) {
        if (nums[right] == 0) zeros++;
        while (zeros > 1) {
            if (nums[left] == 0) zeros--;
            left++;
        }
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best - 1;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  145: {
    code: {
      python: `def max_card_points(cards, k):
    n = len(cards)
    size = n - k
    total = sum(cards)
    if size == 0:
        return total
    window = sum(cards[:size])
    smallest = window
    for i in range(size, n):
        window += cards[i] - cards[i - size]
        smallest = min(smallest, window)
    return total - smallest`,
      javascript: `function maxCardPoints(cards, k) {
  const n = cards.length;
  const size = n - k;
  const total = cards.reduce((a, b) => a + b, 0);
  if (size === 0) return total;
  let window = 0;
  for (let i = 0; i < size; i++) window += cards[i];
  let smallest = window;
  for (let i = size; i < n; i++) {
    window += cards[i] - cards[i - size];
    smallest = Math.min(smallest, window);
  }
  return total - smallest;
}`,
      java: `static int maxCardPoints(int[] cards, int k) {
    int n = cards.length;
    int size = n - k;
    int total = 0;
    for (int x : cards) total += x;
    if (size == 0) return total;
    int window = 0;
    for (int i = 0; i < size; i++) window += cards[i];
    int smallest = window;
    for (int i = size; i < n; i++) {
        window += cards[i] - cards[i - size];
        smallest = Math.min(smallest, window);
    }
    return total - smallest;
}`,
      cpp: `int maxCardPoints(vector<int>& cards, int k) {
    int n = cards.size();
    int size = n - k;
    int total = 0;
    for (int x : cards) total += x;
    if (size == 0) return total;
    int window = 0;
    for (int i = 0; i < size; i++) window += cards[i];
    int smallest = window;
    for (int i = size; i < n; i++) {
        window += cards[i] - cards[i - size];
        smallest = min(smallest, window);
    }
    return total - smallest;
}`,
      c: `int maxCardPoints(int cards[], int n, int k) {
    int size = n - k;
    int total = 0;
    for (int i = 0; i < n; i++) total += cards[i];
    if (size == 0) return total;
    int window = 0;
    for (int i = 0; i < size; i++) window += cards[i];
    int smallest = window;
    for (int i = size; i < n; i++) {
        window += cards[i] - cards[i - size];
        if (window < smallest) smallest = window;
    }
    return total - smallest;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  146: {
    code: {
      python: `def min_swaps_group_ones(data):
    m = sum(data)
    if m == 0:
        return 0
    window = sum(data[:m])
    best = window
    for i in range(m, len(data)):
        window += data[i] - data[i - m]
        best = max(best, window)
    return m - best`,
      javascript: `function minSwapsGroupOnes(data) {
  const m = data.reduce((a, b) => a + b, 0);
  if (m === 0) return 0;
  let window = 0;
  for (let i = 0; i < m; i++) window += data[i];
  let best = window;
  for (let i = m; i < data.length; i++) {
    window += data[i] - data[i - m];
    best = Math.max(best, window);
  }
  return m - best;
}`,
      java: `static int minSwapsGroupOnes(int[] data) {
    int m = 0;
    for (int x : data) m += x;
    if (m == 0) return 0;
    int window = 0;
    for (int i = 0; i < m; i++) window += data[i];
    int best = window;
    for (int i = m; i < data.length; i++) {
        window += data[i] - data[i - m];
        best = Math.max(best, window);
    }
    return m - best;
}`,
      cpp: `int minSwapsGroupOnes(vector<int>& data) {
    int m = 0;
    for (int x : data) m += x;
    if (m == 0) return 0;
    int window = 0;
    for (int i = 0; i < m; i++) window += data[i];
    int best = window;
    for (int i = m; i < data.size(); i++) {
        window += data[i] - data[i - m];
        best = max(best, window);
    }
    return m - best;
}`,
      c: `int minSwapsGroupOnes(int data[], int n) {
    int m = 0;
    for (int i = 0; i < n; i++) m += data[i];
    if (m == 0) return 0;
    int window = 0;
    for (int i = 0; i < m; i++) window += data[i];
    int best = window;
    for (int i = m; i < n; i++) {
        window += data[i] - data[i - m];
        if (window > best) best = window;
    }
    return m - best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  147: {
    code: {
      python: `def count_anagram_windows(text, word):
    need = {}
    for ch in word:
        need[ch] = need.get(ch, 0) + 1
    window = {}
    count = 0
    m = len(word)
    for i, ch in enumerate(text):
        window[ch] = window.get(ch, 0) + 1
        if i >= m:
            old = text[i - m]
            window[old] -= 1
            if window[old] == 0:
                del window[old]
        if i >= m - 1 and window == need:
            count += 1
    return count`,
      javascript: `function windowMatches(text, word) {
  const need = new Map();
  for (const ch of word) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map();
  const same = () => window.size === need.size && [...need].every(([ch, n]) => window.get(ch) === n);
  const starts = [];
  const m = word.length;
  for (let i = 0; i < text.length; i++) {
    window.set(text[i], (window.get(text[i]) ?? 0) + 1);
    if (i >= m) {
      const old = text[i - m];
      window.set(old, window.get(old) - 1);
      if (window.get(old) === 0) window.delete(old);
    }
    if (i >= m - 1 && same()) starts.push(i - m + 1);
  }
  return starts;
}

function countAnagramWindows(text, word) {
  return windowMatches(text, word).length;
}`,
      java: `static List<Integer> matches(String text, String word) {
    List<Integer> out = new ArrayList<>();
    int m = word.length();
    if (m > text.length()) return out;
    int[] need = new int[26];
    int[] have = new int[26];
    for (int i = 0; i < m; i++) need[word.charAt(i) - 'a']++;
    for (int i = 0; i < text.length(); i++) {
        have[text.charAt(i) - 'a']++;
        if (i >= m) have[text.charAt(i - m) - 'a']--;
        if (i < m - 1) continue;
        boolean same = true;
        for (int c = 0; c < 26; c++) {
            if (need[c] != have[c]) {
                same = false;
                break;
            }
        }
        if (same) out.add(i - m + 1);
    }
    return out;
}

static int countAnagramWindows(String text, String word) {
    return matches(text, word).size();
}`,
      cpp: `vector<int> matches(string text, string word) {
    vector<int> out;
    int m = word.size();
    if (m > text.size()) return out;
    vector<int> need(128, 0);
    vector<int> have(128, 0);
    for (char c : word) need[c]++;
    for (int i = 0; i < text.size(); i++) {
        have[text[i]]++;
        if (i >= m) have[text[i - m]]--;
        if (i >= m - 1 && need == have) out.push_back(i - m + 1);
    }
    return out;
}

int countAnagramWindows(string text, string word) {
    return matches(text, word).size();
}`,
      c: `bool sameCounts(int a[], int b[]) {
    for (int i = 0; i < 26; i++) {
        if (a[i] != b[i]) return false;
    }
    return true;
}

int countMatches(char text[], char word[]) {
    int n = strlen(text);
    int m = strlen(word);
    if (m > n) return 0;
    int need[26];
    int have[26];
    for (int i = 0; i < 26; i++) {
        need[i] = 0;
        have[i] = 0;
    }
    for (int i = 0; i < m; i++) need[word[i] - 'a']++;
    int count = 0;
    for (int i = 0; i < n; i++) {
        have[text[i] - 'a']++;
        if (i >= m) have[text[i - m] - 'a']--;
        if (i >= m - 1 && sameCounts(need, have)) count++;
    }
    return count;
}

int countAnagramWindows(char text[], char word[]) {
    return countMatches(text, word);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  148: {
    code: {
      python: `def exactly_k_distinct(nums, k):
    def at_most(limit):
        if limit < 0:
            return 0
        counts = {}
        left = 0
        total = 0
        for right, x in enumerate(nums):
            counts[x] = counts.get(x, 0) + 1
            while len(counts) > limit:
                counts[nums[left]] -= 1
                if counts[nums[left]] == 0:
                    del counts[nums[left]]
                left += 1
            total += right - left + 1
        return total
    return at_most(k) - at_most(k - 1)`,
      javascript: `function exactlyKDistinct(nums, k) {
  const atMost = (limit) => {
    if (limit < 0) return 0;
    const counts = new Map();
    let left = 0;
    let total = 0;
    for (let right = 0; right < nums.length; right++) {
      counts.set(nums[right], (counts.get(nums[right]) ?? 0) + 1);
      while (counts.size > limit) {
        counts.set(nums[left], counts.get(nums[left]) - 1);
        if (counts.get(nums[left]) === 0) counts.delete(nums[left]);
        left++;
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}`,
      java: `static int atMost(int[] nums, int limit) {
    if (limit < 0) return 0;
    Map<Integer, Integer> counts = new HashMap<>();
    int left = 0;
    int total = 0;
    for (int right = 0; right < nums.length; right++) {
        counts.put(nums[right], counts.getOrDefault(nums[right], 0) + 1);
        while (counts.size() > limit) {
            int c = counts.get(nums[left]) - 1;
            if (c == 0) counts.remove(nums[left]);
            else counts.put(nums[left], c);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}

static int exactlyKDistinct(int[] nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}`,
      cpp: `int atMost(vector<int>& nums, int limit) {
    if (limit < 0) return 0;
    map<int, int> counts;
    int left = 0;
    int total = 0;
    for (int right = 0; right < nums.size(); right++) {
        counts[nums[right]]++;
        while (counts.size() > limit) {
            counts[nums[left]]--;
            if (counts[nums[left]] == 0) counts.erase(nums[left]);
            left++;
        }
        total += right - left + 1;
    }
    return total;
}

int exactlyKDistinct(vector<int>& nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}`,
      c: `int distinctAtMost(int nums[], int n, int limit) {
    if (limit < 0) return 0;
    int values[n + 1];
    int counts[n + 1];
    int size = 0;
    int left = 0;
    int total = 0;
    for (int right = 0; right < n; right++) {
        int at = -1;
        for (int i = 0; i < size; i++) {
            if (values[i] == nums[right]) at = i;
        }
        if (at == -1) {
            values[size] = nums[right];
            counts[size] = 0;
            at = size;
            size++;
        }
        counts[at]++;
        while (size > limit) {
            for (int i = 0; i < size; i++) {
                if (values[i] == nums[left]) {
                    counts[i]--;
                    if (counts[i] == 0) {
                        values[i] = values[size - 1];
                        counts[i] = counts[size - 1];
                        size--;
                    }
                    break;
                }
            }
            left++;
        }
        total += right - left + 1;
    }
    return total;
}

int exactlyKDistinct(int nums[], int n, int k) {
    return distinctAtMost(nums, n, k) - distinctAtMost(nums, n, k - 1);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  149: {
    code: {
      python: `def max_sliding_window(nums, k):
    window = deque()
    out = []
    for i, x in enumerate(nums):
        while window and nums[window[-1]] <= x:
            window.pop()
        window.append(i)
        if window[0] <= i - k:
            window.popleft()
        if i >= k - 1:
            out.append(nums[window[0]])
    return out`,
      javascript: `function maxSlidingWindow(nums, k) {
  const window = [];
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    while (window.length && nums[window[window.length - 1]] <= nums[i]) window.pop();
    window.push(i);
    if (window[0] <= i - k) window.shift();
    if (i >= k - 1) out.push(nums[window[0]]);
  }
  return out;
}`,
      java: `static int[] maxSlidingWindow(int[] nums, int k) {
    int[] out = new int[nums.length - k + 1];
    ArrayDeque<Integer> window = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!window.isEmpty() && nums[window.peekLast()] <= nums[i]) window.pollLast();
        window.addLast(i);
        if (window.peekFirst() <= i - k) window.pollFirst();
        if (i >= k - 1) out[i - k + 1] = nums[window.peekFirst()];
    }
    return out;
}`,
      cpp: `vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    vector<int> window;
    int front = 0;
    vector<int> out;
    for (int i = 0; i < nums.size(); i++) {
        while (window.size() > front && nums[window.back()] <= nums[i]) window.pop_back();
        window.push_back(i);
        if (window[front] <= i - k) front++;
        if (i >= k - 1) out.push_back(nums[window[front]]);
    }
    return out;
}`,
    },
    includes: {
      python: ["from collections import deque"],
      cpp: ["#include <climits>"],
    },
  },
  150: {
    code: {
      python: `def longest_with_k_repeats(s, k):
    if len(s) < k:
        return 0
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] < k:
            return max(longest_with_k_repeats(s[:i], k), longest_with_k_repeats(s[i + 1:], k))
    return len(s)`,
      javascript: `function longestWithKRepeats(s, k) {
  if (s.length < k) return 0;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (counts.get(s[i]) < k) return Math.max(longestWithKRepeats(s.slice(0, i), k), longestWithKRepeats(s.slice(i + 1), k));
  }
  return s.length;
}`,
      java: `static int longestWithKRepeats(String s, int k) {
    if (s.length() < k) return 0;
    int[] counts = new int[128];
    for (int i = 0; i < s.length(); i++) counts[s.charAt(i)]++;
    for (int i = 0; i < s.length(); i++) {
        if (counts[s.charAt(i)] < k) {
            return Math.max(longestWithKRepeats(s.substring(0, i), k), longestWithKRepeats(s.substring(i + 1), k));
        }
    }
    return s.length();
}`,
      cpp: `int longestWithKRepeats(string s, int k) {
    if (s.size() < k) return 0;
    vector<int> counts(128, 0);
    for (char c : s) counts[c]++;
    for (int i = 0; i < s.size(); i++) {
        if (counts[s[i]] < k) return max(longestWithKRepeats(s.substr(0, i), k), longestWithKRepeats(s.substr(i + 1), k));
    }
    return s.size();
}`,
      c: `int longestIn(char s[], int from, int to, int k) {
    if (to - from < k) return 0;
    int counts[128];
    for (int i = 0; i < 128; i++) counts[i] = 0;
    for (int i = from; i < to; i++) counts[s[i]]++;
    for (int i = from; i < to; i++) {
        if (counts[s[i]] < k) {
            int a = longestIn(s, from, i, k);
            int b = longestIn(s, i + 1, to, k);
            return a > b ? a : b;
        }
    }
    return to - from;
}

int longestWithKRepeats(char s[], int k) {
    return longestIn(s, 0, strlen(s), k);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
