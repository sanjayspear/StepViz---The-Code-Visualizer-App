// Practice, TypeScript: Basics & math (Q1-Q25). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/basics-math.solutions.ts.
import { fromJs } from './shared';
import { BASICS_MATH_JS } from '../javascript/basics-math';

export const BASICS_MATH_TS = fromJs(BASICS_MATH_JS, {
  1: `function swap(a: number, b: number): number[] {
  // Swap a and b without a third variable, then return them: return [a, b];
  return [];
}

console.log(swap(3, 5));
`,
  2: `function isEven(n: number): boolean {
  // Return true if n is even, false if it is odd. Do not use %.
  return false;
}

console.log(isEven(4));
`,
  3: `function digitSum(n: number): number {
  // Add up the digits of n (n is 0 or more).
  return 0;
}

console.log(digitSum(1234));
`,
  4: `function reverseInt(n: number): number {
  // Return n with its digits in reverse order; keep the minus sign of a negative n.
  return 0;
}

console.log(reverseInt(-123));
`,
  5: `function isPalindromeNumber(n: number): boolean {
  // true if n reads the same forwards and backwards. Do not turn n into text.
  return false;
}

console.log(isPalindromeNumber(121));
`,
  6: `function countDigits(n: number): number {
  // How many digits does n have? (0 has one digit; ignore a minus sign.)
  return 0;
}

console.log(countDigits(12345));
`,
  7: `function factorialIter(n: number): number {
  // n! with a loop: 1 * 2 * 3 * ... * n (0! is 1)
  return 0;
}

function factorialRec(n: number): number {
  // n! by calling itself: n! = n * (n - 1)!
  return 0;
}

console.log(factorialIter(4), factorialRec(4));
`,
  8: `function isPrime(n: number): boolean {
  // true if n is a prime number (only 1 and n divide it, and n > 1).
  return false;
}

console.log(isPrime(7));
`,
  9: `function primesUpTo(n: number): number[] {
  // An array of all primes from 2 to n, using the Sieve of Eratosthenes.
  return [];
}

console.log(primesUpTo(10));
`,
  10: `function gcd(a: number, b: number): number {
  // The greatest common divisor of two positive numbers.
  return 0;
}

function lcm(a: number, b: number): number {
  // The least common multiple of two positive numbers.
  return 0;
}

console.log(gcd(12, 18), lcm(4, 6));
`,
  11: `function isArmstrong(n: number): boolean {
  // true if the sum of each digit raised to the number of digits equals n.
  return false;
}

console.log(isArmstrong(153));
`,
  12: `function isPerfect(n: number): boolean {
  // true if the divisors of n smaller than n add up to n.
  return false;
}

console.log(isPerfect(28));
`,
  13: `function fib(n: number): number {
  // The nth Fibonacci number (fib(0) is 0, fib(1) is 1), in O(n) time.
  return 0;
}

console.log(fib(10));
`,
  14: `function isPowerOfTwo(n: number): boolean {
  // true if n is 1, 2, 4, 8, 16, ...
  return false;
}

console.log(isPowerOfTwo(16));
`,
  15: `function toBinary(n: number): string {
  // The binary digits of n (n is 0 or more) as text. Do not use toString(2).
  return "";
}

console.log(toBinary(10));
`,
  16: `function fromBinary(s: string): number {
  // The number written by the binary digits in s.
  return 0;
}

console.log(fromBinary("1010"));
`,
  17: `function countOnes(n: number): number {
  // How many 1 digits does n (0 or more) have in binary?
  return 0;
}

console.log(countOnes(11));
`,
  18: `function power(x: number, n: number): number {
  // x to the power n (n is 0 or more) in O(log n) steps.
  return 0;
}

console.log(power(2, 10));
`,
  19: `function intSqrt(n: number): number {
  // The largest whole number r with r * r <= n (n is 0 or more). Do not use Math.sqrt().
  return 0;
}

console.log(intSqrt(17));
`,
  20: `function isLeap(year: number): boolean {
  // true if year is a leap year.
  return false;
}

console.log(isLeap(2024));
`,
  21: `function sumMultiples(limit: number): number {
  // The sum of all numbers below limit that are multiples of 3 or 5.
  return 0;
}

console.log(sumMultiples(10));
`,
  22: `function toRoman(n: number): string {
  // n (1 to 3999) as a Roman numeral.
  return "";
}

console.log(toRoman(1994));
`,
  23: `function fromRoman(s: string): number {
  // The number written by the Roman numeral s.
  return 0;
}

console.log(fromRoman("MCMXCIV"));
`,
  24: `function addStrings(a: string, b: string): string {
  // a and b are whole numbers written as text. Return their sum as text,
  // adding digit by digit like on paper.
  return "";
}

console.log(addStrings("999", "1"));
`,
  25: `function multiplyStrings(a: string, b: string): string {
  // a and b are whole numbers written as text. Return their product as text,
  // multiplying digit by digit like on paper.
  return "";
}

console.log(multiplyStrings("123", "456"));
`,
});
