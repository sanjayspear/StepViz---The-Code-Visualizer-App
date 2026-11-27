// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in strings, per language. The explanations are hand-written in ../strings.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  26: {
    code: {
      python: `def reverse_string(s):
    out = ""
    for i in range(len(s) - 1, -1, -1):
        out += s[i]
    return out`,
      javascript: `function reverseString(s) {
  let out = "";
  for (let i = s.length - 1; i >= 0; i--) out += s[i];
  return out;
}`,
      java: `static String reverseString(String s) {
    String out = "";
    for (int i = s.length() - 1; i >= 0; i--) out += s.charAt(i);
    return out;
}`,
      cpp: `string reverseString(string s) {
    string out = "";
    for (int i = s.size() - 1; i >= 0; i--) out += s[i];
    return out;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  27: {
    code: {
      python: `def is_palindrome_text(s):
    letters = [ch.lower() for ch in s if ch.isalpha()]
    i, j = 0, len(letters) - 1
    while i < j:
        if letters[i] != letters[j]:
            return False
        i += 1
        j -= 1
    return True`,
      javascript: `function isPalindromeText(s) {
  const letters = [...s].filter((ch) => /[a-z]/i.test(ch)).map((ch) => ch.toLowerCase());
  let i = 0;
  let j = letters.length - 1;
  while (i < j) {
    if (letters[i] !== letters[j]) return false;
    i++;
    j--;
  }
  return true;
}`,
      java: `static boolean isPalindromeText(String s) {
    String letters = "";
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (Character.isLetter(c)) letters += Character.toLowerCase(c);
    }
    int i = 0;
    int j = letters.length() - 1;
    while (i < j) {
        if (letters.charAt(i) != letters.charAt(j)) return false;
        i++;
        j--;
    }
    return true;
}`,
      cpp: `bool isPalindromeText(string s) {
    string letters = "";
    for (char c : s) {
        if (isalpha(c)) letters += char(tolower(c));
    }
    int i = 0;
    int j = letters.size() - 1;
    while (i < j) {
        if (letters[i] != letters[j]) return false;
        i++;
        j--;
    }
    return true;
}`,
      c: `bool isPalindromeText(char s[]) {
    int i = 0;
    int j = strlen(s) - 1;
    while (i < j) {
        if (!isalpha(s[i])) i++;
        else if (!isalpha(s[j])) j--;
        else {
            if (tolower(s[i]) != tolower(s[j])) return false;
            i++;
            j--;
        }
    }
    return true;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>"],
    },
  },
  28: {
    code: {
      python: `def count_vowels_consonants(s):
    vowels = consonants = 0
    for ch in s:
        if ch.isalpha():
            if ch.lower() in "aeiou":
                vowels += 1
            else:
                consonants += 1
    return vowels, consonants`,
      javascript: `function countVowelsConsonants(s) {
  let vowels = 0;
  let consonants = 0;
  for (const ch of s) {
    if (!/[a-z]/i.test(ch)) continue;
    if ("aeiou".includes(ch.toLowerCase())) vowels++;
    else consonants++;
  }
  return [vowels, consonants];
}`,
      java: `static int[] countVowelsConsonants(String s) {
    int vowels = 0;
    int consonants = 0;
    for (int i = 0; i < s.length(); i++) {
        char c = Character.toLowerCase(s.charAt(i));
        if (!Character.isLetter(c)) continue;
        if ("aeiou".indexOf(c) >= 0) vowels++;
        else consonants++;
    }
    return new int[] {vowels, consonants};
}`,
      cpp: `vector<int> countVowelsConsonants(string s) {
    int vowels = 0;
    int consonants = 0;
    string v = "aeiou";
    for (char c : s) {
        if (!isalpha(c)) continue;
        char low = tolower(c);
        if (v.find(low) != string::npos) vowels++;
        else consonants++;
    }
    vector<int> out;
    out.push_back(vowels);
    out.push_back(consonants);
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  29: {
    code: {
      python: `def char_frequency(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    return counts`,
      javascript: `function charFrequency(s) {
  const counts = {};
  for (const ch of s) counts[ch] = (counts[ch] ?? 0) + 1;
  return counts;
}`,
      java: `static Map<Character, Integer> charFrequency(String s) {
    Map<Character, Integer> counts = new HashMap<>();
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        counts.put(c, counts.getOrDefault(c, 0) + 1);
    }
    return counts;
}`,
      cpp: `map<char, int> charFrequency(string s) {
    map<char, int> counts;
    for (char c : s) counts[c]++;
    return counts;
}`,
    },
    includes: {
      cpp: ["#include <set>"],
    },
  },
  30: {
    code: {
      python: `def first_non_repeating(s):
    counts = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in s:
        if counts[ch] == 1:
            return ch
    return None`,
      javascript: `function firstNonRepeating(s) {
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of s) if (counts.get(ch) === 1) return ch;
  return null;
}`,
      java: `static String firstNonRepeating(String s) {
    Map<Character, Integer> counts = new HashMap<>();
    for (int i = 0; i < s.length(); i++) counts.put(s.charAt(i), counts.getOrDefault(s.charAt(i), 0) + 1);
    for (int i = 0; i < s.length(); i++) {
        if (counts.get(s.charAt(i)) == 1) return "" + s.charAt(i);
    }
    return null;
}`,
      cpp: `string firstNonRepeating(string s) {
    map<char, int> counts;
    for (char c : s) counts[c]++;
    for (char c : s) {
        if (counts[c] == 1) return string(1, c);
    }
    return "";
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  31: {
    code: {
      python: `def first_repeating(s):
    seen = set()
    for ch in s:
        if ch in seen:
            return ch
        seen.add(ch)
    return None`,
      javascript: `function firstRepeating(s) {
  const seen = new Set();
  for (const ch of s) {
    if (seen.has(ch)) return ch;
    seen.add(ch);
  }
  return null;
}`,
      java: `static String firstRepeating(String s) {
    Set<Character> seen = new HashSet<>();
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (seen.contains(c)) return "" + c;
        seen.add(c);
    }
    return null;
}`,
      cpp: `string firstRepeating(string s) {
    set<char> seen;
    for (char c : s) {
        if (seen.count(c)) return string(1, c);
        seen.insert(c);
    }
    return "";
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  32: {
    code: {
      python: `def remove_duplicates(s):
    seen = set()
    out = ""
    for ch in s:
        if ch not in seen:
            seen.add(ch)
            out += ch
    return out`,
      javascript: `function removeDuplicates(s) {
  const seen = new Set();
  let out = "";
  for (const ch of s) {
    if (!seen.has(ch)) {
      seen.add(ch);
      out += ch;
    }
  }
  return out;
}`,
      java: `static String removeDuplicates(String s) {
    Set<Character> seen = new HashSet<>();
    String out = "";
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (!seen.contains(c)) {
            seen.add(c);
            out += c;
        }
    }
    return out;
}`,
      cpp: `string removeDuplicates(string s) {
    set<char> seen;
    string out = "";
    for (char c : s) {
        if (!seen.count(c)) {
            seen.insert(c);
            out += c;
        }
    }
    return out;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  33: {
    code: {
      python: `def are_anagrams(a, b):
    if len(a) != len(b):
        return False
    counts = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        counts[ch] = counts.get(ch, 0) - 1
    return all(v == 0 for v in counts.values())`,
      javascript: `function areAnagrams(a, b) {
  if (a.length !== b.length) return false;
  const counts = new Map();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of b) {
    if (!counts.get(ch)) return false;
    counts.set(ch, counts.get(ch) - 1);
  }
  return true;
}`,
      java: `static boolean areAnagrams(String a, String b) {
    if (a.length() != b.length()) return false;
    int[] counts = new int[128];
    for (int i = 0; i < a.length(); i++) counts[a.charAt(i)]++;
    for (int i = 0; i < b.length(); i++) {
        if (counts[b.charAt(i)] == 0) return false;
        counts[b.charAt(i)]--;
    }
    return true;
}`,
      cpp: `bool areAnagrams(string a, string b) {
    if (a.size() != b.size()) return false;
    map<char, int> counts;
    for (char c : a) counts[c]++;
    for (char c : b) {
        if (counts[c] == 0) return false;
        counts[c]--;
    }
    return true;
}`,
      c: `bool areAnagrams(char a[], char b[]) {
    int counts[128];
    for (int i = 0; i < 128; i++) counts[i] = 0;
    for (int i = 0; a[i] != '\\0'; i++) counts[a[i]]++;
    for (int i = 0; b[i] != '\\0'; i++) counts[b[i]]--;
    for (int i = 0; i < 128; i++) {
        if (counts[i] != 0) return false;
    }
    return true;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  34: {
    code: {
      python: `def reverse_words(sentence):
    words = sentence.split()
    return " ".join(words[i] for i in range(len(words) - 1, -1, -1))`,
      javascript: `function reverseWords(sentence) {
  const words = sentence.split(" ").filter((w) => w !== "");
  const out = [];
  for (let i = words.length - 1; i >= 0; i--) out.push(words[i]);
  return out.join(" ");
}`,
      java: `static String reverseWords(String sentence) {
    String[] parts = sentence.split(" ");
    String out = "";
    for (int i = parts.length - 1; i >= 0; i--) {
        if (parts[i].isEmpty()) continue;
        out += out.isEmpty() ? parts[i] : " " + parts[i];
    }
    return out;
}`,
      cpp: `string reverseWords(string sentence) {
    vector<string> words;
    string word = "";
    for (char c : sentence) {
        if (c == ' ') {
            if (!word.empty()) words.push_back(word);
            word = "";
        } else {
            word += c;
        }
    }
    if (!word.empty()) words.push_back(word);
    string out = "";
    for (int i = words.size() - 1; i >= 0; i--) {
        if (!out.empty()) out += " ";
        out += words[i];
    }
    return out;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  35: {
    code: {
      python: `def reverse_each_word(s):
    return " ".join(word[::-1] for word in s.split(" "))`,
      javascript: `function reverseEachWord(sentence) {
  return sentence
    .split(" ")
    .map((w) => [...w].reverse().join(""))
    .join(" ");
}`,
      java: `static String reverseEachWord(String sentence) {
    String out = "";
    String word = "";
    for (int i = 0; i < sentence.length(); i++) {
        char c = sentence.charAt(i);
        if (c == ' ') {
            out += word + " ";
            word = "";
        } else {
            word = c + word;
        }
    }
    return out + word;
}`,
      cpp: `string reverseEachWord(string sentence) {
    string out = "";
    string word = "";
    for (char c : sentence) {
        if (c == ' ') {
            out += word + " ";
            word = "";
        } else {
            word = c + word;
        }
    }
    return out + word;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  36: {
    code: {
      python: `def capitalize_words(s):
    out = ""
    for i, ch in enumerate(s):
        if i == 0 or s[i - 1] == " ":
            out += ch.upper()
        else:
            out += ch
    return out`,
      javascript: `function capitalizeWords(sentence) {
  let out = "";
  for (let i = 0; i < sentence.length; i++) {
    const ch = sentence[i];
    out += i === 0 || sentence[i - 1] === " " ? ch.toUpperCase() : ch;
  }
  return out;
}`,
      java: `static String capitalizeWords(String sentence) {
    String out = "";
    for (int i = 0; i < sentence.length(); i++) {
        char c = sentence.charAt(i);
        out += (i == 0 || sentence.charAt(i - 1) == ' ') ? Character.toUpperCase(c) : c;
    }
    return out;
}`,
      cpp: `string capitalizeWords(string sentence) {
    string out = "";
    for (int i = 0; i < sentence.size(); i++) {
        char c = sentence[i];
        if (i == 0 || sentence[i - 1] == ' ') out += char(toupper(c));
        else out += c;
    }
    return out;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  37: {
    code: {
      python: `def all_unique(s):
    for i in range(len(s)):
        for j in range(i + 1, len(s)):
            if s[i] == s[j]:
                return False
    return True`,
      javascript: `function allUnique(s) {
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j < s.length; j++) {
      if (s[i] === s[j]) return false;
    }
  }
  return true;
}`,
      java: `static boolean allUnique(String s) {
    for (int i = 0; i < s.length(); i++) {
        for (int j = i + 1; j < s.length(); j++) {
            if (s.charAt(i) == s.charAt(j)) return false;
        }
    }
    return true;
}`,
      cpp: `bool allUnique(string s) {
    for (int i = 0; i < s.size(); i++) {
        for (int j = i + 1; j < s.size(); j++) {
            if (s[i] == s[j]) return false;
        }
    }
    return true;
}`,
      c: `bool allUnique(char s[]) {
    int n = strlen(s);
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            if (s[i] == s[j]) return false;
        }
    }
    return true;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  38: {
    code: {
      python: `def longest_word(sentence):
    best = ""
    for word in sentence.split():
        if len(word) > len(best):
            best = word
    return best`,
      javascript: `function longestWord(sentence) {
  let best = "";
  for (const w of sentence.split(" ")) if (w.length > best.length) best = w;
  return best;
}`,
      java: `static String longestWord(String sentence) {
    String best = "";
    for (String w : sentence.split(" ")) {
        if (w.length() > best.length()) best = w;
    }
    return best;
}`,
      cpp: `string longestWord(string sentence) {
    string best = "";
    string word = "";
    for (char c : sentence) {
        if (c == ' ') {
            if (word.size() > best.size()) best = word;
            word = "";
        } else {
            word += c;
        }
    }
    if (word.size() > best.size()) best = word;
    return best;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  39: {
    code: {
      python: `def count_words(s):
    count = 0
    for i, ch in enumerate(s):
        if ch != " " and (i == 0 or s[i - 1] == " "):
            count += 1
    return count`,
      javascript: `function countWords(s) {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== " " && (i === 0 || s[i - 1] === " ")) count++;
  }
  return count;
}`,
      java: `static int countWords(String s) {
    int count = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) != ' ' && (i == 0 || s.charAt(i - 1) == ' ')) count++;
    }
    return count;
}`,
      cpp: `int countWords(string s) {
    int count = 0;
    for (int i = 0; i < s.size(); i++) {
        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) count++;
    }
    return count;
}`,
      c: `int countWords(char s[]) {
    int count = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        if (s[i] != ' ' && (i == 0 || s[i - 1] == ' ')) count++;
    }
    return count;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  40: {
    code: {
      python: `def is_rotation(a, b):
    return len(a) == len(b) and b in a + a`,
      javascript: `function isRotation(a, b) {
  return a.length === b.length && (a + a).includes(b);
}`,
      java: `static boolean isRotation(String a, String b) {
    return a.length() == b.length() && (a + a).contains(b);
}`,
      cpp: `bool isRotation(string a, string b) {
    return a.size() == b.size() && (a + a).find(b) != string::npos;
}`,
      c: `bool isRotation(char a[], char b[]) {
    int n = strlen(a);
    if (n != strlen(b)) return false;
    if (n == 0) return true;
    for (int k = 0; k < n; k++) {
        bool same = true;
        for (int i = 0; i < n; i++) {
            if (b[i] != a[(i + k) % n]) {
                same = false;
                break;
            }
        }
        if (same) return true;
    }
    return false;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  41: {
    code: {
      python: `def compress(s):
    out = ""
    i = 0
    while i < len(s):
        j = i
        while j < len(s) and s[j] == s[i]:
            j += 1
        out += s[i] + str(j - i)
        i = j
    return out if len(out) < len(s) else s`,
      javascript: `function compress(s) {
  let out = "";
  let i = 0;
  while (i < s.length) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    out += s[i] + (j - i);
    i = j;
  }
  return out.length < s.length ? out : s;
}`,
      java: `static String compress(String s) {
    String out = "";
    int i = 0;
    while (i < s.length()) {
        int j = i;
        while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
        out += s.charAt(i) + "" + (j - i);
        i = j;
    }
    return out.length() < s.length() ? out : s;
}`,
      cpp: `string compress(string s) {
    string out = "";
    int i = 0;
    while (i < s.size()) {
        int j = i;
        while (j < s.size() && s[j] == s[i]) j++;
        out += s[i];
        out += to_string(j - i);
        i = j;
    }
    return out.size() < s.size() ? out : s;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  42: {
    code: {
      python: `def decode(s):
    out = ""
    i = 0
    while i < len(s):
        letter = s[i]
        i += 1
        count = 0
        while i < len(s) and s[i].isdigit():
            count = count * 10 + int(s[i])
            i += 1
        out += letter * count
    return out`,
      javascript: `function decode(s) {
  let out = "";
  let i = 0;
  while (i < s.length) {
    const letter = s[i++];
    let count = 0;
    while (i < s.length && s[i] >= "0" && s[i] <= "9") count = count * 10 + Number(s[i++]);
    out += letter.repeat(count);
  }
  return out;
}`,
      java: `static String decode(String s) {
    String out = "";
    int i = 0;
    while (i < s.length()) {
        char letter = s.charAt(i);
        i++;
        int count = 0;
        while (i < s.length() && Character.isDigit(s.charAt(i))) {
            count = count * 10 + (s.charAt(i) - '0');
            i++;
        }
        for (int k = 0; k < count; k++) out += letter;
    }
    return out;
}`,
      cpp: `string decode(string s) {
    string out = "";
    int i = 0;
    while (i < s.size()) {
        char letter = s[i];
        i++;
        int count = 0;
        while (i < s.size() && isdigit(s[i])) {
            count = count * 10 + (s[i] - '0');
            i++;
        }
        for (int k = 0; k < count; k++) out += letter;
    }
    return out;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  43: {
    code: {
      python: `def longest_common_prefix(words):
    if not words:
        return ""
    prefix = ""
    for i in range(len(words[0])):
        ch = words[0][i]
        for w in words[1:]:
            if i >= len(w) or w[i] != ch:
                return prefix
        prefix += ch
    return prefix`,
      javascript: `function longestCommonPrefix(words) {
  if (words.length === 0) return "";
  let prefix = "";
  for (let i = 0; i < words[0].length; i++) {
    const ch = words[0][i];
    if (words.some((w) => w[i] !== ch)) break;
    prefix += ch;
  }
  return prefix;
}`,
      java: `static String longestCommonPrefix(String[] words) {
    if (words.length == 0) return "";
    String prefix = "";
    for (int i = 0; i < words[0].length(); i++) {
        char c = words[0].charAt(i);
        for (String w : words) {
            if (i >= w.length() || w.charAt(i) != c) return prefix;
        }
        prefix += c;
    }
    return prefix;
}`,
      cpp: `string longestCommonPrefix(vector<string> words) {
    if (words.empty()) return "";
    string prefix = "";
    for (int i = 0; i < words[0].size(); i++) {
        char c = words[0][i];
        for (string w : words) {
            if (i >= w.size() || w[i] != c) return prefix;
        }
        prefix += c;
    }
    return prefix;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  44: {
    code: {
      python: `def is_pangram(s):
    letters = set(ch for ch in s.lower() if "a" <= ch <= "z")
    return len(letters) == 26`,
      javascript: `function isPangram(s) {
  const seen = new Set();
  for (const ch of s.toLowerCase()) if (ch >= "a" && ch <= "z") seen.add(ch);
  return seen.size === 26;
}`,
      java: `static boolean isPangram(String s) {
    boolean[] seen = new boolean[26];
    String lower = s.toLowerCase();
    for (int i = 0; i < lower.length(); i++) {
        char c = lower.charAt(i);
        if (c >= 'a' && c <= 'z') seen[c - 'a'] = true;
    }
    for (boolean b : seen) {
        if (!b) return false;
    }
    return true;
}`,
      cpp: `bool isPangram(string s) {
    vector<bool> seen(26, false);
    for (char c : s) {
        if (isalpha(c)) seen[tolower(c) - 'a'] = true;
    }
    for (bool b : seen) {
        if (!b) return false;
    }
    return true;
}`,
      c: `bool isPangram(char s[]) {
    bool seen[26];
    for (int i = 0; i < 26; i++) seen[i] = false;
    for (int i = 0; s[i] != '\\0'; i++) {
        if (isalpha(s[i])) seen[tolower(s[i]) - 'a'] = true;
    }
    for (int i = 0; i < 26; i++) {
        if (!seen[i]) return false;
    }
    return true;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>"],
    },
  },
  45: {
    code: {
      python: `def is_subsequence(a, b):
    i = 0
    for ch in b:
        if i < len(a) and a[i] == ch:
            i += 1
    return i == len(a)`,
      javascript: `function isSubsequence(a, b) {
  let i = 0;
  for (const ch of b) if (i < a.length && ch === a[i]) i++;
  return i === a.length;
}`,
      java: `static boolean isSubsequence(String a, String b) {
    int i = 0;
    for (int j = 0; j < b.length(); j++) {
        if (i < a.length() && a.charAt(i) == b.charAt(j)) i++;
    }
    return i == a.length();
}`,
      cpp: `bool isSubsequence(string a, string b) {
    int i = 0;
    for (char c : b) {
        if (i < a.size() && a[i] == c) i++;
    }
    return i == a.size();
}`,
      c: `bool isSubsequence(char a[], char b[]) {
    int i = 0;
    for (int j = 0; b[j] != '\\0' && a[i] != '\\0'; j++) {
        if (a[i] == b[j]) i++;
    }
    return a[i] == '\\0';
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  46: {
    code: {
      python: `def find_index(text, word):
    for i in range(len(text) - len(word) + 1):
        match = True
        for j in range(len(word)):
            if text[i + j] != word[j]:
                match = False
                break
        if match:
            return i
    return -1`,
      javascript: `function findIndex(text, word) {
  for (let i = 0; i + word.length <= text.length; i++) {
    let j = 0;
    while (j < word.length && text[i + j] === word[j]) j++;
    if (j === word.length) return i;
  }
  return -1;
}`,
      java: `static int findIndex(String text, String word) {
    for (int i = 0; i + word.length() <= text.length(); i++) {
        int j = 0;
        while (j < word.length() && text.charAt(i + j) == word.charAt(j)) j++;
        if (j == word.length()) return i;
    }
    return -1;
}`,
      cpp: `int findIndex(string text, string word) {
    for (int i = 0; i + word.size() <= text.size(); i++) {
        int j = 0;
        while (j < word.size() && text[i + j] == word[j]) j++;
        if (j == word.size()) return i;
    }
    return -1;
}`,
      c: `int findIndex(char text[], char word[]) {
    int n = strlen(text);
    int m = strlen(word);
    for (int i = 0; i + m <= n; i++) {
        int k = 0;
        while (k < m && text[i + k] == word[k]) k++;
        if (k == m) return i;
    }
    return -1;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  47: {
    code: {
      python: `def permutations(s):
    if len(s) <= 1:
        return [s]
    out = []
    for i in range(len(s)):
        for rest in permutations(s[:i] + s[i + 1:]):
            out.append(s[i] + rest)
    return out`,
      javascript: `function permutations(s) {
  if (s.length <= 1) return [s];
  const out = [];
  for (let i = 0; i < s.length; i++) {
    for (const rest of permutations(s.slice(0, i) + s.slice(i + 1))) out.push(s[i] + rest);
  }
  return out;
}`,
      java: `static List<String> permutations(String s) {
    List<String> out = new ArrayList<>();
    if (s.length() <= 1) {
        out.add(s);
        return out;
    }
    for (int i = 0; i < s.length(); i++) {
        String rest = s.substring(0, i) + s.substring(i + 1);
        for (String p : permutations(rest)) out.add(s.charAt(i) + p);
    }
    return out;
}`,
      cpp: `vector<string> permutations(string s) {
    vector<string> out;
    if (s.size() <= 1) {
        out.push_back(s);
        return out;
    }
    for (int i = 0; i < s.size(); i++) {
        string rest = s.substr(0, i) + s.substr(i + 1);
        vector<string> tails = permutations(rest);
        for (string p : tails) out.push_back(s[i] + p);
    }
    return out;
}`,
    },
    includes: {
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  48: {
    code: {
      python: `def my_atoi(s):
    i = 0
    while i < len(s) and s[i] == " ":
        i += 1
    sign = 1
    if i < len(s) and s[i] in "+-":
        if s[i] == "-":
            sign = -1
        i += 1
    value = 0
    while i < len(s) and "0" <= s[i] <= "9":
        value = value * 10 + (ord(s[i]) - ord("0"))
        i += 1
    value *= sign
    return max(-2147483648, min(2147483647, value))`,
      javascript: `function myAtoi(s) {
  let i = 0;
  while (i < s.length && s[i] === " ") i++;
  let sign = 1;
  if (s[i] === "+" || s[i] === "-") {
    if (s[i] === "-") sign = -1;
    i++;
  }
  let value = 0;
  while (i < s.length && s[i] >= "0" && s[i] <= "9") {
    value = value * 10 + (s.charCodeAt(i) - 48);
    i++;
  }
  value *= sign;
  return Math.max(-2147483648, Math.min(2147483647, value));
}`,
      java: `static int myAtoi(String s) {
    int i = 0;
    while (i < s.length() && s.charAt(i) == ' ') i++;
    int sign = 1;
    if (i < s.length() && (s.charAt(i) == '+' || s.charAt(i) == '-')) {
        if (s.charAt(i) == '-') sign = -1;
        i++;
    }
    long value = 0;
    while (i < s.length() && Character.isDigit(s.charAt(i))) {
        value = value * 10 + (s.charAt(i) - '0');
        if (value > 2147483648L) break;
        i++;
    }
    value *= sign;
    if (value > 2147483647L) return 2147483647;
    if (value < -2147483648L) return -2147483648;
    return (int) value;
}`,
      cpp: `int myAtoi(string s) {
    int i = 0;
    while (i < s.size() && s[i] == ' ') i++;
    int sign = 1;
    if (i < s.size() && (s[i] == '+' || s[i] == '-')) {
        if (s[i] == '-') sign = -1;
        i++;
    }
    long long value = 0;
    while (i < s.size() && isdigit(s[i])) {
        value = value * 10 + (s[i] - '0');
        if (value > 2147483648LL) break;
        i++;
    }
    value *= sign;
    if (value > 2147483647LL) return 2147483647;
    if (value < -2147483648LL) return -2147483648LL;
    return value;
}`,
      c: `int myAtoi(char s[]) {
    int i = 0;
    while (s[i] == ' ') i++;
    int sign = 1;
    if (s[i] == '+' || s[i] == '-') {
        if (s[i] == '-') sign = -1;
        i++;
    }
    long long value = 0;
    while (isdigit(s[i])) {
        value = value * 10 + (s[i] - '0');
        if (sign * value > INT_MAX) return INT_MAX;
        if (sign * value < INT_MIN) return INT_MIN;
        i++;
    }
    return (int) (sign * value);
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>"],
    },
  },
  49: {
    code: {
      python: `def longest_palindrome(s):
    best = ""
    for centre in range(len(s)):
        for left, right in ((centre, centre), (centre, centre + 1)):
            while left >= 0 and right < len(s) and s[left] == s[right]:
                left -= 1
                right += 1
            if right - left - 1 > len(best):
                best = s[left + 1:right]
    return best`,
      javascript: `function longestPalindrome(s) {
  let best = "";
  const grow = (lo, hi) => {
    while (lo >= 0 && hi < s.length && s[lo] === s[hi]) {
      lo--;
      hi++;
    }
    return s.slice(lo + 1, hi);
  };
  for (let i = 0; i < s.length; i++) {
    for (const p of [grow(i, i), grow(i, i + 1)]) if (p.length > best.length) best = p;
  }
  return best;
}`,
      java: `static String longestPalindrome(String s) {
    String best = "";
    for (int c = 0; c < s.length(); c++) {
        for (int extra = 0; extra < 2; extra++) {
            int lo = c;
            int hi = c + extra;
            while (lo >= 0 && hi < s.length() && s.charAt(lo) == s.charAt(hi)) {
                lo--;
                hi++;
            }
            if (hi - lo - 1 > best.length()) best = s.substring(lo + 1, hi);
        }
    }
    return best;
}`,
      cpp: `string longestPalindrome(string s) {
    string best = "";
    for (int c = 0; c < s.size(); c++) {
        for (int extra = 0; extra < 2; extra++) {
            int lo = c;
            int hi = c + extra;
            while (lo >= 0 && hi < s.size() && s[lo] == s[hi]) {
                lo--;
                hi++;
            }
            if (hi - lo - 1 > best.size()) best = s.substr(lo + 1, hi - lo - 1);
        }
    }
    return best;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  50: {
    code: {
      python: `def group_anagrams(words):
    groups = {}
    for w in words:
        key = "".join(sorted(w))
        groups.setdefault(key, []).append(w)
    return list(groups.values())`,
      javascript: `function groupAnagrams(words) {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
      java: `static List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new LinkedHashMap<>();
    for (String w : words) {
        char[] cs = w.toCharArray();
        Arrays.sort(cs);
        String key = new String(cs);
        if (!groups.containsKey(key)) groups.put(key, new ArrayList<>());
        groups.get(key).add(w);
    }
    List<List<String>> out = new ArrayList<>();
    for (List<String> g : groups.values()) out.add(g);
    return out;
}`,
      cpp: `vector<vector<string>> groupAnagrams(vector<string> words) {
    map<string, int> where;
    vector<vector<string>> groups;
    for (string w : words) {
        vector<int> counts(26, 0);
        for (char c : w) counts[c - 'a']++;
        string key = "";
        for (int n : counts) key += to_string(n) + ",";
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
    includes: {
      cpp: ["#include <set>"],
    },
  },
  51: {
    code: {
      python: `def min_deletions_to_anagram(a, b):
    counts = {}
    for ch in a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in b:
        counts[ch] = counts.get(ch, 0) - 1
    return sum(abs(v) for v in counts.values())`,
      javascript: `function minDeletionsToAnagram(a, b) {
  const counts = new Map();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of b) counts.set(ch, (counts.get(ch) ?? 0) - 1);
  let total = 0;
  for (const n of counts.values()) total += Math.abs(n);
  return total;
}`,
      java: `static int minDeletionsToAnagram(String a, String b) {
    int[] counts = new int[128];
    for (int i = 0; i < a.length(); i++) counts[a.charAt(i)]++;
    for (int i = 0; i < b.length(); i++) counts[b.charAt(i)]--;
    int total = 0;
    for (int n : counts) total += Math.abs(n);
    return total;
}`,
      cpp: `int minDeletionsToAnagram(string a, string b) {
    vector<int> counts(128, 0);
    for (char c : a) counts[c]++;
    for (char c : b) counts[c]--;
    int total = 0;
    for (int n : counts) total += abs(n);
    return total;
}`,
      c: `int minDeletionsToAnagram(char a[], char b[]) {
    int counts[128];
    for (int i = 0; i < 128; i++) counts[i] = 0;
    for (int i = 0; a[i] != '\\0'; i++) counts[a[i]]++;
    for (int i = 0; b[i] != '\\0'; i++) counts[b[i]]--;
    int total = 0;
    for (int i = 0; i < 128; i++) total += abs(counts[i]);
    return total;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  52: {
    code: {
      python: `def one_edit_away(a, b):
    if a == b or abs(len(a) - len(b)) > 1:
        return False
    if len(a) < len(b):
        a, b = b, a
    i = j = 0
    edited = False
    while i < len(a) and j < len(b):
        if a[i] != b[j]:
            if edited:
                return False
            edited = True
            if len(a) == len(b):
                j += 1
        else:
            j += 1
        i += 1
    return True`,
      javascript: `function oneEditAway(a, b) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length < b.length) [a, b] = [b, a];
  let i = 0;
  while (i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i);
}`,
      java: `static boolean oneEditAway(String a, String b) {
    if (a.equals(b) || Math.abs(a.length() - b.length()) > 1) return false;
    if (a.length() < b.length()) {
        String t = a;
        a = b;
        b = t;
    }
    int i = 0;
    while (i < b.length() && a.charAt(i) == b.charAt(i)) i++;
    if (a.length() == b.length()) return a.substring(i + 1).equals(b.substring(i + 1));
    return a.substring(i + 1).equals(b.substring(i));
}`,
      cpp: `bool oneEditAway(string a, string b) {
    if (a == b) return false;
    if (a.size() < b.size()) {
        string t = a;
        a = b;
        b = t;
    }
    if (a.size() - b.size() > 1) return false;
    int i = 0;
    while (i < b.size() && a[i] == b[i]) i++;
    if (a.size() == b.size()) return a.substr(i + 1) == b.substr(i + 1);
    return a.substr(i + 1) == b.substr(i);
}`,
      c: `bool oneEditAway(char a[], char b[]) {
    int n = strlen(a);
    int m = strlen(b);
    if (abs(n - m) > 1) return false;
    int i = 0;
    int j = 0;
    bool edited = false;
    while (i < n && j < m) {
        if (a[i] == b[j]) {
            i++;
            j++;
            continue;
        }
        if (edited) return false;
        edited = true;
        if (n > m) i++;
        else if (m > n) j++;
        else {
            i++;
            j++;
        }
    }
    // What is left over at the end of the longer text is one more edit.
    if (i < n || j < m) {
        if (edited) return false;
        edited = true;
    }
    return edited;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  53: {
    code: {
      python: `def zigzag(s, rows):
    if rows == 1:
        return s
    lines = [""] * rows
    row, step = 0, 1
    for ch in s:
        lines[row] += ch
        if row == 0:
            step = 1
        elif row == rows - 1:
            step = -1
        row += step
    return "".join(lines)`,
      javascript: `function zigzag(s, rows) {
  if (rows === 1) return s;
  const lines = new Array(rows).fill("");
  let row = 0;
  let step = 1;
  for (const ch of s) {
    lines[row] += ch;
    if (row === 0) step = 1;
    else if (row === rows - 1) step = -1;
    row += step;
  }
  return lines.join("");
}`,
      java: `static String zigzag(String s, int rows) {
    if (rows == 1) return s;
    String[] lines = new String[rows];
    for (int r = 0; r < rows; r++) lines[r] = "";
    int row = 0;
    int step = 1;
    for (int i = 0; i < s.length(); i++) {
        lines[row] += s.charAt(i);
        if (row == 0) step = 1;
        else if (row == rows - 1) step = -1;
        row += step;
    }
    String out = "";
    for (String line : lines) out += line;
    return out;
}`,
      cpp: `string zigzag(string s, int rows) {
    if (rows == 1) return s;
    vector<string> lines(rows, "");
    int row = 0;
    int step = 1;
    for (char c : s) {
        lines[row] += c;
        if (row == 0) step = 1;
        else if (row == rows - 1) step = -1;
        row += step;
    }
    string out = "";
    for (string line : lines) out += line;
    return out;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  54: {
    code: {
      python: `def count_and_say(n):
    term = "1"
    for _ in range(n - 1):
        out = ""
        i = 0
        while i < len(term):
            j = i
            while j < len(term) and term[j] == term[i]:
                j += 1
            out += str(j - i) + term[i]
            i = j
        term = out
    return term`,
      javascript: `function countAndSay(n) {
  let term = "1";
  for (let k = 1; k < n; k++) {
    let next = "";
    let i = 0;
    while (i < term.length) {
      let j = i;
      while (j < term.length && term[j] === term[i]) j++;
      next += String(j - i) + term[i];
      i = j;
    }
    term = next;
  }
  return term;
}`,
      java: `static String countAndSay(int n) {
    String term = "1";
    for (int k = 1; k < n; k++) {
        String next = "";
        int i = 0;
        while (i < term.length()) {
            int j = i;
            while (j < term.length() && term.charAt(j) == term.charAt(i)) j++;
            next += (j - i) + "" + term.charAt(i);
            i = j;
        }
        term = next;
    }
    return term;
}`,
      cpp: `string countAndSay(int n) {
    string term = "1";
    for (int k = 1; k < n; k++) {
        string next = "";
        int i = 0;
        while (i < term.size()) {
            int j = i;
            while (j < term.size() && term[j] == term[i]) j++;
            next += to_string(j - i);
            next += term[i];
            i = j;
        }
        term = next;
    }
    return term;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
  55: {
    code: {
      python: `def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing = len(t)
    best = ""
    left = 0
    for right, ch in enumerate(s):
        if need.get(ch, 0) > 0:
            missing -= 1
        need[ch] = need.get(ch, 0) - 1
        while missing == 0:
            if not best or right - left + 1 < len(best):
                best = s[left:right + 1]
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return best`,
      javascript: `function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  let missing = t.length;
  let best = "";
  let left = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (need.has(ch)) {
      if (need.get(ch) > 0) missing--;
      need.set(ch, need.get(ch) - 1);
    }
    while (missing === 0) {
      if (best === "" || right - left + 1 < best.length) best = s.slice(left, right + 1);
      const out = s[left++];
      if (need.has(out)) {
        need.set(out, need.get(out) + 1);
        if (need.get(out) > 0) missing++;
      }
    }
  }
  return best;
}`,
      java: `static String minWindow(String s, String t) {
    int[] need = new int[128];
    for (int i = 0; i < t.length(); i++) need[t.charAt(i)]++;
    int missing = t.length();
    String best = "";
    int left = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (need[c] > 0) missing--;
        need[c]--;
        while (missing == 0) {
            if (best.isEmpty() || right - left + 1 < best.length()) best = s.substring(left, right + 1);
            char out = s.charAt(left);
            left++;
            need[out]++;
            if (need[out] > 0) missing++;
        }
    }
    return best;
}`,
      cpp: `string minWindow(string s, string t) {
    vector<int> need(128, 0);
    for (char c : t) need[c]++;
    int missing = t.size();
    string best = "";
    int left = 0;
    for (int right = 0; right < s.size(); right++) {
        char c = s[right];
        if (need[c] > 0) missing--;
        need[c]--;
        while (missing == 0) {
            if (best.empty() || right - left + 1 < best.size()) best = s.substr(left, right - left + 1);
            char out = s[left];
            left++;
            need[out]++;
            if (need[out] > 0) missing++;
        }
    }
    return best;
}`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <map>", "#include <set>"],
    },
  },
};
