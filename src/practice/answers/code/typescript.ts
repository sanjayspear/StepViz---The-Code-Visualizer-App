// Generated from the TypeScript reference solutions (tests/practice/ts/), which pass TypeScript's strict
// check and every test: the code of each TypeScript worked answer. Like JavaScript, a ListNode, TreeNode or
// Node class the starter already has is left out. The explanations are the hand-written ones (../<topic>.ts).

export const TS_CODE: Record<number, string> = {
  1: `function swap(a: number, b: number): number[] {
  a = a + b;
  b = a - b;
  a = a - b;
  return [a, b];
}`,
  2: `function isEven(n: number): boolean {
  return Math.trunc(n / 2) * 2 === n;
}`,
  3: `function digitSum(n: number): number {
  let total = 0;
  while (n > 0) {
    total += n % 10;
    n = Math.floor(n / 10);
  }
  return total;
}`,
  4: `function reverseInt(n: number): number {
  const sign = n < 0 ? -1 : 1;
  n = Math.abs(n);
  let result = 0;
  while (n > 0) {
    result = result * 10 + (n % 10);
    n = Math.floor(n / 10);
  }
  return sign * result;
}`,
  5: `function isPalindromeNumber(n: number): boolean {
  if (n < 0) return false;
  let reversed = 0;
  let rest = n;
  while (rest > 0) {
    reversed = reversed * 10 + (rest % 10);
    rest = Math.floor(rest / 10);
  }
  return reversed === n;
}`,
  6: `function countDigits(n: number): number {
  n = Math.abs(n);
  if (n === 0) return 1;
  let count = 0;
  while (n > 0) {
    n = Math.floor(n / 10);
    count++;
  }
  return count;
}`,
  7: `function factorialIter(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function factorialRec(n: number): number {
  if (n <= 1) return 1;
  return n * factorialRec(n - 1);
}`,
  8: `function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}`,
  9: `function primesUpTo(n: number): number[] {
  if (n < 2) return [];
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= n; m += p) isPrime[m] = false;
    }
  }
  const out = [];
  for (let i = 2; i <= n; i++) if (isPrime[i]) out.push(i);
  return out;
}`,
  10: `function gcd(a: number, b: number): number {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function lcm(a: number, b: number): number {
  return (a * b) / gcd(a, b);
}`,
  11: `function isArmstrong(n: number): boolean {
  let k = 0;
  for (let rest = n; rest > 0; rest = Math.floor(rest / 10)) k++;
  let total = 0;
  for (let rest = n; rest > 0; rest = Math.floor(rest / 10)) total += (rest % 10) ** k;
  return total === n;
}`,
  12: `function isPerfect(n: number): boolean {
  if (n < 2) return false;
  let total = 0;
  for (let d = 1; d < n; d++) if (n % d === 0) total += d;
  return total === n;
}`,
  13: `function fib(n: number): number {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
  14: `function isPowerOfTwo(n: number): boolean {
  if (n < 1) return false;
  while (n % 2 === 0) n /= 2;
  return n === 1;
}`,
  15: `function toBinary(n: number): string {
  if (n === 0) return "0";
  let out = "";
  while (n > 0) {
    out = (n % 2) + out;
    n = Math.floor(n / 2);
  }
  return out;
}`,
  16: `function fromBinary(s: string): number {
  let value = 0;
  for (const ch of s) value = value * 2 + Number(ch);
  return value;
}`,
  17: `function countOnes(n: number): number {
  let count = 0;
  while (n > 0) {
    count += n % 2;
    n = Math.floor(n / 2);
  }
  return count;
}`,
  18: `function power(x: number, n: number): number {
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;
    x *= x;
    n = Math.floor(n / 2);
  }
  return result;
}`,
  19: `function intSqrt(n: number): number {
  let low = 0;
  let high = n;
  let answer = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid <= n) {
      answer = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }
  return answer;
}`,
  20: `function isLeap(year: number): boolean {
  if (year % 400 === 0) return true;
  if (year % 100 === 0) return false;
  return year % 4 === 0;
}`,
  21: `function sumMultiples(limit: number): number {
  let total = 0;
  for (let i = 1; i < limit; i++) if (i % 3 === 0 || i % 5 === 0) total += i;
  return total;
}`,
  22: `function toRoman(n: number): string {
  const table: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [value, letters] of table) {
    while (n >= value) {
      out += letters;
      n -= value;
    }
  }
  return out;
}`,
  23: `function fromRoman(s: string): number {
  const value: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = value[s[i]];
    if (i + 1 < s.length && v < value[s[i + 1]]) total -= v;
    else total += v;
  }
  return total;
}`,
  24: `function addStrings(a: string, b: string): string {
  let i = a.length - 1;
  let j = b.length - 1;
  let carry = 0;
  let out = "";
  while (i >= 0 || j >= 0 || carry) {
    const total = (i >= 0 ? Number(a[i]) : 0) + (j >= 0 ? Number(b[j]) : 0) + carry;
    out = (total % 10) + out;
    carry = Math.floor(total / 10);
    i--;
    j--;
  }
  return out;
}`,
  25: `function multiplyStrings(a: string, b: string): string {
  const places = new Array(a.length + b.length).fill(0);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      places[a.length - 1 - i + (b.length - 1 - j)] += Number(a[i]) * Number(b[j]);
    }
  }
  for (let k = 0; k + 1 < places.length; k++) {
    places[k + 1] += Math.floor(places[k] / 10);
    places[k] %= 10;
  }
  while (places.length > 1 && places[places.length - 1] === 0) places.pop();
  return places.reverse().join("");
}`,
  26: `function reverseString(s: string): string {
  let out = "";
  for (let i = s.length - 1; i >= 0; i--) out += s[i];
  return out;
}`,
  27: `function isPalindromeText(s: string): boolean {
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
  28: `function countVowelsConsonants(s: string): number[] {
  let vowels = 0;
  let consonants = 0;
  for (const ch of s) {
    if (!/[a-z]/i.test(ch)) continue;
    if ("aeiou".includes(ch.toLowerCase())) vowels++;
    else consonants++;
  }
  return [vowels, consonants];
}`,
  29: `function charFrequency(s: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return counts;
}`,
  30: `function firstNonRepeating(s: string): string | null {
  const counts = new Map<string, number>();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of s) if (counts.get(ch) === 1) return ch;
  return null;
}`,
  31: `function firstRepeating(s: string): string | null {
  const seen = new Set<string>();
  for (const ch of s) {
    if (seen.has(ch)) return ch;
    seen.add(ch);
  }
  return null;
}`,
  32: `function removeDuplicates(s: string): string {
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
  33: `function areAnagrams(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of b) {
    if (!counts.get(ch)) return false;
    counts.set(ch, counts.get(ch) - 1);
  }
  return true;
}`,
  34: `function reverseWords(sentence: string): string {
  const words = sentence.split(" ").filter((w) => w !== "");
  const out = [];
  for (let i = words.length - 1; i >= 0; i--) out.push(words[i]);
  return out.join(" ");
}`,
  35: `function reverseEachWord(sentence: string): string {
  return sentence
    .split(" ")
    .map((w) => [...w].reverse().join(""))
    .join(" ");
}`,
  36: `function capitalizeWords(sentence: string): string {
  let out = "";
  for (let i = 0; i < sentence.length; i++) {
    const ch = sentence[i];
    out += i === 0 || sentence[i - 1] === " " ? ch.toUpperCase() : ch;
  }
  return out;
}`,
  37: `function allUnique(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    for (let j = i + 1; j < s.length; j++) {
      if (s[i] === s[j]) return false;
    }
  }
  return true;
}`,
  38: `function longestWord(sentence: string): string {
  let best = "";
  for (const w of sentence.split(" ")) if (w.length > best.length) best = w;
  return best;
}`,
  39: `function countWords(s: string): number {
  let count = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== " " && (i === 0 || s[i - 1] === " ")) count++;
  }
  return count;
}`,
  40: `function isRotation(a: string, b: string): boolean {
  return a.length === b.length && (a + a).includes(b);
}`,
  41: `function compress(s: string): string {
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
  42: `function decode(s: string): string {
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
  43: `function longestCommonPrefix(words: string[]): string {
  if (words.length === 0) return "";
  let prefix = "";
  for (let i = 0; i < words[0].length; i++) {
    const ch = words[0][i];
    if (words.some((w) => w[i] !== ch)) break;
    prefix += ch;
  }
  return prefix;
}`,
  44: `function isPangram(s: string): boolean {
  const seen = new Set();
  for (const ch of s.toLowerCase()) if (ch >= "a" && ch <= "z") seen.add(ch);
  return seen.size === 26;
}`,
  45: `function isSubsequence(a: string, b: string): boolean {
  let i = 0;
  for (const ch of b) if (i < a.length && ch === a[i]) i++;
  return i === a.length;
}`,
  46: `function findIndex(text: string, word: string): number {
  for (let i = 0; i + word.length <= text.length; i++) {
    let j = 0;
    while (j < word.length && text[i + j] === word[j]) j++;
    if (j === word.length) return i;
  }
  return -1;
}`,
  47: `function permutations(s: string): string[] {
  if (s.length <= 1) return [s];
  const out = [];
  for (let i = 0; i < s.length; i++) {
    for (const rest of permutations(s.slice(0, i) + s.slice(i + 1))) out.push(s[i] + rest);
  }
  return out;
}`,
  48: `function myAtoi(s: string): number {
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
  49: `function longestPalindrome(s: string): string {
  let best = "";
  const grow = (lo: number, hi: number): string => {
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
  50: `function groupAnagrams(words: string[]): string[][] {
  const groups = new Map();
  for (const w of words) {
    const key = [...w].sort().join("");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(w);
  }
  return [...groups.values()];
}`,
  51: `function minDeletionsToAnagram(a: string, b: string): number {
  const counts = new Map();
  for (const ch of a) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of b) counts.set(ch, (counts.get(ch) ?? 0) - 1);
  let total = 0;
  for (const n of counts.values()) total += Math.abs(n);
  return total;
}`,
  52: `function oneEditAway(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length < b.length) [a, b] = [b, a];
  let i = 0;
  while (i < b.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i);
}`,
  53: `function zigzag(s: string, rows: number): string {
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
  54: `function countAndSay(n: number): string {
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
  55: `function minWindow(s: string, t: string): string {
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
  56: `function findMinMax(nums: number[]): number[] {
  let smallest = nums[0];
  let largest = nums[0];
  for (const x of nums) {
    if (x < smallest) smallest = x;
    if (x > largest) largest = x;
  }
  return [smallest, largest];
}`,
  57: `function secondLargest(nums: number[]): number | null {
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
  58: `function reverseInPlace(nums: number[]): void {
  let i = 0;
  let j = nums.length - 1;
  while (i < j) {
    [nums[i], nums[j]] = [nums[j], nums[i]];
    i++;
    j--;
  }
}`,
  59: `function isSorted(nums: number[]): boolean {
  for (let i = 1; i < nums.length; i++) if (nums[i - 1] > nums[i]) return false;
  return true;
}`,
  60: `function removeDuplicatesSorted(nums: number[]): number {
  if (nums.length === 0) return 0;
  let k = 1;
  for (let i = 1; i < nums.length; i++) {
    if (nums[i] !== nums[k - 1]) nums[k++] = nums[i];
  }
  return k;
}`,
  61: `function moveZeros(nums: number[]): void {
  let w = 0;
  for (const x of nums) if (x !== 0) nums[w++] = x;
  while (w < nums.length) nums[w++] = 0;
}`,
  62: `function rotateRight(nums: number[], k: number): void {
  const n = nums.length;
  if (n === 0) return;
  k %= n;
  const flip = (i: number, j: number): void => {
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
  63: `function missingNumber(nums: number[]): number {
  const n = nums.length;
  let total = (n * (n + 1)) / 2;
  for (const x of nums) total -= x;
  return total;
}`,
  64: `function singleNumber(nums: number[]): number {
  let x = 0;
  for (const v of nums) x ^= v;
  return x;
}`,
  65: `function findDuplicate(nums: number[]): number {
  const seen = new Set<number>();
  for (const x of nums) {
    if (seen.has(x)) return x;
    seen.add(x);
  }
  return -1; // never reached: the question promises a value that appears twice
}`,
  66: `function mergeSorted(a: number[], b: number[]): number[] {
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++]);
  while (i < a.length) out.push(a[i++]);
  while (j < b.length) out.push(b[j++]);
  return out;
}`,
  67: `function intersection(a: number[], b: number[]): number[] {
  const inA = new Set(a);
  const found = new Set<number>();
  for (const x of b) if (inA.has(x)) found.add(x);
  return [...found];
}`,
  68: `function union(a: number[], b: number[]): number[] {
  return [...new Set([...a, ...b])];
}`,
  69: `function plusOne(digits: number[]): number[] {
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
  70: `function majorityElement(nums: number[]): number {
  let candidate = nums[0];
  let count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;
  }
  return candidate;
}`,
  71: `function maxProfit(prices: number[]): number {
  let cheapest = Infinity;
  let best = 0;
  for (const p of prices) {
    cheapest = Math.min(cheapest, p);
    best = Math.max(best, p - cheapest);
  }
  return best;
}`,
  72: `function maxProfitMany(prices: number[]): number {
  let total = 0;
  for (let i = 1; i < prices.length; i++) if (prices[i] > prices[i - 1]) total += prices[i] - prices[i - 1];
  return total;
}`,
  73: `function maxSubarray(nums: number[]): number {
  let current = nums[0];
  let best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    current = Math.max(nums[i], current + nums[i]);
    best = Math.max(best, current);
  }
  return best;
}`,
  74: `function productExceptSelf(nums: number[]): number[] {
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
  75: `function majorityThird(nums: number[]): number[] {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  const out = [];
  for (const [x, c] of counts) if (c > Math.floor(nums.length / 3)) out.push(x);
  return out;
}`,
  76: `function pascal(n: number): number[][] {
  const rows = [];
  for (let r = 0; r < n; r++) {
    const row = [1];
    for (let j = 1; j < r; j++) row.push(rows[r - 1][j - 1] + rows[r - 1][j]);
    if (r > 0) row.push(1);
    rows.push(row);
  }
  return rows;
}`,
  77: `function transpose(matrix: number[][]): number[][] {
  return matrix[0].map((_, c) => matrix.map((row) => row[c]));
}`,
  78: `function rotateMatrix(matrix: number[][]): void {
  const n = matrix.length;
  for (let r = 0; r < n; r++) {
    for (let c = r + 1; c < n; c++) [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
  }
  for (const row of matrix) row.reverse();
}`,
  79: `function spiralOrder(matrix: number[][]): number[] {
  const out: number[] = [];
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
  80: `function setZeroes(matrix: number[][]): void {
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
  81: `function leaders(nums: number[]): number[] {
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
  82: `function pivotIndex(nums: number[]): number {
  const total = nums.reduce((a, b) => a + b, 0);
  let left = 0;
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i;
    left += nums[i];
  }
  return -1;
}`,
  83: `function nextPermutation(nums: number[]): void {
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
  84: `function longestConsecutive(nums: number[]): number {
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
  85: `function trap(height: number[]): number {
  const n = height.length;
  const left = new Array(n).fill(0);
  const right = new Array(n).fill(0);
  for (let i = 0; i < n; i++) left[i] = Math.max(height[i], i > 0 ? left[i - 1] : 0);
  for (let i = n - 1; i >= 0; i--) right[i] = Math.max(height[i], i + 1 < n ? right[i + 1] : 0);
  let water = 0;
  for (let i = 0; i < n; i++) water += Math.min(left[i], right[i]) - height[i];
  return water;
}`,
  86: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (seen.has(target - nums[i])) return [seen.get(target - nums[i]), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
  87: `function containsDuplicate(nums: number[]): boolean {
  return new Set(nums).size !== nums.length;
}`,
  88: `function elementFrequency(nums: number[]): Map<number, number> {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  return counts;
}`,
  89: `function mostFrequent(nums: number[]): number {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  let best = null;
  for (const [x, c] of counts) {
    if (best === null || c > counts.get(best) || (c === counts.get(best) && x < best)) best = x;
  }
  return best;
}`,
  90: `function appearOnce(nums: number[]): number[] {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  return nums.filter((x) => counts.get(x) === 1);
}`,
  91: `function sameElements(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map();
  for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
  for (const x of b) {
    if (!counts.get(x)) return false;
    counts.set(x, counts.get(x) - 1);
  }
  return true;
}`,
  92: `function commonInThree(a: number[], b: number[], c: number[]): number[] {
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
  93: `function isIsomorphic(s: string, t: string): boolean {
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
  94: `function wordPattern(pattern: string, s: string): boolean {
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
  95: `function canConstruct(note: string, magazine: string): boolean {
  const counts = new Map();
  for (const ch of magazine) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (const ch of note) {
    if (!counts.get(ch)) return false;
    counts.set(ch, counts.get(ch) - 1);
  }
  return true;
}`,
  96: `function isHappy(n: number): boolean {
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
  97: `function nearbyDuplicate(nums: number[], k: number): boolean {
  const last = new Map();
  for (let i = 0; i < nums.length; i++) {
    if (last.has(nums[i]) && i - last.get(nums[i]) <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}`,
  98: `function topKFrequent(nums: number[], k: number): number[] {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  return [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a)).slice(0, k);
}`,
  99: `function frequencySort(s: string): string {
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  const chars = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a) || (a < b ? -1 : a > b ? 1 : 0));
  return chars.map((ch) => ch.repeat(counts.get(ch))).join("");
}`,
  100: `function subarraySumCount(nums: number[], k: number): number {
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
  101: `function longestZeroSum(nums: number[]): number {
  const first = new Map([[0, -1]]);
  let total = 0;
  let best = 0;
  nums.forEach((x, i) => {
    total += x;
    const at = first.get(total);
    if (at !== undefined) best = Math.max(best, i - at);
    else first.set(total, i);
  });
  return best;
}`,
  102: `function longestEqual01(nums: number[]): number {
  const first = new Map([[0, -1]]);
  let total = 0;
  let best = 0;
  nums.forEach((x, i) => {
    total += x === 1 ? 1 : -1;
    const at = first.get(total);
    if (at !== undefined) best = Math.max(best, i - at);
    else first.set(total, i);
  });
  return best;
}`,
  103: `function pairsWithDifference(nums: number[], k: number): number {
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  let pairs = 0;
  for (const [x, c] of counts) {
    if (k === 0 ? c >= 2 : counts.has(x + k)) pairs++;
  }
  return pairs;
}`,
  104: `function pairsDivisibleByK(nums: number[], k: number): number {
  const seen = new Map();
  let count = 0;
  for (const x of nums) {
    const r = ((x % k) + k) % k;
    count += seen.get((k - r) % k) ?? 0;
    seen.set(r, (seen.get(r) ?? 0) + 1);
  }
  return count;
}`,
  105: `function validSudoku(board: string[][]): boolean {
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
  106: `function fourSumCount(a: number[], b: number[], c: number[], d: number[]): number {
  const sums = new Map();
  for (const x of a) for (const y of b) sums.set(x + y, (sums.get(x + y) ?? 0) + 1);
  let count = 0;
  for (const z of c) for (const w of d) count += sums.get(-(z + w)) ?? 0;
  return count;
}`,
  107: `class MyHashMap {
  // 16 buckets of [key, value] pairs; a key goes in bucket key % 16.
  buckets: [number, number][][] = Array.from({ length: 16 }, () => []);

  put(key: number, value: number): void {
    const bucket = this.buckets[key % 16];
    for (const pair of bucket) {
      if (pair[0] === key) {
        pair[1] = value;
        return;
      }
    }
    bucket.push([key, value]);
  }

  get(key: number): number {
    for (const pair of this.buckets[key % 16]) if (pair[0] === key) return pair[1];
    return -1;
  }

  remove(key: number): void {
    const bucket = this.buckets[key % 16];
    const i = bucket.findIndex((pair) => pair[0] === key);
    if (i >= 0) bucket.splice(i, 1);
  }
}`,
  108: `class LRUCache {
  capacity: number;
  // A Map keeps its keys in the order they were put in: the first key is the least recently used.
  items = new Map<number, number>();

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  get(key: number): number {
    if (!this.items.has(key)) return -1;
    const value = this.items.get(key)!;
    this.items.delete(key);
    this.items.set(key, value);
    return value;
  }

  put(key: number, value: number): void {
    this.items.delete(key);
    this.items.set(key, value);
    if (this.items.size > this.capacity) this.items.delete(this.items.keys().next().value!);
  }
}`,
  109: `function groupShifted(words: string[]): string[][] {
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
  110: `function firstMissingPositive(nums: number[]): number {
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
  111: `function twoSumSorted(nums: number[], target: number): number[] {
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
  112: `function reverseVowels(s: string): string {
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
  113: `function removeElement(nums: number[], val: number): number {
  let k = 0;
  for (const x of nums) if (x !== val) nums[k++] = x;
  return k;
}`,
  114: `function sortedSquares(nums: number[]): number[] {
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
  115: `function mergeInto(a: number[], m: number, b: number[], n: number): void {
  let i = m - 1;
  let j = n - 1;
  let w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && a[i] > b[j]) a[w--] = a[i--];
    else a[w--] = b[j--];
  }
}`,
  116: `function negativesFirst(nums: number[]): void {
  let k = 0;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] < 0) {
      [nums[i], nums[k]] = [nums[k], nums[i]];
      k++;
    }
  }
}`,
  117: `function backspaceCompare(s: string, t: string): boolean {
  const real = (text: string): string => {
    const out: string[] = [];
    for (const ch of text) {
      if (ch === "#") out.pop();
      else out.push(ch);
    }
    return out.join("");
  };
  return real(s) === real(t);
}`,
  118: `function palindromeAfterOneDelete(s: string): boolean {
  const isPal = (i: number, j: number): boolean => {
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
  119: `function hasPairWithDifference(nums: number[], k: number): boolean {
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
  120: `function maxArea(height: number[]): number {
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
  121: `function threeSum(nums: number[]): number[][] {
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
  122: `function threeSumClosest(nums: number[], target: number): number {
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
  123: `function fourSum(nums: number[], target: number): number[][] {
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
  124: `function sortColors(nums: number[]): void {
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
  125: `function removeExtraDuplicates(nums: number[]): number {
  let k = 0;
  for (const x of nums) {
    if (k < 2 || x !== nums[k - 2]) nums[k++] = x;
  }
  return k;
}`,
  126: `function countPairsBelow(nums: number[], target: number): number {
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
  127: `function numBoats(people: number[], limit: number): number {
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
  128: `function shortestUnsorted(nums: number[]): number {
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
  129: `function smallestDifference(a: number[], b: number[]): number {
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
  130: `function triangleCount(nums: number[]): number {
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
  131: `function maxSumK(nums: number[], k: number): number {
  let window = 0;
  for (let i = 0; i < k; i++) window += nums[i];
  let best = window;
  for (let i = k; i < nums.length; i++) {
    window += nums[i] - nums[i - k];
    best = Math.max(best, window);
  }
  return best;
}`,
  132: `function windowAverages(nums: number[], k: number): number[] {
  const out = [];
  let total = 0;
  for (let i = 0; i < nums.length; i++) {
    total += nums[i];
    if (i >= k) total -= nums[i - k];
    if (i >= k - 1) out.push(total / k);
  }
  return out;
}`,
  133: `function firstNegatives(nums: number[], k: number): number[] {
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
  134: `function maxVowels(s: string, k: number): number {
  const isVowel = (ch: string): boolean => "aeiou".includes(ch);
  let count = 0;
  for (let i = 0; i < k; i++) if (isVowel(s[i])) count++;
  let best = count;
  for (let i = k; i < s.length; i++) {
    count += (isVowel(s[i]) ? 1 : 0) - (isVowel(s[i - k]) ? 1 : 0);
    best = Math.max(best, count);
  }
  return best;
}`,
  135: `function longestUniqueSubstring(s: string): number {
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
  136: `function longestKDistinct(s: string, k: number): number {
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
  137: `function characterReplacement(s: string, k: number): number {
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
  138: `function longestOnes(nums: number[], k: number): number {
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
  139: `function minSubarrayLen(target: number, nums: number[]): number {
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
  140: `function longestTwoValues(nums: number[]): number {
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
  141: `function windowMatches(text: string, word: string): number[] {
  const need = new Map<string, number>();
  for (const ch of word) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map<string, number>();
  const same = () => window.size === need.size && [...need].every(([ch, n]) => window.get(ch) === n);
  const starts: number[] = [];
  const m = word.length;
  for (let i = 0; i < text.length; i++) {
    window.set(text[i], (window.get(text[i]) ?? 0) + 1);
    if (i >= m) {
      const old = text[i - m];
      window.set(old, window.get(old)! - 1);
      if (window.get(old) === 0) window.delete(old);
    }
    if (i >= m - 1 && same()) starts.push(i - m + 1);
  }
  return starts;
}

function containsPermutation(p: string, s: string): boolean {
  return windowMatches(s, p).length > 0;
}`,
  142: `function windowMatches(text: string, word: string): number[] {
  const need = new Map<string, number>();
  for (const ch of word) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map<string, number>();
  const same = () => window.size === need.size && [...need].every(([ch, n]) => window.get(ch) === n);
  const starts: number[] = [];
  const m = word.length;
  for (let i = 0; i < text.length; i++) {
    window.set(text[i], (window.get(text[i]) ?? 0) + 1);
    if (i >= m) {
      const old = text[i - m];
      window.set(old, window.get(old)! - 1);
      if (window.get(old) === 0) window.delete(old);
    }
    if (i >= m - 1 && same()) starts.push(i - m + 1);
  }
  return starts;
}

function findAnagrams(text: string, pattern: string): number[] {
  return windowMatches(text, pattern);
}`,
  143: `function productsBelowK(nums: number[], k: number): number {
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
  144: `function longestAfterDelete(nums: number[]): number {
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
  145: `function maxCardPoints(cards: number[], k: number): number {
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
  146: `function minSwapsGroupOnes(data: number[]): number {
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
  147: `function windowMatches(text: string, word: string): number[] {
  const need = new Map<string, number>();
  for (const ch of word) need.set(ch, (need.get(ch) ?? 0) + 1);
  const window = new Map<string, number>();
  const same = () => window.size === need.size && [...need].every(([ch, n]) => window.get(ch) === n);
  const starts: number[] = [];
  const m = word.length;
  for (let i = 0; i < text.length; i++) {
    window.set(text[i], (window.get(text[i]) ?? 0) + 1);
    if (i >= m) {
      const old = text[i - m];
      window.set(old, window.get(old)! - 1);
      if (window.get(old) === 0) window.delete(old);
    }
    if (i >= m - 1 && same()) starts.push(i - m + 1);
  }
  return starts;
}

function countAnagramWindows(text: string, word: string): number {
  return windowMatches(text, word).length;
}`,
  148: `function exactlyKDistinct(nums: number[], k: number): number {
  const atMost = (limit: number): number => {
    if (limit < 0) return 0;
    const counts = new Map<number, number>();
    let left = 0;
    let total = 0;
    for (let right = 0; right < nums.length; right++) {
      counts.set(nums[right], (counts.get(nums[right]) ?? 0) + 1);
      while (counts.size > limit) {
        counts.set(nums[left], counts.get(nums[left])! - 1);
        if (counts.get(nums[left]) === 0) counts.delete(nums[left]);
        left++;
      }
      total += right - left + 1;
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}`,
  149: `function maxSlidingWindow(nums: number[], k: number): number[] {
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
  150: `function longestWithKRepeats(s: string, k: number): number {
  if (s.length < k) return 0;
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  for (let i = 0; i < s.length; i++) {
    if (counts.get(s[i]) < k) return Math.max(longestWithKRepeats(s.slice(0, i), k), longestWithKRepeats(s.slice(i + 1), k));
  }
  return s.length;
}`,
  151: `function isBalanced(s: string): boolean {
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const stack: string[] = [];
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs) {
      if (stack.length === 0 || stack[stack.length - 1] !== pairs[ch]) return false;
      stack.pop();
    }
  }
  return stack.length === 0;
}`,
  152: `class Stack {
  items: number[] = [];

  push(x: number): void {
    this.items.push(x);
  }

  pop(): number | null {
    return this.items.pop() ?? null;
  }

  peek(): number | null {
    return this.items.length ? this.items[this.items.length - 1] : null;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }
}`,
  153: `class MyQueue {
  inbox: number[] = [];
  outbox: number[] = [];

  push(x: number): void {
    this.inbox.push(x);
  }

  move(): void {
    if (this.outbox.length === 0) while (this.inbox.length) this.outbox.push(this.inbox.pop()!);
  }

  pop(): number {
    this.move();
    return this.outbox.pop()!;
  }

  peek(): number {
    this.move();
    return this.outbox[this.outbox.length - 1];
  }

  empty(): boolean {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }
}`,
  154: `class MyStack {
  q: number[] = [];

  push(x: number): void {
    this.q.push(x);
    for (let i = 0; i < this.q.length - 1; i++) this.q.push(this.q.shift()!);
  }

  pop(): number {
    return this.q.shift()!;
  }

  top(): number {
    return this.q[0];
  }

  empty(): boolean {
    return this.q.length === 0;
  }
}`,
  155: `function reverseWithStack(s: string): string {
  const stack = [...s];
  let out = "";
  while (stack.length) out += stack.pop();
  return out;
}`,
  156: `function removeAdjacentDuplicates(s: string): string {
  const stack: string[] = [];
  for (const ch of s) {
    if (stack.length && stack[stack.length - 1] === ch) stack.pop();
    else stack.push(ch);
  }
  return stack.join("");
}`,
  157: `function binaryNumbers(n: number): string[] {
  const out: string[] = [];
  const q = ["1"];
  for (let i = 0; i < n; i++) {
    const item = q.shift()!;
    out.push(item);
    q.push(item + "0", item + "1");
  }
  return out;
}`,
  158: `class MinStack {
  // Each item with the smallest value at or below it: [value, smallest].
  items: [number, number][] = [];

  push(x: number): void {
    const n = this.items.length;
    this.items.push([x, n ? Math.min(x, this.items[n - 1][1]) : x]);
  }

  pop(): void {
    this.items.pop();
  }

  top(): number {
    return this.items[this.items.length - 1][0];
  }

  getMin(): number {
    return this.items[this.items.length - 1][1];
  }
}`,
  159: `function evalPostfix(expr: string): number {
  const stack: number[] = [];
  for (const tok of expr.split(" ")) {
    if (["+", "-", "*", "/"].includes(tok)) {
      const b = stack.pop()!;
      const a = stack.pop()!;
      if (tok === "+") stack.push(a + b);
      else if (tok === "-") stack.push(a - b);
      else if (tok === "*") stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else stack.push(Number(tok));
  }
  return stack[stack.length - 1];
}`,
  160: `function infixToPostfix(expr: string): string {
  const prec: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  let out = "";
  const stack: string[] = [];
  for (const ch of expr) {
    if (/[a-z]/i.test(ch)) out += ch;
    else if (ch === "(") stack.push(ch);
    else if (ch === ")") {
      while (stack[stack.length - 1] !== "(") out += stack.pop();
      stack.pop();
    } else {
      while (stack.length) {
        const top = stack[stack.length - 1];
        if (top === "(" || !(prec[top] > prec[ch] || (prec[top] === prec[ch] && ch !== "^"))) break;
        out += stack.pop();
      }
      stack.push(ch);
    }
  }
  while (stack.length) out += stack.pop();
  return out;
}`,
  161: `function nextGreater(nums: number[]): number[] {
  const out: number[] = new Array(nums.length).fill(-1);
  const waiting: number[] = [];
  nums.forEach((x, i) => {
    while (waiting.length && nums[waiting[waiting.length - 1]] < x) out[waiting.pop()!] = x;
    waiting.push(i);
  });
  return out;
}`,
  162: `function dailyTemperatures(temps: number[]): number[] {
  const out: number[] = new Array(temps.length).fill(0);
  const waiting: number[] = [];
  temps.forEach((t, i) => {
    while (waiting.length && temps[waiting[waiting.length - 1]] < t) {
      const j = waiting.pop()!;
      out[j] = i - j;
    }
    waiting.push(i);
  });
  return out;
}`,
  163: `function simplifyPath(path: string): string {
  const stack = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return "/" + stack.join("/");
}`,
  164: `function decodeString(s: string): string {
  const stack: [string, number][] = [];
  let text = "";
  let number = 0;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") number = number * 10 + Number(ch);
    else if (ch === "[") {
      stack.push([text, number]);
      text = "";
      number = 0;
    } else if (ch === "]") {
      const [oldText, k] = stack.pop()!;
      text = oldText + text.repeat(k);
    } else text += ch;
  }
  return text;
}`,
  165: `class MyCircularQueue {
  data: number[];
  k: number;
  head: number;
  count: number;

  constructor(k: number) {
    this.data = new Array(k).fill(0);
    this.k = k;
    this.head = 0;
    this.count = 0;
  }

  enqueue(value: number): boolean {
    if (this.count === this.k) return false;
    this.data[(this.head + this.count) % this.k] = value;
    this.count++;
    return true;
  }

  dequeue(): boolean {
    if (this.count === 0) return false;
    this.head = (this.head + 1) % this.k;
    this.count--;
    return true;
  }

  front(): number {
    return this.count === 0 ? -1 : this.data[this.head];
  }

  rear(): number {
    return this.count === 0 ? -1 : this.data[(this.head + this.count - 1) % this.k];
  }

  isEmpty(): boolean {
    return this.count === 0;
  }

  isFull(): boolean {
    return this.count === this.k;
  }
}`,
  166: `function stockSpan(prices: number[]): number[] {
  const stack: [number, number][] = [];
  const out: number[] = [];
  for (const p of prices) {
    let span = 1;
    while (stack.length && stack[stack.length - 1][0] <= p) span += stack.pop()![1];
    stack.push([p, span]);
    out.push(span);
  }
  return out;
}`,
  167: `function asteroidCollision(asteroids: number[]): number[] {
  const stack = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && stack.length && stack[stack.length - 1] > 0) {
      const top = stack[stack.length - 1];
      if (top < -a) stack.pop();
      else if (top === -a) {
        stack.pop();
        alive = false;
      } else alive = false;
    }
    if (alive) stack.push(a);
  }
  return stack;
}`,
  168: `function largestRectangle(heights: number[]): number {
  const stack: number[] = [];
  let best = 0;
  const bars = [...heights, 0];
  bars.forEach((h, i) => {
    while (stack.length && bars[stack[stack.length - 1]] > h) {
      const height = bars[stack.pop()!];
      const left = stack.length ? stack[stack.length - 1] + 1 : 0;
      best = Math.max(best, height * (i - left));
    }
    stack.push(i);
  });
  return best;
}`,
  169: `function calculate(s: string): number {
  let result = 0;
  let sign = 1;
  let number = 0;
  const stack: [number, number][] = [];
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") number = number * 10 + Number(ch);
    else if (ch === "+" || ch === "-") {
      result += sign * number;
      number = 0;
      sign = ch === "+" ? 1 : -1;
    } else if (ch === "(") {
      stack.push([result, sign]);
      result = 0;
      sign = 1;
    } else if (ch === ")") {
      result += sign * number;
      number = 0;
      const [oldResult, oldSign] = stack.pop()!;
      result = oldResult + oldSign * result;
    }
  }
  return result + sign * number;
}`,
  170: `function longestValidParentheses(s: string): number {
  const stack = [-1];
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") stack.push(i);
    else {
      stack.pop();
      if (stack.length === 0) stack.push(i);
      else best = Math.max(best, i - stack[stack.length - 1]);
    }
  }
  return best;
}`,
  171: `function binarySearch(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
  172: `function searchInsert(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}`,
  173: `function countOccurrences(nums: number[], target: number): number {
  const firstAtLeast = (x: number): number => {
    let low = 0;
    let high = nums.length;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] < x) low = mid + 1;
      else high = mid;
    }
    return low;
  };
  return firstAtLeast(target + 1) - firstAtLeast(target);
}`,
  174: `function floorSqrt(n: number): number {
  let low = 0;
  let high = n;
  let answer = 0;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid <= n) {
      answer = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  return answer;
}`,
  175: `function isPerfectSquare(n: number): boolean {
  let low = 1;
  let high = n;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid === n) return true;
    if (mid * mid < n) low = mid + 1;
    else high = mid - 1;
  }
  return false;
}`,
  176: `function guessNumber(n: number, guess: (x: number) => number): number {
  let low = 1;
  let high = n;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const r = guess(mid);
    if (r === 0) return mid;
    if (r < 0) high = mid - 1;
    else low = mid + 1;
  }
  return -1; // never reached: the hidden number is always from 1 to n
}`,
  177: `function firstBadVersion(n: number, isBad: (v: number) => boolean): number {
  let low = 1;
  let high = n;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (isBad(mid)) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
  178: `function nextLetter(letters: string[], target: string): string {
  let low = 0;
  let high = letters.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (letters[mid] <= target) low = mid + 1;
    else high = mid;
  }
  return letters[low % letters.length];
}`,
  179: `function searchRange(nums: number[], target: number): number[] {
  const edge = (leftmost: boolean): number => {
    let low = 0;
    let high = nums.length - 1;
    let found = -1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] === target) {
        found = mid;
        if (leftmost) high = mid - 1;
        else low = mid + 1;
      } else if (nums[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    return found;
  };
  return [edge(true), edge(false)];
}`,
  180: `function findPeak(nums: number[]): number {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] < nums[mid + 1]) low = mid + 1;
    else high = mid;
  }
  return low;
}`,
  181: `function searchRotated(nums: number[], target: number): number {
  let low = 0;
  let high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[low] <= nums[mid]) {
      if (nums[low] <= target && target < nums[mid]) high = mid - 1;
      else low = mid + 1;
    } else if (nums[mid] < target && target <= nums[high]) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
  182: `function findMinRotated(nums: number[]): number {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] > nums[high]) low = mid + 1;
    else high = mid;
  }
  return nums[low];
}`,
  183: `function searchMatrix(matrix: number[][], target: number): boolean {
  if (matrix.length === 0 || matrix[0].length === 0) return false;
  let r = 0;
  let c = matrix[0].length - 1;
  while (r < matrix.length && c >= 0) {
    const v = matrix[r][c];
    if (v === target) return true;
    if (v > target) c--;
    else r++;
  }
  return false;
}`,
  184: `function singleInSorted(nums: number[]): number {
  let low = 0;
  let high = nums.length - 1;
  while (low < high) {
    let mid = Math.floor((low + high) / 2);
    if (mid % 2 === 1) mid--;
    if (nums[mid] === nums[mid + 1]) low = mid + 2;
    else high = mid;
  }
  return nums[low];
}`,
  185: `function minEatingSpeed(piles: number[], h: number): number {
  let low = 1;
  let high = Math.max(...piles);
  while (low < high) {
    const k = Math.floor((low + high) / 2);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / k);
    if (hours <= h) high = k;
    else low = k + 1;
  }
  return low;
}`,
  186: `function shipWithinDays(weights: number[], days: number): number {
  const daysNeeded = (cap: number): number => {
    let count = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > cap) {
        count++;
        load = 0;
      }
      load += w;
    }
    return count;
  };
  let low = Math.max(...weights);
  let high = weights.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (daysNeeded(mid) <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
  187: `function kthSmallestMatrix(matrix: number[][], k: number): number {
  const n = matrix.length;
  const countAtMost = (x: number): number => {
    let r = n - 1;
    let c = 0;
    let count = 0;
    while (r >= 0 && c < n) {
      if (matrix[r][c] <= x) {
        count += r + 1;
        c++;
      } else r--;
    }
    return count;
  };
  let low = matrix[0][0];
  let high = matrix[n - 1][n - 1];
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (countAtMost(mid) >= k) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
  188: `function searchUnknown(reader: Reader, target: number): number {
  let high = 1;
  while (reader.get(high) < target) high *= 2;
  let low = Math.floor(high / 2);
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const v = reader.get(mid);
    if (v === target) return mid;
    if (v < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`,
  189: `function splitArray(nums: number[], k: number): number {
  const runsNeeded = (limit: number): number => {
    let runs = 1;
    let total = 0;
    for (const x of nums) {
      if (total + x > limit) {
        runs++;
        total = 0;
      }
      total += x;
    }
    return runs;
  };
  let low = Math.max(...nums);
  let high = nums.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (runsNeeded(mid) <= k) high = mid;
    else low = mid + 1;
  }
  return low;
}`,
  190: `function medianSorted(a: number[], b: number[]): number {
  if (a.length > b.length) [a, b] = [b, a];
  const m = a.length;
  const n = b.length;
  const half = Math.floor((m + n + 1) / 2);
  let low = 0;
  let high = m;
  while (low <= high) {
    const i = Math.floor((low + high) / 2);
    const j = half - i;
    const aLeft = i > 0 ? a[i - 1] : -Infinity;
    const aRight = i < m ? a[i] : Infinity;
    const bLeft = j > 0 ? b[j - 1] : -Infinity;
    const bRight = j < n ? b[j] : Infinity;
    if (aLeft <= bRight && bLeft <= aRight) {
      if ((m + n) % 2 === 1) return Math.max(aLeft, bLeft);
      return (Math.max(aLeft, bLeft) + Math.min(aRight, bRight)) / 2;
    }
    if (aLeft > bRight) high = i - 1;
    else low = i + 1;
  }
  return 0; // never reached: some cut always balances the two halves
}`,
  191: `function printNumbers(n: number): void {
  if (n === 0) return;
  printNumbers(n - 1);
  console.log(n);
}`,
  192: `function arraySum(nums: number[]): number {
  if (nums.length === 0) return 0;
  return nums[0] + arraySum(nums.slice(1));
}`,
  193: `function reverseString(s: string): string {
  if (s === "") return "";
  return reverseString(s.slice(1)) + s[0];
}`,
  194: `function isPalindromeRec(s: string): boolean {
  if (s.length <= 1) return true;
  if (s[0] !== s[s.length - 1]) return false;
  return isPalindromeRec(s.slice(1, -1));
}`,
  195: `function power(x: number, n: number): number {
  if (n === 0) return 1;
  const half = power(x, Math.floor(n / 2));
  return n % 2 === 0 ? half * half : half * half * x;
}`,
  196: `function countPaths(m: number, n: number): number {
  const memo = new Map<string, number>();
  const paths = (r: number, c: number): number => {
    if (r === 0 || c === 0) return 1;
    const key = r + "," + c;
    if (!memo.has(key)) memo.set(key, paths(r - 1, c) + paths(r, c - 1));
    return memo.get(key)!;
  };
  return paths(m - 1, n - 1);
}`,
  197: `function floodFill(image: number[][], sr: number, sc: number, color: number): number[][] {
  const old = image[sr][sc];
  if (old === color) return image;
  const paint = (r: number, c: number): void => {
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
  198: `function hanoi(n: number, source: string, target: string, spare: string): void {
  if (n === 0) return;
  hanoi(n - 1, source, spare, target);
  console.log("Move disk", n, "from", source, "to", target);
  hanoi(n - 1, spare, target, source);
}`,
  199: `function subsets(nums: number[]): number[][] {
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (i: number): void => {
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
  200: `function subsetsWithDup(nums: number[]): number[][] {
  nums = nums.slice().sort((a, b) => a - b);
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number): void => {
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
  201: `function permutations(nums: number[]): number[][] {
  const out: number[][] = [];
  const used: boolean[] = new Array(nums.length).fill(false);
  const chosen: number[] = [];
  const backtrack = (): void => {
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
  202: `function uniquePermutations(nums: number[]): number[][] {
  const counts = new Map<number, number>();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (): void => {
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
  203: `function combine(n: number, k: number): number[][] {
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number): void => {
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
  204: `function combinationSum(candidates: number[], target: number): number[][] {
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number, remaining: number): void => {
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
  205: `function combinationSumOnce(candidates: number[], target: number): number[][] {
  const nums = candidates.slice().sort((a, b) => a - b);
  const out: number[][] = [];
  const chosen: number[] = [];
  const backtrack = (start: number, remaining: number): void => {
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
  206: `function letterCombinations(digits: string): string[] {
  const keys: Record<string, string> = { 2: "abc", 3: "def", 4: "ghi", 5: "jkl", 6: "mno", 7: "pqrs", 8: "tuv", 9: "wxyz" };
  if (digits === "") return [];
  const out: string[] = [];
  const backtrack = (i: number, text: string): void => {
    if (i === digits.length) {
      out.push(text);
      return;
    }
    for (const ch of keys[digits[i]]) backtrack(i + 1, text + ch);
  };
  backtrack(0, "");
  return out;
}`,
  207: `function generateParentheses(n: number): string[] {
  const out: string[] = [];
  const backtrack = (text: string, opened: number, closed: number): void => {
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
  208: `function palindromePartitions(s: string): string[][] {
  const out: string[][] = [];
  const parts: string[] = [];
  const isPal = (t: string): boolean => {
    for (let i = 0, j = t.length - 1; i < j; i++, j--) if (t[i] !== t[j]) return false;
    return true;
  };
  const backtrack = (start: number): void => {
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
  209: `function wordExists(board: string[][], word: string): boolean {
  const rows = board.length;
  const cols = board[0].length;
  const found = (r: number, c: number, i: number): boolean => {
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
  210: `function ratPaths(maze: number[][]): string[] {
  const n = maze.length;
  const out: string[] = [];
  if (maze[0][0] === 0) return out;
  const seen = new Set(["0,0"]);
  const walk = (r: number, c: number, path: string): void => {
    if (r === n - 1 && c === n - 1) {
      out.push(path);
      return;
    }
    const moves: [string, number, number][] = [["D", 1, 0], ["L", 0, -1], ["R", 0, 1], ["U", -1, 0]];
    for (const [letter, dr, dc] of moves) {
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
  211: `function restoreIp(s: string): string[] {
  const out: string[] = [];
  const parts: string[] = [];
  const backtrack = (start: number): void => {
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
  212: `function grayCode(n: number): number[] {
  if (n === 0) return [0];
  const smaller = grayCode(n - 1);
  const top = 1 << (n - 1);
  return [...smaller, ...smaller.slice().reverse().map((x) => top + x)];
}`,
  213: `function solveNQueens(n: number): string[][] {
  const out: string[][] = [];
  const cols = new Set<number>();
  const downs = new Set<number>();
  const ups = new Set<number>();
  const placed: number[] = [];
  const backtrack = (r: number): void => {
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
  214: `function solveSudoku(board: string[][]): void {
  const allowed = (r: number, c: number, d: string): boolean => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === d || board[i][c] === d) return false;
      if (board[3 * Math.floor(r / 3) + Math.floor(i / 3)][3 * Math.floor(c / 3) + (i % 3)] === d) return false;
    }
    return true;
  };
  const solve = (): boolean => {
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
  215: `function wordBreakAll(s: string, words: string[]): string[] {
  const dict = new Set(words);
  const memo = new Map<number, string[]>();
  const sentences = (start: number): string[] => {
    if (start === s.length) return [""];
    const known = memo.get(start);
    if (known) return known;
    const out: string[] = [];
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
  216: `class LinkedList {
  head: ListNode | null = null;

  addFirst(x: number): void {
    this.head = new ListNode(x, this.head);
  }

  addLast(x: number): void {
    if (this.head === null) {
      this.head = new ListNode(x);
      return;
    }
    let n = this.head;
    while (n.next !== null) n = n.next;
    n.next = new ListNode(x);
  }

  delete(x: number): boolean {
    if (this.head === null) return false;
    if (this.head.val === x) {
      this.head = this.head.next;
      return true;
    }
    for (let n = this.head; n.next !== null; n = n.next) {
      if (n.next.val === x) {
        n.next = n.next.next;
        return true;
      }
    }
    return false;
  }

  size(): number {
    let count = 0;
    for (let n = this.head; n !== null; n = n.next) count++;
    return count;
  }

  toText(): string {
    const parts: number[] = [];
    for (let n = this.head; n !== null; n = n.next) parts.push(n.val);
    return parts.join(" -> ");
  }
}`,
  217: `function reverseIterative(head: ListNode | null): ListNode | null {
  let prev = null;
  while (head !== null) {
    const next = head.next;
    head.next = prev;
    prev = head;
    head = next;
  }
  return prev;
}

function reverseRecursive(head: ListNode | null): ListNode | null {
  if (head === null || head.next === null) return head;
  const newHead = reverseRecursive(head.next);
  head.next.next = head;
  head.next = null;
  return newHead;
}`,
  218: `function middleNode(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next; // slow is behind fast, so it is never null here
    fast = fast.next.next;
  }
  return slow;
}`,
  219: `function hasCycle(head: ListNode | null): boolean {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next; // slow is behind fast, so it is never null here
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
  220: `function mergeTwo(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.val <= b.val) {
      tail.next = a;
      tail = a;
      a = a.next;
    } else {
      tail.next = b;
      tail = b;
      b = b.next;
    }
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}`,
  221: `function deleteDuplicates(head: ListNode | null): ListNode | null {
  let n = head;
  while (n !== null && n.next !== null) {
    if (n.next.val === n.val) n.next = n.next.next;
    else n = n.next;
  }
  return head;
}`,
  222: `function isPalindromeList(head: ListNode | null): boolean {
  const values = [];
  for (let n = head; n !== null; n = n.next) values.push(n.val);
  for (let i = 0, j = values.length - 1; i < j; i++, j--) if (values[i] !== values[j]) return false;
  return true;
}`,
  223: `function getIntersection(a: ListNode | null, b: ListNode | null): ListNode | null {
  let p = a;
  let q = b;
  while (p !== q) {
    p = p !== null ? p.next : b;
    q = q !== null ? q.next : a;
  }
  return p;
}`,
  224: `function detectCycleStart(head: ListNode | null): ListNode | null {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow!.next; // slow is behind fast, so it is never null here
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) {
        p = p!.next;
        slow = slow!.next;
      }
      return p;
    }
  }
  return null;
}`,
  225: `function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let front: ListNode | null = dummy;
  let back = dummy;
  for (let i = 0; i <= n; i++) front = front!.next; // the list has at least n nodes
  while (front !== null) {
    front = front.next;
    back = back.next!;
  }
  back.next = back.next!.next;
  return dummy.next;
}`,
  226: `function addTwoNumbers(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  let carry = 0;
  while (a !== null || b !== null || carry) {
    let total = carry;
    if (a !== null) {
      total += a.val;
      a = a.next;
    }
    if (b !== null) {
      total += b.val;
      b = b.next;
    }
    tail.next = new ListNode(total % 10);
    tail = tail.next;
    carry = Math.floor(total / 10);
  }
  return dummy.next;
}`,
  227: `function reorderList(head: ListNode | null): void {
  if (head === null) return;
  let slow = head;
  let fast = head;
  while (fast.next !== null && fast.next.next !== null) {
    slow = slow.next!; // fast is ahead of slow, so slow.next is there
    fast = fast.next.next;
  }
  let second = slow.next;
  slow.next = null;
  let prev: ListNode | null = null;
  while (second !== null) {
    const next = second.next;
    second.next = prev;
    prev = second;
    second = next;
  }
  let first = head;
  second = prev;
  while (second !== null) {
    const a = first.next;
    const b = second.next;
    first.next = second;
    second.next = a;
    first = a!; // the first half is never shorter than the second
    second = b;
  }
}`,
  228: `function rotateRight(head: ListNode | null, k: number): ListNode | null {
  if (head === null) return null;
  let n = 1;
  let tail = head;
  while (tail.next !== null) {
    tail = tail.next;
    n++;
  }
  k %= n;
  if (k === 0) return head;
  tail.next = head;
  let newTail = head;
  for (let i = 0; i < n - k - 1; i++) newTail = newTail.next!;
  const newHead = newTail.next;
  newTail.next = null;
  return newHead;
}`,
  229: `function swapPairs(head: ListNode | null): ListNode | null {
  const dummy = new ListNode(0, head);
  let prev = dummy;
  while (prev.next !== null && prev.next.next !== null) {
    const a = prev.next;
    const b = a.next!;
    prev.next = b;
    a.next = b.next;
    b.next = a;
    prev = a;
  }
  return dummy.next;
}`,
  230: `function oddEvenList(head: ListNode | null): ListNode | null {
  if (head === null) return null;
  let odd = head;
  let even = head.next;
  const evenHead = even;
  while (even !== null && even.next !== null) {
    odd.next = even.next;
    odd = odd.next;
    even.next = odd.next;
    even = even.next;
  }
  odd.next = evenHead;
  return head;
}`,
  231: `function partitionList(head: ListNode | null, x: number): ListNode | null {
  const less = new ListNode();
  const rest = new ListNode();
  let lessTail = less;
  let restTail = rest;
  for (let n = head; n !== null; n = n.next) {
    if (n.val < x) lessTail = lessTail.next = n;
    else restTail = restTail.next = n;
  }
  restTail.next = null;
  lessTail.next = rest.next;
  return less.next;
}`,
  232: `function copyRandomList(head: Node | null): Node | null {
  // Each original node -> its copy (nothing -> nothing).
  const copies = new Map<Node | null, Node | null>([[null, null]]);
  for (let n = head; n !== null; n = n.next) copies.set(n, new Node(n.val));
  for (let n = head; n !== null; n = n.next) {
    const copy = copies.get(n)!;
    copy.next = copies.get(n.next) ?? null;
    copy.random = copies.get(n.random) ?? null;
  }
  return copies.get(head) ?? null;
}`,
  233: `function sortList(head: ListNode | null): ListNode | null {
  if (head === null || head.next === null) return head;
  let slow = head;
  let fast: ListNode | null = head.next;
  while (fast !== null && fast.next !== null) {
    slow = slow.next!; // slow is behind fast, so it is never null here
    fast = fast.next.next;
  }
  const second = slow.next;
  slow.next = null;
  let a = sortList(head);
  let b = sortList(second);
  const dummy = new ListNode();
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.val <= b.val) {
      tail.next = a;
      tail = a;
      a = a.next;
    } else {
      tail.next = b;
      tail = b;
      b = b.next;
    }
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}`,
  234: `function reverseKGroup(head: ListNode | null, k: number): ListNode | null {
  const dummy = new ListNode(0, head);
  let before = dummy;
  while (true) {
    let check: ListNode | null = before;
    for (let i = 0; i < k; i++) {
      check = check.next;
      if (check === null) return dummy.next;
    }
    const first = before.next!;
    const after = check.next;
    let prev: ListNode | null = after;
    let cur: ListNode | null = first;
    while (cur !== null && cur !== after) {
      const next: ListNode | null = cur.next;
      cur.next = prev;
      prev = cur;
      cur = next;
    }
    before.next = check;
    before = first;
  }
}`,
  235: `function mergeTwo(a: ListNode | null, b: ListNode | null): ListNode | null {
  const dummy = new ListNode();
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.val <= b.val) {
      tail.next = a;
      tail = a;
      a = a.next;
    } else {
      tail.next = b;
      tail = b;
      b = b.next;
    }
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}

function mergeKLists(lists: (ListNode | null)[]): ListNode | null {
  if (lists.length === 0) return null;
  while (lists.length > 1) {
    const next = [];
    for (let i = 0; i < lists.length; i += 2) next.push(i + 1 < lists.length ? mergeTwo(lists[i], lists[i + 1]) : lists[i]);
    lists = next;
  }
  return lists[0];
}`,
  236: `function inorder(root: TreeNode | null): number[] {
  return root ? [...inorder(root.left), root.val, ...inorder(root.right)] : [];
}

function preorder(root: TreeNode | null): number[] {
  return root ? [root.val, ...preorder(root.left), ...preorder(root.right)] : [];
}

function postorder(root: TreeNode | null): number[] {
  return root ? [...postorder(root.left), ...postorder(root.right), root.val] : [];
}`,
  237: `function maxDepth(root: TreeNode | null): number {
  return root ? 1 + Math.max(maxDepth(root.left), maxDepth(root.right)) : 0;
}`,
  238: `function minDepth(root: TreeNode | null): number {
  if (!root) return 0;
  if (!root.left) return 1 + minDepth(root.right);
  if (!root.right) return 1 + minDepth(root.left);
  return 1 + Math.min(minDepth(root.left), minDepth(root.right));
}`,
  239: `function sameTree(p: TreeNode | null, q: TreeNode | null): boolean {
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return sameTree(p.left, q.left) && sameTree(p.right, q.right);
}`,
  240: `function invertTree(root: TreeNode | null): TreeNode | null {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}`,
  241: `function isSymmetric(root: TreeNode | null): boolean {
  const mirror = (a: TreeNode | null, b: TreeNode | null): boolean => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return !root || mirror(root.left, root.right);
}`,
  242: `function countNodesLeaves(root: TreeNode | null): number[] {
  if (!root) return [0, 0];
  if (!root.left && !root.right) return [1, 1];
  const a = countNodesLeaves(root.left);
  const b = countNodesLeaves(root.right);
  return [a[0] + b[0] + 1, a[1] + b[1]];
}`,
  243: `function hasPathSum(root: TreeNode | null, target: number): boolean {
  if (!root) return false;
  if (!root.left && !root.right) return target === root.val;
  return hasPathSum(root.left, target - root.val) || hasPathSum(root.right, target - root.val);
}`,
  244: `function binaryTreePaths(root: TreeNode | null): string[] {
  const out: string[] = [];
  const walk = (node: TreeNode | null, path: string): void => {
    if (!node) return;
    path = path ? path + "->" + node.val : String(node.val);
    if (!node.left && !node.right) out.push(path);
    walk(node.left, path);
    walk(node.right, path);
  };
  walk(root, "");
  return out;
}`,
  245: `function diameter(root: TreeNode | null): number {
  let best = 0;
  const height = (node: TreeNode | null): number => {
    if (!node) return 0;
    const a = height(node.left);
    const b = height(node.right);
    best = Math.max(best, a + b);
    return 1 + Math.max(a, b);
  };
  height(root);
  return best;
}`,
  246: `function isBalanced(root: TreeNode | null): boolean {
  const height = (node: TreeNode | null): number => {
    if (!node) return 0;
    const a = height(node.left);
    const b = height(node.right);
    if (a < 0 || b < 0 || Math.abs(a - b) > 1) return -1;
    return 1 + Math.max(a, b);
  };
  return height(root) >= 0;
}`,
  247: `function sortedToBst(nums: number[]): TreeNode | null {
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    return new TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, nums.length - 1);
}`,
  248: `function inorderIterative(root: TreeNode | null): number[] {
  const out: number[] = [];
  const stack: TreeNode[] = [];
  let node = root;
  while (stack.length || node) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    const top = stack.pop()!; // the loop goes on only while there is a node to take
    out.push(top.val);
    node = top.right;
  }
  return out;
}

function preorderIterative(root: TreeNode | null): number[] {
  const out: number[] = [];
  const stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop()!;
    out.push(node.val);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return out;
}

function postorderIterative(root: TreeNode | null): number[] {
  const out: number[] = [];
  const stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop()!;
    out.push(node.val);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  return out.reverse();
}`,
  249: `function levels(root: TreeNode | null): TreeNode[][] {
  const out: TreeNode[][] = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level);
    level = level.flatMap((n) => [n.left, n.right]).filter((c): c is TreeNode => c !== null);
  }
  return out;
}

function levelOrder(root: TreeNode | null): number[][] {
  return levels(root).map((level) => level.map((n) => n.val));
}`,
  250: `function levels(root: TreeNode | null): TreeNode[][] {
  const out: TreeNode[][] = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level);
    level = level.flatMap((n) => [n.left, n.right]).filter((c): c is TreeNode => c !== null);
  }
  return out;
}

function zigzagOrder(root: TreeNode | null): number[][] {
  return levels(root).map((level, i) => {
    const values = level.map((n) => n.val);
    return i % 2 === 1 ? values.reverse() : values;
  });
}`,
  251: `function levels(root: TreeNode | null): TreeNode[][] {
  const out: TreeNode[][] = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level);
    level = level.flatMap((n) => [n.left, n.right]).filter((c): c is TreeNode => c !== null);
  }
  return out;
}

function rightSideView(root: TreeNode | null): number[] {
  return levels(root).map((level) => level[level.length - 1].val);
}`,
  252: `function lowestCommonAncestor(root: TreeNode | null, p: number, q: number): TreeNode | null {
  if (!root || root.val === p || root.val === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left ? left : right;
}`,
  253: `function lcaBst(root: TreeNode | null, p: number, q: number): TreeNode | null {
  let node = root;
  while (node) {
    if (p < node.val && q < node.val) node = node.left;
    else if (p > node.val && q > node.val) node = node.right;
    else return node;
  }
  return null;
}`,
  254: `function isValidBst(root: TreeNode | null): boolean {
  const ok = (node: TreeNode | null, low: number, high: number): boolean => {
    if (!node) return true;
    if (!(low < node.val && node.val < high)) return false;
    return ok(node.left, low, node.val) && ok(node.right, node.val, high);
  };
  return ok(root, -Infinity, Infinity);
}`,
  255: `function insertBst(root: TreeNode | null, val: number): TreeNode | null {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertBst(root.left, val);
  else root.right = insertBst(root.right, val);
  return root;
}

function deleteBst(root: TreeNode | null, key: number): TreeNode | null {
  if (!root) return null;
  if (key < root.val) root.left = deleteBst(root.left, key);
  else if (key > root.val) root.right = deleteBst(root.right, key);
  else {
    if (!root.left) return root.right;
    if (!root.right) return root.left;
    let smallest = root.right;
    while (smallest.left) smallest = smallest.left;
    root.val = smallest.val;
    root.right = deleteBst(root.right, smallest.val);
  }
  return root;
}`,
  256: `function kthSmallest(root: TreeNode | null, k: number): number {
  const stack: TreeNode[] = [];
  let node = root;
  while (true) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    const top = stack.pop()!; // k is never more than the number of nodes
    if (--k === 0) return top.val;
    node = top.right;
  }
}`,
  257: `function treeFromOrders(preorder: number[], inorder: number[]): TreeNode | null {
  const where = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;
  const build = (lo: number, hi: number): TreeNode | null => {
    if (lo > hi) return null;
    const val = preorder[next++];
    const node = new TreeNode(val);
    const mid = where.get(val)!;
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}`,
  258: `function flatten(root: TreeNode | null): void {
  let node = root;
  while (node) {
    if (node.left) {
      let last = node.left;
      while (last.right) last = last.right;
      last.right = node.right;
      node.right = node.left;
      node.left = null;
    }
    node = node.right;
  }
}`,
  259: `function serialize(root: TreeNode | null): string {
  const parts: string[] = [];
  const walk = (node: TreeNode | null): void => {
    if (!node) {
      parts.push("#");
      return;
    }
    parts.push(String(node.val));
    walk(node.left);
    walk(node.right);
  };
  walk(root);
  return parts.join(",");
}

function deserialize(text: string): TreeNode | null {
  const values = text.split(",");
  let i = 0;
  const build = (): TreeNode | null => {
    const v = values[i++];
    if (v === "#") return null;
    const node = new TreeNode(Number(v));
    node.left = build();
    node.right = build();
    return node;
  };
  return build();
}`,
  260: `function maxPathSum(root: TreeNode | null): number {
  let best = -Infinity;
  const gain = (node: TreeNode | null): number => {
    if (!node) return 0;
    const a = Math.max(gain(node.left), 0);
    const b = Math.max(gain(node.right), 0);
    best = Math.max(best, node.val + a + b);
    return node.val + Math.max(a, b);
  };
  gain(root);
  return best;
}`,
  261: `function toAdjList(n: number, edges: number[][]): number[][] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    adj[a].push(b);
    adj[b].push(a);
  }
  return adj.map((list) => list.sort((x, y) => x - y));
}

function toAdjMatrix(n: number, edges: number[][]): number[][] {
  const m: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (const [a, b] of edges) {
    m[a][b] = 1;
    m[b][a] = 1;
  }
  return m;
}`,
  262: `function bfs(adj: number[][], start: number): number[] {
  const seen = new Set([start]);
  const order: number[] = [];
  const queue = [start];
  while (queue.length) {
    const node = queue.shift()!;
    order.push(node);
    for (const nb of adj[node]) {
      if (!seen.has(nb)) {
        seen.add(nb);
        queue.push(nb);
      }
    }
  }
  return order;
}`,
  263: `function dfs(adj: number[][], start: number): number[] {
  const seen = new Set<number>();
  const order: number[] = [];
  const visit = (node: number): void => {
    seen.add(node);
    order.push(node);
    for (const nb of adj[node]) if (!seen.has(nb)) visit(nb);
  };
  visit(start);
  return order;
}`,
  264: `function islandSizes(grid: number[][]): number[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set<number>();
  const sizes: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen.has(r * cols + c)) continue;
      let size = 0;
      const stack: [number, number][] = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [a, b] = stack.pop()!;
        size++;
        for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
          if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 1 && !seen.has(x * cols + y)) {
            seen.add(x * cols + y);
            stack.push([x, y]);
          }
        }
      }
      sizes.push(size);
    }
  }
  return sizes;
}

function numIslands(grid: number[][]): number {
  return islandSizes(grid).length;
}`,
  265: `function islandSizes(grid: number[][]): number[] {
  const rows = grid.length;
  const cols = grid[0].length;
  const seen = new Set<number>();
  const sizes: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== 1 || seen.has(r * cols + c)) continue;
      let size = 0;
      const stack: [number, number][] = [[r, c]];
      seen.add(r * cols + c);
      while (stack.length) {
        const [a, b] = stack.pop()!;
        size++;
        for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
          if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 1 && !seen.has(x * cols + y)) {
            seen.add(x * cols + y);
            stack.push([x, y]);
          }
        }
      }
      sizes.push(size);
    }
  }
  return sizes;
}

function maxAreaIsland(grid: number[][]): number {
  return Math.max(0, ...islandSizes(grid));
}`,
  266: `function cloneGraph(node: Node | null): Node | null {
  if (!node) return null;
  const copies = new Map<Node, Node>();
  const copy = (n: Node): Node => {
    const known = copies.get(n);
    if (known) return known;
    const c = new Node(n.val);
    copies.set(n, c);
    c.neighbors = n.neighbors.map(copy);
    return c;
  };
  return copy(node);
}`,
  267: `function makeFind(n: number): { parent: number[]; find: (x: number) => number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function hasCycleUndirected(n: number, edges: number[][]): boolean {
  const { parent, find } = makeFind(n);
  for (const [a, b] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return true;
    parent[ra] = rb;
  }
  return false;
}`,
  268: `function hasCycleDirected(n: number, edges: number[][]): boolean {
  const adj: number[][] = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) adj[a].push(b);
  const state: number[] = new Array(n).fill(0); // 0 not visited, 1 on the path, 2 finished
  const visit = (u: number): boolean => {
    state[u] = 1;
    for (const v of adj[u]) {
      if (state[v] === 1) return true;
      if (state[v] === 0 && visit(v)) return true;
    }
    state[u] = 2;
    return false;
  };
  for (let u = 0; u < n; u++) if (state[u] === 0 && visit(u)) return true;
  return false;
}`,
  269: `function courseOrder(numCourses: number, prerequisites: number[][]): number[] {
  const waits: number[] = new Array(numCourses).fill(0);
  const neededBy: number[][] = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) {
    waits[a]++;
    neededBy[b].push(a);
  }
  const queue: number[] = [];
  for (let c = 0; c < numCourses; c++) if (waits[c] === 0) queue.push(c);
  const order: number[] = [];
  while (queue.length) {
    const c = queue.shift()!;
    order.push(c);
    for (const d of neededBy[c]) if (--waits[d] === 0) queue.push(d);
  }
  return order;
}

function canFinish(numCourses: number, prerequisites: number[][]): boolean {
  return courseOrder(numCourses, prerequisites).length === numCourses;
}`,
  270: `function courseOrder(numCourses: number, prerequisites: number[][]): number[] {
  const waits: number[] = new Array(numCourses).fill(0);
  const neededBy: number[][] = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) {
    waits[a]++;
    neededBy[b].push(a);
  }
  const queue: number[] = [];
  for (let c = 0; c < numCourses; c++) if (waits[c] === 0) queue.push(c);
  const order: number[] = [];
  while (queue.length) {
    const c = queue.shift()!;
    order.push(c);
    for (const d of neededBy[c]) if (--waits[d] === 0) queue.push(d);
  }
  return order;
}

function findOrder(numCourses: number, prerequisites: number[][]): number[] {
  const order = courseOrder(numCourses, prerequisites);
  return order.length === numCourses ? order : [];
}`,
  271: `function orangesRotting(grid: number[][]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  let rotten = [];
  let fresh = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === 2) rotten.push([r, c]);
      if (grid[r][c] === 1) fresh++;
    }
  }
  let minutes = 0;
  while (rotten.length && fresh) {
    const next = [];
    for (const [a, b] of rotten) {
      for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 1) {
          grid[x][y] = 2;
          fresh--;
          next.push([x, y]);
        }
      }
    }
    rotten = next;
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}`,
  272: `function shortestPathGrid(grid: number[][], start: number[], end: number[]): number {
  const rows = grid.length;
  const cols = grid[0].length;
  if (grid[start[0]][start[1]] === 1) return -1;
  const seen = new Set([start[0] * cols + start[1]]);
  const queue: [number, number, number][] = [[start[0], start[1], 0]];
  while (queue.length) {
    const [a, b, d] = queue.shift()!;
    if (a === end[0] && b === end[1]) return d;
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x >= 0 && x < rows && y >= 0 && y < cols && grid[x][y] === 0 && !seen.has(x * cols + y)) {
        seen.add(x * cols + y);
        queue.push([x, y, d + 1]);
      }
    }
  }
  return -1;
}`,
  273: `function makeFind(n: number): { parent: number[]; find: (x: number) => number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function countComponents(n: number, edges: number[][]): number {
  const { parent, find } = makeFind(n);
  let groups = n;
  for (const [a, b] of edges) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      groups--;
    }
  }
  return groups;
}`,
  274: `function isBipartite(graph: number[][]): boolean {
  const colour = new Map<number, number>();
  for (let s = 0; s < graph.length; s++) {
    if (colour.has(s)) continue;
    colour.set(s, 0);
    const stack = [s];
    while (stack.length) {
      const u = stack.pop()!;
      for (const v of graph[u]) {
        if (!colour.has(v)) {
          colour.set(v, 1 - colour.get(u)!);
          stack.push(v);
        } else if (colour.get(v) === colour.get(u)) return false;
      }
    }
  }
  return true;
}`,
  275: `function flowBothEdges(heights: number[][]): number[][] {
  const rows = heights.length;
  const cols = heights[0].length;
  const reach = (starts: [number, number][]): Set<number> => {
    const seen = new Set(starts.map(([r, c]) => r * cols + c));
    const stack = [...starts];
    while (stack.length) {
      const [a, b] = stack.pop()!;
      for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
        if (x >= 0 && x < rows && y >= 0 && y < cols && !seen.has(x * cols + y) && heights[x][y] >= heights[a][b]) {
          seen.add(x * cols + y);
          stack.push([x, y]);
        }
      }
    }
    return seen;
  };
  const tl: [number, number][] = [];
  const br: [number, number][] = [];
  for (let c = 0; c < cols; c++) {
    tl.push([0, c]);
    br.push([rows - 1, c]);
  }
  for (let r = 0; r < rows; r++) {
    tl.push([r, 0]);
    br.push([r, cols - 1]);
  }
  const a = reach(tl);
  const b = reach(br);
  const out: number[][] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (a.has(r * cols + c) && b.has(r * cols + c)) out.push([r, c]);
  return out;
}`,
  276: `function captureRegions(board: string[][]): void {
  const rows = board.length;
  const cols = board[0].length;
  const stack: [number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 || r === rows - 1 || c === 0 || c === cols - 1) && board[r][c] === "O") {
        board[r][c] = "S";
        stack.push([r, c]);
      }
    }
  }
  while (stack.length) {
    const [a, b] = stack.pop()!;
    for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (x >= 0 && x < rows && y >= 0 && y < cols && board[x][y] === "O") {
        board[x][y] = "S";
        stack.push([x, y]);
      }
    }
  }
  for (const row of board) for (let c = 0; c < cols; c++) row[c] = row[c] === "S" ? "O" : "X";
}`,
  277: `function shortest(n: number, adj: [number, number][][], src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  const done: boolean[] = new Array(n).fill(false);
  dist[src] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!done[v] && dist[v] < Infinity && (u === -1 || dist[v] < dist[u])) u = v;
    if (u === -1) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}

function dijkstra(n: number, edges: number[][], src: number): number[] {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [a, b, w] of edges) adj[a].push([b, w]);
  return shortest(n, adj, src).map((d) => (d === Infinity ? -1 : d));
}`,
  278: `function shortest(n: number, adj: [number, number][][], src: number): number[] {
  const dist: number[] = new Array(n).fill(Infinity);
  const done: boolean[] = new Array(n).fill(false);
  dist[src] = 0;
  for (let round = 0; round < n; round++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!done[v] && dist[v] < Infinity && (u === -1 || dist[v] < dist[u])) u = v;
    if (u === -1) break;
    done[u] = true;
    for (const [v, w] of adj[u]) if (dist[u] + w < dist[v]) dist[v] = dist[u] + w;
  }
  return dist;
}

function networkDelay(times: number[][], n: number, k: number): number {
  const adj: [number, number][][] = Array.from({ length: n }, () => []);
  for (const [u, v, w] of times) adj[u - 1].push([v - 1, w]);
  const dist = shortest(n, adj, k - 1);
  const worst = Math.max(...dist);
  return worst === Infinity ? -1 : worst;
}`,
  279: `function ladderLength(begin: string, end: string, words: string[]): number {
  const dict = new Set(words);
  if (!dict.has(end)) return 0;
  const seen = new Set([begin]);
  const queue: [string, number][] = [[begin, 1]];
  while (queue.length) {
    const [word, length] = queue.shift()!;
    if (word === end) return length;
    for (let i = 0; i < word.length; i++) {
      for (const ch of "abcdefghijklmnopqrstuvwxyz") {
        const next = word.slice(0, i) + ch + word.slice(i + 1);
        if (dict.has(next) && !seen.has(next)) {
          seen.add(next);
          queue.push([next, length + 1]);
        }
      }
    }
  }
  return 0;
}`,
  280: `function makeFind(n: number): { parent: number[]; find: (x: number) => number } {
  const parent = Array.from({ length: n }, (_, i) => i);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  return { parent, find };
}

function mstWeight(n: number, edges: number[][]): number {
  const { parent, find } = makeFind(n);
  let total = 0;
  for (const [a, b, w] of edges.slice().sort((x, y) => x[2] - y[2])) {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      parent[ra] = rb;
      total += w;
    }
  }
  return total;
}`,
  281: `function climbStairs(n: number): number {
  let a = 1;
  let b = 1;
  for (let i = 1; i < n; i++) [a, b] = [b, a + b];
  return b;
}`,
  282: `function fibMemo(n: number, memo: Map<number, number> = new Map()): number {
  if (n < 2) return n;
  if (!memo.has(n)) memo.set(n, fibMemo(n - 1, memo) + fibMemo(n - 2, memo));
  return memo.get(n)!;
}

function fibTable(n: number): number {
  const t = [0, 1];
  for (let i = 2; i <= n; i++) t[i] = t[i - 1] + t[i - 2];
  return t[n];
}`,
  283: `function minCostClimbing(cost: number[]): number {
  const n = cost.length;
  const best = new Array(n + 1).fill(0);
  for (let i = 2; i <= n; i++) best[i] = Math.min(best[i - 1] + cost[i - 1], best[i - 2] + cost[i - 2]);
  return best[n];
}`,
  284: `function robRow(houses: number[]): number {
  let before = 0;
  let prev = 0;
  for (const x of houses) [before, prev] = [prev, Math.max(prev, before + x)];
  return prev;
}

function rob(nums: number[]): number {
  return robRow(nums);
}`,
  285: `function robRow(houses: number[]): number {
  let before = 0;
  let prev = 0;
  for (const x of houses) [before, prev] = [prev, Math.max(prev, before + x)];
  return prev;
}

function robCircle(nums: number[]): number {
  if (nums.length === 1) return nums[0];
  return Math.max(robRow(nums.slice(1)), robRow(nums.slice(0, -1)));
}`,
  286: `function coinChange(coins: number[], amount: number): number {
  const best = [0, ...new Array(amount).fill(Infinity)];
  for (let x = 1; x <= amount; x++) {
    for (const c of coins) if (c <= x) best[x] = Math.min(best[x], best[x - c] + 1);
  }
  return best[amount] === Infinity ? -1 : best[amount];
}`,
  287: `function coinWays(amount: number, coins: number[]): number {
  const ways = [1, ...new Array(amount).fill(0)];
  for (const c of coins) for (let x = c; x <= amount; x++) ways[x] += ways[x - c];
  return ways[amount];
}`,
  288: `function lisLength(nums: number[]): number {
  const best = new Array(nums.length).fill(1);
  for (let i = 0; i < nums.length; i++) {
    for (let j = 0; j < i; j++) if (nums[j] < nums[i]) best[i] = Math.max(best[i], best[j] + 1);
  }
  return Math.max(0, ...best);
}`,
  289: `function lcs(a: string, b: string): number {
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    }
  }
  return t[a.length][b.length];
}`,
  290: `function editDistance(a: string, b: string): number {
  const t = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j], t[i][j - 1], t[i - 1][j - 1]);
    }
  }
  return t[a.length][b.length];
}`,
  291: `function knapsack(weights: number[], values: number[], capacity: number): number {
  const best = new Array(capacity + 1).fill(0);
  weights.forEach((w, i) => {
    for (let c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + values[i]);
  });
  return best[capacity];
}`,
  292: `function reachable(nums: number[]): Set<number> {
  let sums = new Set([0]);
  for (const x of nums) sums = new Set([...sums, ...[...sums].map((s) => s + x)]);
  return sums;
}

function subsetSum(nums: number[], target: number): boolean {
  return reachable(nums).has(target);
}`,
  293: `function reachable(nums: number[]): Set<number> {
  let sums = new Set([0]);
  for (const x of nums) sums = new Set([...sums, ...[...sums].map((s) => s + x)]);
  return sums;
}

function canPartition(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  return total % 2 === 0 && reachable(nums).has(total / 2);
}`,
  294: `function gridPaths(m: number, n: number): number {
  const t = Array.from({ length: m }, () => new Array(n).fill(1));
  for (let r = 1; r < m; r++) for (let c = 1; c < n; c++) t[r][c] = t[r - 1][c] + t[r][c - 1];
  return t[m - 1][n - 1];
}`,
  295: `function pathsWithObstacles(grid: number[][]): number {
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
  296: `function minPathSum(grid: number[][]): number {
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
  297: `function numDecodings(s: string): number {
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
  298: `function wordBreak(s: string, words: string[]): boolean {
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
  299: `function maxProduct(nums: number[]): number {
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
  300: `function longestPalSubseq(s: string): number {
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
  301: `function canJump(nums: number[]): boolean {
  let furthest = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > furthest) return false;
    furthest = Math.max(furthest, i + nums[i]);
  }
  return true;
}`,
  302: `function minJumps(nums: number[]): number {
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
  303: `function maxProfitCooldown(prices: number[]): number {
  let holding = -Infinity;
  let sold = 0;
  let resting = 0;
  for (const p of prices) [holding, sold, resting] = [Math.max(holding, resting - p), holding + p, Math.max(resting, sold)];
  return Math.max(sold, resting);
}`,
  304: `function isMatch(s: string, p: string): boolean {
  const memo = new Map<string, boolean>();
  const m = (i: number, j: number): boolean => {
    const key = i + "," + j;
    const known = memo.get(key);
    if (known !== undefined) return known;
    let ans: boolean;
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
  305: `function maxCoins(nums: number[]): number {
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
  306: `function bubbleSort(nums: number[]): number[] {
  const a = [...nums];
  for (let end = a.length - 1; end > 0; end--) {
    for (let j = 0; j < end; j++) if (a[j] > a[j + 1]) [a[j], a[j + 1]] = [a[j + 1], a[j]];
  }
  return a;
}

function selectionSort(nums: number[]): number[] {
  const a = [...nums];
  for (let i = 0; i < a.length; i++) {
    let smallest = i;
    for (let j = i + 1; j < a.length; j++) if (a[j] < a[smallest]) smallest = j;
    [a[i], a[smallest]] = [a[smallest], a[i]];
  }
  return a;
}

function insertionSort(nums: number[]): number[] {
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
  307: `function sortByCounting(nums: number[]): number[] {
  const counts = [0, 0, 0];
  for (const x of nums) counts[x]++;
  return [...new Array(counts[0]).fill(0), ...new Array(counts[1]).fill(1), ...new Array(counts[2]).fill(2)];
}`,
  308: `function canAttendAll(meetings: number[][]): boolean {
  const m = meetings.slice().sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < m.length; i++) if (m[i][0] < m[i - 1][1]) return false;
  return true;
}`,
  309: `function contentChildren(greed: number[], cookies: number[]): number {
  const g = greed.slice().sort((a, b) => a - b);
  const c = cookies.slice().sort((a, b) => a - b);
  let child = 0;
  for (const size of c) if (child < g.length && size >= g[child]) child++;
  return child;
}`,
  310: `function mergeSort(nums: number[]): number[] {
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
  311: `function quickSort(nums: number[]): number[] {
  if (nums.length <= 1) return [...nums];
  const pivot = nums[Math.floor(nums.length / 2)];
  const smaller = nums.filter((x) => x < pivot);
  const equal = nums.filter((x) => x === pivot);
  const bigger = nums.filter((x) => x > pivot);
  return [...quickSort(smaller), ...equal, ...quickSort(bigger)];
}`,
  312: `function kthLargest(nums: number[], k: number): number {
  return nums.slice().sort((a, b) => b - a)[k - 1];
}`,
  313: `function mergeIntervals(intervals: number[][]): number[][] {
  const out = [];
  for (const [start, end] of intervals.slice().sort((a, b) => a[0] - b[0])) {
    if (out.length && start <= out[out.length - 1][1]) out[out.length - 1][1] = Math.max(out[out.length - 1][1], end);
    else out.push([start, end]);
  }
  return out;
}`,
  314: `function insertInterval(intervals: number[][], interval: number[]): number[][] {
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
  315: `function eraseOverlap(intervals: number[][]): number {
  let removed = 0;
  let lastEnd = -Infinity;
  for (const [start, end] of intervals.slice().sort((a, b) => a[1] - b[1])) {
    if (start >= lastEnd) lastEnd = end;
    else removed++;
  }
  return removed;
}`,
  316: `function minMeetingRooms(meetings: number[][]): number {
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
  317: `function minPlatforms(arrivals: number[], departures: number[]): number {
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
  318: `function canCompleteCircuit(gas: number[], cost: number[]): number {
  const total = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);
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
  319: `function leastInterval(tasks: string[], n: number): number {
  const counts = new Map();
  for (const t of tasks) counts.set(t, (counts.get(t) ?? 0) + 1);
  const m = Math.max(...counts.values());
  const k = [...counts.values()].filter((c) => c === m).length;
  return Math.max(tasks.length, (m - 1) * (n + 1) + k);
}`,
  320: `function largestNumber(nums: number[]): string {
  const texts = nums.map(String).sort((a, b) => (b + a > a + b ? 1 : b + a < a + b ? -1 : 0));
  const joined = texts.join("");
  return joined.startsWith("0") ? "0" : joined;
}`,
};
