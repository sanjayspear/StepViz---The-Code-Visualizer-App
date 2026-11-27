// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in hash-maps-sets, per language. The explanations are hand-written in ../hash-maps-sets.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  86: {
    code: {
      python: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i`,
      javascript: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
      java: `static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        if (seen.containsKey(target - nums[i])) return new int[] {seen.get(target - nums[i]), i};
        seen.put(nums[i], i);
    }
    return new int[0];
}`,
      cpp: `vector<int> twoSum(vector<int>& nums, int target) {
    map<int, int> seen;
    vector<int> out;
    for (int i = 0; i < nums.size(); i++) {
        if (seen.count(target - nums[i])) {
            out.push_back(seen[target - nums[i]]);
            out.push_back(i);
            return out;
        }
        seen[nums[i]] = i;
    }
    return out;
}`,
    },
  },
  87: {
    code: {
      python: `def contains_duplicate(nums):
    return len(set(nums)) != len(nums)`,
      javascript: `function containsDuplicate(nums) {
  return new Set(nums).size !== nums.length;
}`,
      java: `static boolean containsDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (!seen.add(x)) return true;
    }
    return false;
}`,
      cpp: `bool containsDuplicate(vector<int>& nums) {
    set<int> seen;
    for (int x : nums) {
        if (seen.count(x)) return true;
        seen.insert(x);
    }
    return false;
}`,
      c: `bool containsDuplicate(int nums[], int n) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (nums[i] == nums[j]) return true;
        }
    }
    return false;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  88: {
    code: {
      python: `def element_frequency(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    return counts`,
      javascript: `function elementFrequency(nums) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  return counts;
}`,
      java: `static Map<Integer, Integer> elementFrequency(int[] nums) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : nums) counts.put(x, counts.getOrDefault(x, 0) + 1);
    return counts;
}`,
      cpp: `map<int, int> elementFrequency(vector<int>& nums) {
    map<int, int> counts;
    for (int x : nums) counts[x]++;
    return counts;
}`,
    },
  },
  89: {
    code: {
      python: `def most_frequent(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    best = None
    for x, c in counts.items():
        if best is None or c > counts[best] or (c == counts[best] and x < best):
            best = x
    return best`,
      javascript: `function mostFrequent(nums) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  let best = null;
  for (const [x, c] of counts) {
    if (best === null || c > counts.get(best) || (c === counts.get(best) && x < best)) best = x;
  }
  return best;
}`,
      java: `static int mostFrequent(int[] nums) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : nums) counts.put(x, counts.getOrDefault(x, 0) + 1);
    int best = nums[0];
    for (int x : counts.keySet()) {
        int c = counts.get(x);
        int b = counts.get(best);
        if (c > b || (c == b && x < best)) best = x;
    }
    return best;
}`,
      cpp: `int mostFrequent(vector<int>& nums) {
    map<int, int> counts;
    for (int x : nums) counts[x]++;
    int best = 0;
    int bestCount = 0;
    for (auto [x, c] : counts) {
        if (c > bestCount) {
            best = x;
            bestCount = c;
        }
    }
    return best;
}`,
      c: `int mostFrequent(int nums[], int n) {
    int best = 0;
    int bestCount = 0;
    for (int i = 0; i < n; i++) {
        int count = 0;
        for (int j = 0; j < n; j++) {
            if (nums[j] == nums[i]) count++;
        }
        if (count > bestCount || (count == bestCount && nums[i] < best)) {
            best = nums[i];
            bestCount = count;
        }
    }
    return best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  90: {
    code: {
      python: `def appear_once(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    return [x for x in nums if counts[x] == 1]`,
      javascript: `function appearOnce(nums) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  return nums.filter((x) => counts.get(x) === 1);
}`,
      java: `static List<Integer> appearOnce(int[] nums) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : nums) counts.put(x, counts.getOrDefault(x, 0) + 1);
    List<Integer> out = new ArrayList<>();
    for (int x : nums) {
        if (counts.get(x) == 1) out.add(x);
    }
    return out;
}`,
      cpp: `vector<int> appearOnce(vector<int>& nums) {
    map<int, int> counts;
    for (int x : nums) counts[x]++;
    vector<int> out;
    for (int x : nums) {
        if (counts[x] == 1) out.push_back(x);
    }
    return out;
}`,
    },
  },
  91: {
    code: {
      python: `def same_elements(a, b):
    counts = {}
    for x in a:
        counts[x] = counts.get(x, 0) + 1
    for x in b:
        counts[x] = counts.get(x, 0) - 1
    return all(v == 0 for v in counts.values())`,
      javascript: `function sameElements(a, b) {
  if (a.length !== b.length) return false;
  const counts = new Map();
  for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
  for (const x of b) {
    if (!counts.get(x)) return false;
    counts.set(x, counts.get(x) - 1);
  }
  return true;
}`,
      java: `static boolean sameElements(int[] a, int[] b) {
    if (a.length != b.length) return false;
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : a) counts.put(x, counts.getOrDefault(x, 0) + 1);
    for (int x : b) {
        int c = counts.getOrDefault(x, 0);
        if (c == 0) return false;
        counts.put(x, c - 1);
    }
    return true;
}`,
      cpp: `bool sameElements(vector<int>& a, vector<int>& b) {
    if (a.size() != b.size()) return false;
    map<int, int> counts;
    for (int x : a) counts[x]++;
    for (int x : b) {
        if (counts[x] == 0) return false;
        counts[x]--;
    }
    return true;
}`,
      c: `int countIn(int a[], int n, int x) {
    int c = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] == x) c++;
    }
    return c;
}

bool sameElements(int a[], int aSize, int b[], int bSize) {
    if (aSize != bSize) return false;
    for (int i = 0; i < aSize; i++) {
        if (countIn(a, aSize, a[i]) != countIn(b, bSize, a[i])) return false;
    }
    return true;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  92: {
    code: {
      python: `def common_in_three(a, b, c):
    i = j = k = 0
    out = []
    while i < len(a) and j < len(b) and k < len(c):
        if a[i] == b[j] == c[k]:
            if not out or out[-1] != a[i]:
                out.append(a[i])
            i += 1
            j += 1
            k += 1
        else:
            smallest = min(a[i], b[j], c[k])
            if a[i] == smallest:
                i += 1
            if b[j] == smallest:
                j += 1
            if c[k] == smallest:
                k += 1
    return out`,
      javascript: `function commonInThree(a, b, c) {
  const out = [];
  let i = 0;
  let j = 0;
  let k = 0;
  while (i < a.length && j < b.length && k < c.length) {
    if (a[i] === b[j] && b[j] === c[k]) {
      if (out[out.length - 1] !== a[i]) out.push(a[i]);
      i++;
      j++;
      k++;
    } else {
      const smallest = Math.min(a[i], b[j], c[k]);
      if (a[i] === smallest) i++;
      else if (b[j] === smallest) j++;
      else k++;
    }
  }
  return out;
}`,
      java: `static List<Integer> commonInThree(int[] a, int[] b, int[] c) {
    List<Integer> out = new ArrayList<>();
    int i = 0;
    int j = 0;
    int k = 0;
    while (i < a.length && j < b.length && k < c.length) {
        if (a[i] == b[j] && b[j] == c[k]) {
            if (out.isEmpty() || out.get(out.size() - 1) != a[i]) out.add(a[i]);
            i++;
            j++;
            k++;
        } else {
            int smallest = Math.min(a[i], Math.min(b[j], c[k]));
            if (a[i] == smallest) i++;
            else if (b[j] == smallest) j++;
            else k++;
        }
    }
    return out;
}`,
      cpp: `vector<int> commonInThree(vector<int>& a, vector<int>& b, vector<int>& c) {
    vector<int> out;
    int i = 0;
    int j = 0;
    int k = 0;
    while (i < a.size() && j < b.size() && k < c.size()) {
        if (a[i] == b[j] && b[j] == c[k]) {
            if (out.empty() || out.back() != a[i]) out.push_back(a[i]);
            i++;
            j++;
            k++;
        } else {
            int smallest = min(a[i], min(b[j], c[k]));
            if (a[i] == smallest) i++;
            else if (b[j] == smallest) j++;
            else k++;
        }
    }
    return out;
}`,
    },
  },
  93: {
    code: {
      python: `def is_isomorphic(s, t):
    if len(s) != len(t):
        return False
    to_t, to_s = {}, {}
    for a, b in zip(s, t):
        if to_t.get(a, b) != b or to_s.get(b, a) != a:
            return False
        to_t[a] = b
        to_s[b] = a
    return True`,
      javascript: `function isIsomorphic(s, t) {
  if (s.length !== t.length) return false;
  const st = new Map();
  const ts = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i];
    const b = t[i];
    if ((st.has(a) && st.get(a) !== b) || (ts.has(b) && ts.get(b) !== a)) return false;
    st.set(a, b);
    ts.set(b, a);
  }
  return true;
}`,
      java: `static boolean isIsomorphic(String s, String t) {
    if (s.length() != t.length()) return false;
    Map<Character, Character> st = new HashMap<>();
    Map<Character, Character> ts = new HashMap<>();
    for (int i = 0; i < s.length(); i++) {
        char a = s.charAt(i);
        char b = t.charAt(i);
        if (st.containsKey(a) && st.get(a) != b) return false;
        if (ts.containsKey(b) && ts.get(b) != a) return false;
        st.put(a, b);
        ts.put(b, a);
    }
    return true;
}`,
      cpp: `bool isIsomorphic(string s, string t) {
    if (s.size() != t.size()) return false;
    map<char, char> st;
    map<char, char> ts;
    for (int i = 0; i < s.size(); i++) {
        char a = s[i];
        char b = t[i];
        if (st.count(a) && st[a] != b) return false;
        if (ts.count(b) && ts[b] != a) return false;
        st[a] = b;
        ts[b] = a;
    }
    return true;
}`,
      c: `bool isIsomorphic(char s[], char t[]) {
    if (strlen(s) != strlen(t)) return false;
    char st[128];
    char ts[128];
    for (int i = 0; i < 128; i++) {
        st[i] = 0;
        ts[i] = 0;
    }
    for (int i = 0; s[i] != '\\0'; i++) {
        char a = s[i];
        char b = t[i];
        if (st[a] != 0 && st[a] != b) return false;
        if (ts[b] != 0 && ts[b] != a) return false;
        st[a] = b;
        ts[b] = a;
    }
    return true;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  94: {
    code: {
      python: `def word_pattern(pattern, s):
    words = s.split()
    if len(words) != len(pattern):
        return False
    to_word, to_letter = {}, {}
    for p, w in zip(pattern, words):
        if to_word.get(p, w) != w or to_letter.get(w, p) != p:
            return False
        to_word[p] = w
        to_letter[w] = p
    return True`,
      javascript: `function wordPattern(pattern, s) {
  const words = s.split(" ");
  if (words.length !== pattern.length) return false;
  const lw = new Map();
  const wl = new Map();
  for (let i = 0; i < words.length; i++) {
    const l = pattern[i];
    const w = words[i];
    if ((lw.has(l) && lw.get(l) !== w) || (wl.has(w) && wl.get(w) !== l)) return false;
    lw.set(l, w);
    wl.set(w, l);
  }
  return true;
}`,
      java: `static boolean wordPattern(String pattern, String s) {
    String[] words = s.split(" ");
    if (words.length != pattern.length()) return false;
    Map<Character, String> lw = new HashMap<>();
    Map<String, Character> wl = new HashMap<>();
    for (int i = 0; i < words.length; i++) {
        char l = pattern.charAt(i);
        String w = words[i];
        if (lw.containsKey(l) && !lw.get(l).equals(w)) return false;
        if (wl.containsKey(w) && wl.get(w) != l) return false;
        lw.put(l, w);
        wl.put(w, l);
    }
    return true;
}`,
      cpp: `bool wordPattern(string pattern, string s) {
    vector<string> words;
    string word = "";
    for (char c : s) {
        if (c == ' ') {
            words.push_back(word);
            word = "";
        } else {
            word += c;
        }
    }
    words.push_back(word);
    if (words.size() != pattern.size()) return false;
    map<char, string> lw;
    map<string, char> wl;
    for (int i = 0; i < words.size(); i++) {
        char l = pattern[i];
        string w = words[i];
        if (lw.count(l) && lw[l] != w) return false;
        if (wl.count(w) && wl[w] != l) return false;
        lw[l] = w;
        wl[w] = l;
    }
    return true;
}`,
      c: `bool wordPattern(char pattern[], char s[]) {
    char words[50][20];
    int count = 0;
    int len = 0;
    for (int i = 0; ; i++) {
        if (s[i] == ' ' || s[i] == '\\0') {
            words[count][len] = '\\0';
            count++;
            len = 0;
            if (s[i] == '\\0') break;
        } else {
            words[count][len] = s[i];
            len++;
        }
    }
    int n = strlen(pattern);
    if (count != n) return false;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            bool sameLetter = pattern[i] == pattern[j];
            bool sameWord = strcmp(words[i], words[j]) == 0;
            if (sameLetter != sameWord) return false;
        }
    }
    return true;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  95: {
    code: {
      python: `def can_construct(note, magazine):
    counts = {}
    for ch in magazine:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in note:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1
    return True`,
      javascript: `function canConstruct(note, magazine) {
  const counts = new Map();
  for (const ch of magazine) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of note) {
    if (!counts.get(ch)) return false;
    counts.set(ch, counts.get(ch) - 1);
  }
  return true;
}`,
      java: `static boolean canConstruct(String note, String magazine) {
    int[] counts = new int[128];
    for (int i = 0; i < magazine.length(); i++) counts[magazine.charAt(i)]++;
    for (int i = 0; i < note.length(); i++) {
        char c = note.charAt(i);
        if (counts[c] == 0) return false;
        counts[c]--;
    }
    return true;
}`,
      cpp: `bool canConstruct(string note, string magazine) {
    map<char, int> counts;
    for (char c : magazine) counts[c]++;
    for (char c : note) {
        if (counts[c] == 0) return false;
        counts[c]--;
    }
    return true;
}`,
      c: `bool canConstruct(char note[], char magazine[]) {
    int counts[128];
    for (int i = 0; i < 128; i++) counts[i] = 0;
    for (int i = 0; magazine[i] != '\\0'; i++) counts[magazine[i]]++;
    for (int i = 0; note[i] != '\\0'; i++) {
        if (counts[note[i]] == 0) return false;
        counts[note[i]]--;
    }
    return true;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  96: {
    code: {
      python: `def is_happy(n):
    seen = set()
    while n != 1 and n not in seen:
        seen.add(n)
        n = sum(int(d) ** 2 for d in str(n))
    return n == 1`,
      javascript: `function isHappy(n) {
  const seen = new Set();
  while (n !== 1) {
    if (seen.has(n)) return false;
    seen.add(n);
    let next = 0;
    while (n > 0) {
      next += (n % 10) ** 2;
      n = Math.floor(n / 10);
    }
    n = next;
  }
  return true;
}`,
      java: `static boolean isHappy(int n) {
    Set<Integer> seen = new HashSet<>();
    while (n != 1) {
        if (seen.contains(n)) return false;
        seen.add(n);
        int next = 0;
        while (n > 0) {
            int d = n % 10;
            next += d * d;
            n /= 10;
        }
        n = next;
    }
    return true;
}`,
      cpp: `bool isHappy(int n) {
    set<int> seen;
    while (n != 1) {
        if (seen.count(n)) return false;
        seen.insert(n);
        int next = 0;
        while (n > 0) {
            int d = n % 10;
            next += d * d;
            n /= 10;
        }
        n = next;
    }
    return true;
}`,
      c: `int nextHappy(int n) {
    int total = 0;
    while (n > 0) {
        int d = n % 10;
        total += d * d;
        n /= 10;
    }
    return total;
}

bool isHappy(int n) {
    int slow = n;
    int fast = nextHappy(n);
    while (fast != 1 && slow != fast) {
        slow = nextHappy(slow);
        fast = nextHappy(nextHappy(fast));
    }
    return fast == 1;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  97: {
    code: {
      python: `def nearby_duplicate(nums, k):
    last = {}
    for i, x in enumerate(nums):
        if x in last and i - last[x] <= k:
            return True
        last[x] = i
    return False`,
      javascript: `function nearbyDuplicate(nums, k) {
  const last = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}`,
      java: `static boolean nearbyDuplicate(int[] nums, int k) {
    Map<Integer, Integer> last = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        if (last.containsKey(nums[i]) && i - last.get(nums[i]) <= k) return true;
        last.put(nums[i], i);
    }
    return false;
}`,
      cpp: `bool nearbyDuplicate(vector<int>& nums, int k) {
    map<int, int> last;
    for (int i = 0; i < nums.size(); i++) {
        if (last.count(nums[i]) && i - last[nums[i]] <= k) return true;
        last[nums[i]] = i;
    }
    return false;
}`,
      c: `bool nearbyDuplicate(int nums[], int n, int k) {
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n && j <= i + k; j++) {
            if (nums[i] == nums[j]) return true;
        }
    }
    return false;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  98: {
    code: {
      python: `def top_k_frequent(nums, k):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in counts.items():
        buckets[c].append(x)
    out = []
    for c in range(len(buckets) - 1, 0, -1):
        for x in buckets[c]:
            if len(out) < k:
                out.append(x)
    return out`,
      javascript: `function topKFrequent(nums, k) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a)).slice(0, k);
}`,
      java: `static List<Integer> topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : nums) counts.put(x, counts.getOrDefault(x, 0) + 1);
    List<Integer> values = new ArrayList<>(counts.keySet());
    values.sort((a, b) -> counts.get(b) - counts.get(a));
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i < k; i++) out.add(values.get(i));
    return out;
}`,
      cpp: `vector<int> topKFrequent(vector<int>& nums, int k) {
    map<int, int> counts;
    for (int x : nums) counts[x]++;
    vector<int> out;
    for (int round = 0; round < k; round++) {
        int best = 0;
        int bestCount = 0;
        for (auto [x, c] : counts) {
            if (c > bestCount) {
                best = x;
                bestCount = c;
            }
        }
        out.push_back(best);
        counts.erase(best);
    }
    return out;
}`,
    },
  },
  99: {
    code: {
      python: `def frequency_sort(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    order = sorted(counts, key=lambda ch: (-counts[ch], ch))
    return "".join(ch * counts[ch] for ch in order)`,
      javascript: `function frequencySort(s) {
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  const chars = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || (a < b ? -1 : a > b ? 1 : 0));
  return chars.map((ch) => ch.repeat(counts.get(ch))).join("");
}`,
      java: `static String frequencySort(String s) {
    Map<Character, Integer> counts = new HashMap<>();
    for (int i = 0; i < s.length(); i++) counts.put(s.charAt(i), counts.getOrDefault(s.charAt(i), 0) + 1);
    List<Character> chars = new ArrayList<>(counts.keySet());
    chars.sort((a, b) -> counts.get(b) != counts.get(a) ? counts.get(b) - counts.get(a) : a - b);
    String out = "";
    for (char c : chars) {
        for (int i = 0; i < counts.get(c); i++) out += c;
    }
    return out;
}`,
      cpp: `string frequencySort(string s) {
    map<char, int> counts;
    for (char c : s) counts[c]++;
    string out = "";
    while (!counts.empty()) {
        char best = ' ';
        int bestCount = 0;
        for (auto [c, n] : counts) {
            if (n > bestCount) {
                best = c;
                bestCount = n;
            }
        }
        for (int i = 0; i < bestCount; i++) out += best;
        counts.erase(best);
    }
    return out;
}`,
    },
  },
  100: {
    code: {
      python: `def subarray_sum_count(nums, k):
    seen = {0: 1}
    total = 0
    count = 0
    for x in nums:
        total += x
        count += seen.get(total - k, 0)
        seen[total] = seen.get(total, 0) + 1
    return count`,
      javascript: `function subarraySumCount(nums, k) {
  const seen = new Map([[0, 1]]);
  let total = 0;
  let count = 0;
  for (const x of nums) {
    total += x;
    count += seen.get(total - k) ?? 0;
    seen.set(total, (seen.get(total) ?? 0) + 1);
  }
  return count;
}`,
      java: `static int subarraySumCount(int[] nums, int k) {
    Map<Integer, Integer> seen = new HashMap<>();
    seen.put(0, 1);
    int total = 0;
    int count = 0;
    for (int x : nums) {
        total += x;
        count += seen.getOrDefault(total - k, 0);
        seen.put(total, seen.getOrDefault(total, 0) + 1);
    }
    return count;
}`,
      cpp: `int subarraySumCount(vector<int>& nums, int k) {
    map<int, int> seen;
    seen[0] = 1;
    int total = 0;
    int count = 0;
    for (int x : nums) {
        total += x;
        if (seen.count(total - k)) count += seen[total - k];
        seen[total]++;
    }
    return count;
}`,
      c: `int subarraySumCount(int nums[], int n, int k) {
    int count = 0;
    for (int i = 0; i < n; i++) {
        int total = 0;
        for (int j = i; j < n; j++) {
            total += nums[j];
            if (total == k) count++;
        }
    }
    return count;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  101: {
    code: {
      python: `def longest_zero_sum(nums):
    first = {0: -1}
    total = 0
    best = 0
    for i, x in enumerate(nums):
        total += x
        if total in first:
            best = max(best, i - first[total])
        else:
            first[total] = i
    return best`,
      javascript: `function longestZeroSum(nums) {
  const first = new Map([[0, -1]]);
  let total = 0;
  let best = 0;
  nums.forEach((x, i) => {
    total += x;
    if (first.has(total)) best = Math.max(best, i - first.get(total));
    else first.set(total, i);
  });
  return best;
}`,
      java: `static int longestZeroSum(int[] nums) {
    Map<Integer, Integer> first = new HashMap<>();
    first.put(0, -1);
    int total = 0;
    int best = 0;
    for (int i = 0; i < nums.length; i++) {
        total += nums[i];
        if (first.containsKey(total)) best = Math.max(best, i - first.get(total));
        else first.put(total, i);
    }
    return best;
}`,
      cpp: `int longestZeroSum(vector<int>& nums) {
    map<int, int> first;
    first[0] = -1;
    int total = 0;
    int best = 0;
    for (int i = 0; i < nums.size(); i++) {
        total += nums[i];
        if (first.count(total)) best = max(best, i - first[total]);
        else first[total] = i;
    }
    return best;
}`,
      c: `int longestZeroSum(int nums[], int n) {
    int best = 0;
    for (int i = 0; i < n; i++) {
        int total = 0;
        for (int j = i; j < n; j++) {
            total += nums[j];
            if (total == 0 && j - i + 1 > best) best = j - i + 1;
        }
    }
    return best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  102: {
    code: {
      python: `def longest_equal_01(nums):
    first = {0: -1}
    total = 0
    best = 0
    for i, x in enumerate(nums):
        total += 1 if x == 1 else -1
        if total in first:
            best = max(best, i - first[total])
        else:
            first[total] = i
    return best`,
      javascript: `function longestEqual01(nums) {
  const first = new Map([[0, -1]]);
  let total = 0;
  let best = 0;
  nums.forEach((x, i) => {
    total += x === 1 ? 1 : -1;
    if (first.has(total)) best = Math.max(best, i - first.get(total));
    else first.set(total, i);
  });
  return best;
}`,
      java: `static int longestEqual01(int[] nums) {
    Map<Integer, Integer> first = new HashMap<>();
    first.put(0, -1);
    int total = 0;
    int best = 0;
    for (int i = 0; i < nums.length; i++) {
        total += nums[i] == 1 ? 1 : -1;
        if (first.containsKey(total)) best = Math.max(best, i - first.get(total));
        else first.put(total, i);
    }
    return best;
}`,
      cpp: `int longestEqual01(vector<int>& nums) {
    map<int, int> first;
    first[0] = -1;
    int total = 0;
    int best = 0;
    for (int i = 0; i < nums.size(); i++) {
        total += nums[i] == 1 ? 1 : -1;
        if (first.count(total)) best = max(best, i - first[total]);
        else first[total] = i;
    }
    return best;
}`,
      c: `int longestEqual01(int nums[], int n) {
    int best = 0;
    for (int i = 0; i < n; i++) {
        int total = 0;
        for (int j = i; j < n; j++) {
            total += nums[j] == 1 ? 1 : -1;
            if (total == 0 && j - i + 1 > best) best = j - i + 1;
        }
    }
    return best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  103: {
    code: {
      python: `def pairs_with_difference(nums, k):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    if k == 0:
        return sum(1 for c in counts.values() if c >= 2)
    return sum(1 for x in counts if x + k in counts)`,
      javascript: `function pairsWithDifference(nums, k) {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  let pairs = 0;
  for (const [x, c] of counts) {
    if (k === 0 ? c >= 2 : counts.has(x + k)) pairs++;
  }
  return pairs;
}`,
      java: `static int pairsWithDifference(int[] nums, int k) {
    Map<Integer, Integer> counts = new HashMap<>();
    for (int x : nums) counts.put(x, counts.getOrDefault(x, 0) + 1);
    int pairs = 0;
    for (int x : counts.keySet()) {
        if (k == 0 ? counts.get(x) >= 2 : counts.containsKey(x + k)) pairs++;
    }
    return pairs;
}`,
      cpp: `int pairsWithDifference(vector<int>& nums, int k) {
    map<int, int> counts;
    for (int x : nums) counts[x]++;
    int pairs = 0;
    for (auto [x, c] : counts) {
        if (k == 0) {
            if (c >= 2) pairs++;
        } else if (counts.count(x + k)) {
            pairs++;
        }
    }
    return pairs;
}`,
      c: `int pairsWithDifference(int nums[], int n, int k) {
    int a[n + 1];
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
    int pairs = 0;
    for (int i = 0; i < n; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        if (k == 0) {
            if (i + 1 < n && a[i + 1] == a[i]) pairs++;
        } else {
            for (int j = i + 1; j < n; j++) {
                if (a[j] == a[i] + k) {
                    pairs++;
                    break;
                }
            }
        }
    }
    return pairs;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  104: {
    code: {
      python: `def pairs_divisible_by_k(nums, k):
    seen = {}
    count = 0
    for x in nums:
        r = x % k
        count += seen.get((k - r) % k, 0)
        seen[r] = seen.get(r, 0) + 1
    return count`,
      javascript: `function pairsDivisibleByK(nums, k) {
  const seen = new Map();
  let count = 0;
  for (const x of nums) {
    const r = ((x % k) + k) % k;
    count += seen.get((k - r) % k) ?? 0;
    seen.set(r, (seen.get(r) ?? 0) + 1);
  }
  return count;
}`,
      java: `static int pairsDivisibleByK(int[] nums, int k) {
    int[] seen = new int[k];
    int count = 0;
    for (int x : nums) {
        int r = ((x % k) + k) % k;
        count += seen[(k - r) % k];
        seen[r]++;
    }
    return count;
}`,
      cpp: `int pairsDivisibleByK(vector<int>& nums, int k) {
    vector<int> seen(k, 0);
    int count = 0;
    for (int x : nums) {
        int r = ((x % k) + k) % k;
        count += seen[(k - r) % k];
        seen[r]++;
    }
    return count;
}`,
      c: `int pairsDivisibleByK(int nums[], int n, int k) {
    int seen[k];
    for (int i = 0; i < k; i++) seen[i] = 0;
    int count = 0;
    for (int i = 0; i < n; i++) {
        int r = ((nums[i] % k) + k) % k;
        count += seen[(k - r) % k];
        seen[r]++;
    }
    return count;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  105: {
    code: {
      python: `def valid_sudoku(board):
    rows = [set() for _ in range(9)]
    cols = [set() for _ in range(9)]
    boxes = [set() for _ in range(9)]
    for r in range(9):
        for c in range(9):
            d = board[r][c]
            if d == ".":
                continue
            b = r // 3 * 3 + c // 3
            if d in rows[r] or d in cols[c] or d in boxes[b]:
                return False
            rows[r].add(d)
            cols[c].add(d)
            boxes[b].add(d)
    return True`,
      javascript: `function validSudoku(board) {
  const rows = Array.from({ length: 9 }, () => new Set());
  const cols = Array.from({ length: 9 }, () => new Set());
  const boxes = Array.from({ length: 9 }, () => new Set());
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const d = board[r][c];
      if (d === ".") continue;
      const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
      if (rows[r].has(d) || cols[c].has(d) || boxes[b].has(d)) return false;
      rows[r].add(d);
      cols[c].add(d);
      boxes[b].add(d);
    }
  }
  return true;
}`,
      java: `static boolean validSudoku(char[][] board) {
    boolean[][] rows = new boolean[9][10];
    boolean[][] cols = new boolean[9][10];
    boolean[][] boxes = new boolean[9][10];
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            char ch = board[r][c];
            if (ch == '.') continue;
            int d = ch - '0';
            int b = r / 3 * 3 + c / 3;
            if (rows[r][d] || cols[c][d] || boxes[b][d]) return false;
            rows[r][d] = true;
            cols[c][d] = true;
            boxes[b][d] = true;
        }
    }
    return true;
}`,
      cpp: `bool validSudoku(vector<vector<char>>& board) {
    vector<vector<int>> rows(9, vector<int>(10, 0));
    vector<vector<int>> cols(9, vector<int>(10, 0));
    vector<vector<int>> boxes(9, vector<int>(10, 0));
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            char d = board[r][c];
            if (d == '.') continue;
            int b = r / 3 * 3 + c / 3;
            int k = d - '0';
            if (rows[r][k] || cols[c][k] || boxes[b][k]) return false;
            rows[r][k] = 1;
            cols[c][k] = 1;
            boxes[b][k] = 1;
        }
    }
    return true;
}`,
    },
  },
  106: {
    code: {
      python: `def four_sum_count(a, b, c, d):
    sums = {}
    for x in a:
        for y in b:
            sums[x + y] = sums.get(x + y, 0) + 1
    count = 0
    for z in c:
        for w in d:
            count += sums.get(-(z + w), 0)
    return count`,
      javascript: `function fourSumCount(a, b, c, d) {
  const sums = new Map();
  for (const x of a) for (const y of b) sums.set(x + y, (sums.get(x + y) ?? 0) + 1);
  let count = 0;
  for (const z of c) for (const w of d) count += sums.get(-(z + w)) ?? 0;
  return count;
}`,
      java: `static int fourSumCount(int[] a, int[] b, int[] c, int[] d) {
    Map<Integer, Integer> sums = new HashMap<>();
    for (int x : a) {
        for (int y : b) sums.put(x + y, sums.getOrDefault(x + y, 0) + 1);
    }
    int count = 0;
    for (int z : c) {
        for (int w : d) count += sums.getOrDefault(-(z + w), 0);
    }
    return count;
}`,
      cpp: `int fourSumCount(vector<int>& a, vector<int>& b, vector<int>& c, vector<int>& d) {
    map<int, int> sums;
    for (int x : a) {
        for (int y : b) sums[x + y]++;
    }
    int count = 0;
    for (int z : c) {
        for (int w : d) {
            if (sums.count(-(z + w))) count += sums[-(z + w)];
        }
    }
    return count;
}`,
      c: `int fourSumCount(int a[], int aSize, int b[], int bSize, int c[], int cSize, int d[], int dSize) {
    int left[aSize * bSize + 1];
    int right[cSize * dSize + 1];
    int nl = 0;
    int nr = 0;
    for (int i = 0; i < aSize; i++) {
        for (int j = 0; j < bSize; j++) {
            left[nl] = a[i] + b[j];
            nl++;
        }
    }
    for (int i = 0; i < cSize; i++) {
        for (int j = 0; j < dSize; j++) {
            right[nr] = c[i] + d[j];
            nr++;
        }
    }
    int count = 0;
    for (int i = 0; i < nl; i++) {
        for (int j = 0; j < nr; j++) {
            if (left[i] + right[j] == 0) count++;
        }
    }
    return count;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  107: {
    code: {
      python: `class MyHashMap:
    def __init__(self):
        self.size = 16
        self.buckets = [[] for _ in range(self.size)]

    def put(self, key, value):
        bucket = self.buckets[key % self.size]
        for pair in bucket:
            if pair[0] == key:
                pair[1] = value
                return
        bucket.append([key, value])

    def get(self, key):
        for k, v in self.buckets[key % self.size]:
            if k == key:
                return v
        return -1

    def remove(self, key):
        bucket = self.buckets[key % self.size]
        for i, pair in enumerate(bucket):
            if pair[0] == key:
                bucket.pop(i)
                return`,
      javascript: `class MyHashMap {
  constructor() {
    this.buckets = Array.from({ length: 16 }, () => []);
  }

  put(key, value) {
    const bucket = this.buckets[key % 16];
    for (const pair of bucket) {
      if (pair[0] === key) {
        pair[1] = value;
        return;
      }
    }
    bucket.push([key, value]);
  }

  get(key) {
    for (const pair of this.buckets[key % 16]) if (pair[0] === key) return pair[1];
    return -1;
  }

  remove(key) {
    const bucket = this.buckets[key % 16];
    const i = bucket.findIndex((pair) => pair[0] === key);
    if (i >= 0) bucket.splice(i, 1);
  }
}`,
      java: `class MyHashMap {
    List<List<Integer>> keys = new ArrayList<>();
    List<List<Integer>> values = new ArrayList<>();

    MyHashMap() {
        for (int i = 0; i < 16; i++) {
            keys.add(new ArrayList<>());
            values.add(new ArrayList<>());
        }
    }

    void put(int key, int value) {
        List<Integer> ks = keys.get(key % 16);
        List<Integer> vs = values.get(key % 16);
        for (int i = 0; i < ks.size(); i++) {
            if (ks.get(i) == key) {
                vs.set(i, value);
                return;
            }
        }
        ks.add(key);
        vs.add(value);
    }

    int get(int key) {
        List<Integer> ks = keys.get(key % 16);
        for (int i = 0; i < ks.size(); i++) {
            if (ks.get(i) == key) return values.get(key % 16).get(i);
        }
        return -1;
    }

    void remove(int key) {
        List<Integer> ks = keys.get(key % 16);
        for (int i = 0; i < ks.size(); i++) {
            if (ks.get(i) == key) {
                ks.remove(i);
                values.get(key % 16).remove(i);
                return;
            }
        }
    }
}`,
      cpp: `class MyHashMap {
public:
    vector<vector<int>> keys;
    vector<vector<int>> values;

    MyHashMap() {
        for (int i = 0; i < 16; i++) {
            vector<int> empty;
            keys.push_back(empty);
            values.push_back(empty);
        }
    }

    void put(int key, int value) {
        int b = key % 16;
        for (int i = 0; i < keys[b].size(); i++) {
            if (keys[b][i] == key) {
                values[b][i] = value;
                return;
            }
        }
        keys[b].push_back(key);
        values[b].push_back(value);
    }

    int get(int key) {
        int b = key % 16;
        for (int i = 0; i < keys[b].size(); i++) {
            if (keys[b][i] == key) return values[b][i];
        }
        return -1;
    }

    void remove(int key) {
        int b = key % 16;
        for (int i = 0; i < keys[b].size(); i++) {
            if (keys[b][i] == key) {
                keys[b].erase(keys[b].begin() + i);
                values[b].erase(values[b].begin() + i);
                return;
            }
        }
    }
};`,
    },
    includes: {
      cpp: ["#include <algorithm>", "#include <set>", "#include <unordered_map>", "#include <unordered_set>"],
    },
  },
  108: {
    code: {
      python: `class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.data = OrderedDict()

    def get(self, key):
        if key not in self.data:
            return -1
        self.data.move_to_end(key)
        return self.data[key]

    def put(self, key, value):
        self.data[key] = value
        self.data.move_to_end(key)
        if len(self.data) > self.capacity:
            self.data.popitem(last=False)`,
      javascript: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.items = new Map();
  }

  get(key) {
    if (!this.items.has(key)) return -1;
    const value = this.items.get(key);
    this.items.delete(key);
    this.items.set(key, value);
    return value;
  }

  put(key, value) {
    this.items.delete(key);
    this.items.set(key, value);
    if (this.items.size > this.capacity) this.items.delete(this.items.keys().next().value);
  }
}`,
      java: `class LRUCache {
    int capacity;
    LinkedHashMap<Integer, Integer> items = new LinkedHashMap<>();

    LRUCache(int capacity) {
        this.capacity = capacity;
    }

    int get(int key) {
        if (!items.containsKey(key)) return -1;
        int value = items.get(key);
        items.remove(key);
        items.put(key, value);
        return value;
    }

    void put(int key, int value) {
        items.remove(key);
        items.put(key, value);
        if (items.size() > capacity) {
            int oldest = -1;
            for (int k : items.keySet()) {
                oldest = k;
                break;
            }
            items.remove(oldest);
        }
    }
}`,
      cpp: `class LRUCache {
public:
    int capacity;
    int clock = 0;
    vector<int> keys;
    vector<int> values;
    vector<int> used;

    LRUCache(int capacity) {
        this->capacity = capacity;
    }

    int find(int key) {
        for (int i = 0; i < keys.size(); i++) {
            if (keys[i] == key) return i;
        }
        return -1;
    }

    int get(int key) {
        int i = find(key);
        if (i == -1) return -1;
        clock++;
        used[i] = clock;
        return values[i];
    }

    void put(int key, int value) {
        clock++;
        int i = find(key);
        if (i != -1) {
            values[i] = value;
            used[i] = clock;
            return;
        }
        keys.push_back(key);
        values.push_back(value);
        used.push_back(clock);
        if (keys.size() > capacity) {
            int oldest = 0;
            for (int k = 1; k < used.size(); k++) {
                if (used[k] < used[oldest]) oldest = k;
            }
            keys.erase(keys.begin() + oldest);
            values.erase(values.begin() + oldest);
            used.erase(used.begin() + oldest);
        }
    }
};`,
    },
    includes: {
      python: ["from collections import OrderedDict"],
      cpp: ["#include <algorithm>", "#include <set>", "#include <unordered_map>", "#include <unordered_set>"],
    },
  },
  109: {
    code: {
      python: `def group_shifted(strings):
    groups = {}
    for w in strings:
        key = tuple((ord(w[i]) - ord(w[i - 1])) % 26 for i in range(1, len(w)))
        groups.setdefault(key, []).append(w)
    return list(groups.values())`,
      javascript: `function groupShifted(words) {
  const groups = new Map();
  for (const w of words) {
    const gaps = [];
    for (let i = 1; i < w.length; i++) gaps.push((w.charCodeAt(i) - w.charCodeAt(i - 1) + 26) % 26);
    const key = gaps.join(",");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
      java: `static List<List<String>> groupShifted(String[] words) {
    Map<String, List<String>> groups = new LinkedHashMap<>();
    for (String w : words) {
        String key = "";
        for (int i = 1; i < w.length(); i++) key += ((w.charAt(i) - w.charAt(i - 1) + 26) % 26) + ",";
        if (!groups.containsKey(key)) groups.put(key, new ArrayList<>());
        groups.get(key).add(w);
    }
    return new ArrayList<>(groups.values());
}`,
      cpp: `vector<vector<string>> groupShifted(vector<string> words) {
    map<string, int> where;
    vector<vector<string>> groups;
    for (string w : words) {
        string key = "";
        for (int i = 1; i < w.size(); i++) key += to_string((w[i] - w[i - 1] + 26) % 26) + ",";
        if (where.count(key) == 0) {
            where[key] = groups.size();
            vector<string> fresh;
            groups.push_back(fresh);
        }
        groups[where[key]].push_back(w);
    }
    return groups;
}`,
    },
  },
  110: {
    code: {
      python: `def first_missing_positive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            j = nums[i] - 1
            nums[i], nums[j] = nums[j], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1`,
      javascript: `function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const j = nums[i] - 1;
      [nums[i], nums[j]] = [nums[j], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}`,
      java: `static int firstMissingPositive(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            int t = nums[i];
            nums[i] = nums[j];
            nums[j] = t;
        }
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return n + 1;
}`,
      cpp: `int firstMissingPositive(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            int t = nums[i];
            nums[i] = nums[j];
            nums[j] = t;
        }
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return n + 1;
}`,
      c: `int firstMissingPositive(int nums[], int n) {
    for (int i = 0; i < n; i++) {
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
            int j = nums[i] - 1;
            int t = nums[i];
            nums[i] = nums[j];
            nums[j] = t;
        }
    }
    for (int i = 0; i < n; i++) {
        if (nums[i] != i + 1) return i + 1;
    }
    return n + 1;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
