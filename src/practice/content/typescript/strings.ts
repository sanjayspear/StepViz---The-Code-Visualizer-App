// Practice, TypeScript: Strings (Q26-Q55). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/strings.solutions.ts.
import { fromJs } from './shared';
import { STRINGS_JS } from '../javascript/strings';

export const STRINGS_TS = fromJs(STRINGS_JS, {
  26: `function reverseString(s: string): string {
  // Return s backwards. Do not use reverse().
  return "";
}

console.log(reverseString("hello"));
`,
  27: `function isPalindromeText(s: string): boolean {
  // true if s reads the same both ways, looking only at letters and ignoring upper/lower case.
  return false;
}

console.log(isPalindromeText("A man, a plan, a canal: Panama"));
`,
  28: `function countVowelsConsonants(s: string): number[] {
  // [number of vowels, number of consonants] among the letters of s (other characters don't count).
  return [];
}

console.log(countVowelsConsonants("Hello World"));
`,
  29: `function charFrequency(s: string): Map<string, number> {
  // A Map from each character of s to how many times it appears.
  return new Map();
}

console.log(charFrequency("hello"));
`,
  30: `function firstNonRepeating(s: string): string | null {
  // The first character that appears only once in s, or null.
  return "";
}

console.log(firstNonRepeating("leetcode"));
`,
  31: `function firstRepeating(s: string): string | null {
  // The first character that appears a second time (reading left to right), or null.
  return "";
}

console.log(firstRepeating("abcb"));
`,
  32: `function removeDuplicates(s: string): string {
  // Keep only the first time each character appears, in order.
  return "";
}

console.log(removeDuplicates("banana"));
`,
  33: `function areAnagrams(a: string, b: string): boolean {
  // true if b uses exactly the same letters as a (each the same number of times).
  return false;
}

console.log(areAnagrams("listen", "silent"));
`,
  34: `function reverseWords(sentence: string): string {
  // The words in reverse order, joined by single spaces (extra spaces are dropped).
  return "";
}

console.log(reverseWords("the sky is blue"));
`,
  35: `function reverseEachWord(sentence: string): string {
  // Reverse every word on its own; keep the words in their places.
  return "";
}

console.log(reverseEachWord("hello world"));
`,
  36: `function capitalizeWords(sentence: string): string {
  // Make the first letter of every word upper case; leave everything else as it is.
  return "";
}

console.log(capitalizeWords("hello world"));
`,
  37: `function allUnique(s: string): boolean {
  // true if no character appears twice. Do not use extra data structures.
  return false;
}

console.log(allUnique("abc"));
`,
  38: `function longestWord(sentence: string): string {
  // The longest word (the first one if several are equally long); "" if there are none.
  return "";
}

console.log(longestWord("I love programming"));
`,
  39: `function countWords(s: string): number {
  // How many words (runs of characters that are not spaces) are in s?
  return 0;
}

console.log(countWords("  hello   world  "));
`,
  40: `function isRotation(a: string, b: string): boolean {
  // true if b is a turned around a (some letters moved from the front to the back).
  return false;
}

console.log(isRotation("waterbottle", "erbottlewat"));
`,
  41: `function compress(s: string): string {
  // Each run of a letter becomes the letter and its count ("aaab" -> "a3b1").
  // Return s itself if the compressed text is not shorter.
  return "";
}

console.log(compress("aaabbbcc"));
`,
  42: `function decode(s: string): string {
  // Each letter is followed by how many times it repeats ("a10" is ten a's).
  return "";
}

console.log(decode("a3b2"));
`,
  43: `function longestCommonPrefix(words: string[]): string {
  // The longest start that every word shares ("" if there is none or no words).
  return "";
}

console.log(longestCommonPrefix(["flower", "flow", "flight"]));
`,
  44: `function isPangram(s: string): boolean {
  // true if s uses every letter a to z at least once (upper or lower case).
  return false;
}

console.log(isPangram("The quick brown fox jumps over the lazy dog"));
`,
  45: `function isSubsequence(a: string, b: string): boolean {
  // true if the letters of a appear in b in the same order (not always side by side).
  return false;
}

console.log(isSubsequence("abc", "ahbgdc"));
`,
  46: `function findIndex(text: string, word: string): number {
  // The first position where word starts in text, or -1. Search by hand.
  return 0;
}

console.log(findIndex("hello", "ll"));
`,
  47: `function permutations(s: string): string[] {
  // Every ordering of the letters of s (all letters are different).
  return [];
}

console.log(permutations("abc"));
`,
  48: `function myAtoi(s: string): number {
  // Skip leading spaces, read an optional + or -, then the digits until something else.
  // Keep the answer between -2147483648 and 2147483647. 0 if there are no digits.
  return 0;
}

console.log(myAtoi("   -42"));
`,
  49: `function longestPalindrome(s: string): string {
  // The longest part of s (letters side by side) that reads the same both ways.
  // If several are equally long, the first one.
  return "";
}

console.log(longestPalindrome("cbbd"));
`,
  50: `function groupAnagrams(words: string[]): string[][] {
  // Put words that are anagrams of each other in the same group.
  return [];
}

console.log(groupAnagrams(["eat", "tea", "tan", "ate", "nat", "bat"]));
`,
  51: `function minDeletionsToAnagram(a: string, b: string): number {
  // How many letters must be deleted (from either word) so the two become anagrams?
  return 0;
}

console.log(minDeletionsToAnagram("cde", "abc"));
`,
  52: `function oneEditAway(a: string, b: string): boolean {
  // true if exactly one insert, delete or replace of a letter turns a into b.
  return false;
}

console.log(oneEditAway("pale", "ple"));
`,
  53: `function zigzag(s: string, rows: number): string {
  // Write s in a zigzag over rows lines (down, then diagonally up, ...), then read the lines one by one.
  return "";
}

console.log(zigzag("PAYPALISHIRING", 3));
`,
  54: `function countAndSay(n: number): string {
  // Term 1 is "1"; each next term describes the one before ("1" -> "11" -> "21" -> "1211").
  return "";
}

console.log(countAndSay(4));
`,
  55: `function minWindow(s: string, t: string): string {
  // The shortest part of s (side by side) that contains every letter of t
  // (with repeats); "" if there is none.
  return "";
}

console.log(minWindow("ADOBECODEBANC", "ABC"));
`,
});
