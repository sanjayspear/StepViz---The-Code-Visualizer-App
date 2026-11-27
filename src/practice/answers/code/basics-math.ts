// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in basics-math, per language. The explanations are hand-written in ../basics-math.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  1: {
    code: {
      python: `def swap(a, b):
    a = a + b
    b = a - b
    a = a - b
    return a, b`,
      javascript: `function swap(a, b) {
  a = a + b;
  b = a - b;
  a = a - b;
  return [a, b];
}`,
      java: `static int[] swap(int a, int b) {
    a = a + b;
    b = a - b;
    a = a - b;
    return new int[] {a, b};
}`,
      cpp: `vector<int> swapValues(int a, int b) {
    a = a + b;
    b = a - b;
    a = a - b;
    vector<int> out;
    out.push_back(a);
    out.push_back(b);
    return out;
}`,
    },
  },
  2: {
    code: {
      python: `def is_even(n):
    return n // 2 * 2 == n`,
      javascript: `function isEven(n) {
  return Math.trunc(n / 2) * 2 === n;
}`,
      java: `static boolean isEven(int n) {
    return n / 2 * 2 == n;
}`,
      cpp: `bool isEven(int n) {
    return n / 2 * 2 == n;
}`,
      c: `bool isEven(int n) {
    return n / 2 * 2 == n;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  3: {
    code: {
      python: `def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total`,
      javascript: `function digitSum(n) {
  let total = 0;
  while (n > 0) {
    total += n % 10;
    n = Math.floor(n / 10);
  }
  return total;
}`,
      java: `static int digitSum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    return total;
}`,
      cpp: `int digitSum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    return total;
}`,
      c: `int digitSum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10;
        n /= 10;
    }
    return total;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  4: {
    code: {
      python: `def reverse_int(n):
    sign = -1 if n < 0 else 1
    n = abs(n)
    result = 0
    while n > 0:
        result = result * 10 + n % 10
        n //= 10
    return sign * result`,
      javascript: `function reverseInt(n) {
  const sign = n < 0 ? -1 : 1;
  n = Math.abs(n);
  let result = 0;
  while (n > 0) {
    result = result * 10 + (n % 10);
    n = Math.floor(n / 10);
  }
  return sign * result;
}`,
      java: `static int reverseInt(int n) {
    int result = 0;
    while (n != 0) {
        result = result * 10 + n % 10;
        n /= 10;
    }
    return result;
}`,
      cpp: `int reverseInt(int n) {
    int result = 0;
    while (n != 0) {
        result = result * 10 + n % 10;
        n /= 10;
    }
    return result;
}`,
      c: `int reverseInt(int n) {
    int result = 0;
    while (n != 0) {
        result = result * 10 + n % 10;
        n /= 10;
    }
    return result;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  5: {
    code: {
      python: `def is_palindrome_number(n):
    if n < 0:
        return False
    original, reversed_n = n, 0
    while n > 0:
        reversed_n = reversed_n * 10 + n % 10
        n //= 10
    return original == reversed_n`,
      javascript: `function isPalindromeNumber(n) {
  if (n < 0) return false;
  let reversed = 0;
  let rest = n;
  while (rest > 0) {
    reversed = reversed * 10 + (rest % 10);
    rest = Math.floor(rest / 10);
  }
  return reversed === n;
}`,
      java: `static boolean isPalindromeNumber(int n) {
    if (n < 0) return false;
    int reversed = 0;
    int rest = n;
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10;
        rest /= 10;
    }
    return reversed == n;
}`,
      cpp: `bool isPalindromeNumber(int n) {
    if (n < 0) return false;
    int reversed = 0;
    int rest = n;
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10;
        rest /= 10;
    }
    return reversed == n;
}`,
      c: `bool isPalindromeNumber(int n) {
    if (n < 0) return false;
    int reversed = 0;
    int rest = n;
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10;
        rest /= 10;
    }
    return reversed == n;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  6: {
    code: {
      python: `def count_digits(n):
    n = abs(n)
    if n == 0:
        return 1
    count = 0
    while n > 0:
        count += 1
        n //= 10
    return count`,
      javascript: `function countDigits(n) {
  n = Math.abs(n);
  if (n === 0) return 1;
  let count = 0;
  while (n > 0) {
    n = Math.floor(n / 10);
    count++;
  }
  return count;
}`,
      java: `static int countDigits(int n) {
    n = Math.abs(n);
    if (n == 0) return 1;
    int count = 0;
    while (n > 0) {
        n /= 10;
        count++;
    }
    return count;
}`,
      cpp: `int countDigits(int n) {
    n = abs(n);
    if (n == 0) return 1;
    int count = 0;
    while (n > 0) {
        n /= 10;
        count++;
    }
    return count;
}`,
      c: `int countDigits(int n) {
    n = abs(n);
    if (n == 0) return 1;
    int count = 0;
    while (n > 0) {
        n /= 10;
        count++;
    }
    return count;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  7: {
    code: {
      python: `def factorial_iter(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result


def factorial_rec(n):
    if n <= 1:
        return 1
    return n * factorial_rec(n - 1)`,
      javascript: `function factorialIter(n) {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

function factorialRec(n) {
  if (n <= 1) return 1;
  return n * factorialRec(n - 1);
}`,
      java: `static int factorialIter(int n) {
    int result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}

static int factorialRec(int n) {
    if (n <= 1) return 1;
    return n * factorialRec(n - 1);
}`,
      cpp: `int factorialIter(int n) {
    int result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}

int factorialRec(int n) {
    if (n <= 1) return 1;
    return n * factorialRec(n - 1);
}`,
      c: `int factorialIter(int n) {
    int result = 1;
    for (int i = 2; i <= n; i++) result *= i;
    return result;
}

int factorialRec(int n) {
    if (n <= 1) return 1;
    return n * factorialRec(n - 1);
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  8: {
    code: {
      python: `def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True`,
      javascript: `function isPrime(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}`,
      java: `static boolean isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}`,
      cpp: `bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}`,
      c: `bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  9: {
    code: {
      python: `def primes_up_to(n):
    if n < 2:
        return []
    is_p = [True] * (n + 1)
    is_p[0] = is_p[1] = False
    p = 2
    while p * p <= n:
        if is_p[p]:
            for m in range(p * p, n + 1, p):
                is_p[m] = False
        p += 1
    return [i for i in range(n + 1) if is_p[i]]`,
      javascript: `function primesUpTo(n) {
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
      java: `static List<Integer> primesUpTo(int n) {
    List<Integer> out = new ArrayList<>();
    if (n < 2) return out;
    boolean[] crossed = new boolean[n + 1];
    for (int p = 2; p * p <= n; p++) {
        if (!crossed[p]) {
            for (int m = p * p; m <= n; m += p) crossed[m] = true;
        }
    }
    for (int i = 2; i <= n; i++) {
        if (!crossed[i]) out.add(i);
    }
    return out;
}`,
      cpp: `vector<int> primesUpTo(int n) {
    vector<int> out;
    if (n < 2) return out;
    vector<bool> crossed(n + 1, false);
    for (int p = 2; p * p <= n; p++) {
        if (!crossed[p]) {
            for (int m = p * p; m <= n; m += p) crossed[m] = true;
        }
    }
    for (int i = 2; i <= n; i++) {
        if (!crossed[i]) out.push_back(i);
    }
    return out;
}`,
    },
  },
  10: {
    code: {
      python: `def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def lcm(a, b):
    return a * b // gcd(a, b)`,
      javascript: `function gcd(a, b) {
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

function lcm(a, b) {
  return (a * b) / gcd(a, b);
}`,
      java: `static int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

static int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}`,
      cpp: `int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}`,
      c: `int gcd(int a, int b) {
    while (b != 0) {
        int r = a % b;
        a = b;
        b = r;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  11: {
    code: {
      python: `def is_armstrong(n):
    k = len(str(n))
    total = 0
    m = n
    while m > 0:
        total += (m % 10) ** k
        m //= 10
    return total == n`,
      javascript: `function isArmstrong(n) {
  let k = 0;
  for (let rest = n; rest > 0; rest = Math.floor(rest / 10)) k++;
  let total = 0;
  for (let rest = n; rest > 0; rest = Math.floor(rest / 10)) total += (rest % 10) ** k;
  return total === n;
}`,
      java: `static boolean isArmstrong(int n) {
    int k = 0;
    for (int rest = n; rest > 0; rest /= 10) k++;
    int total = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        int d = rest % 10;
        int p = 1;
        for (int i = 0; i < k; i++) p *= d;
        total += p;
    }
    return total == n;
}`,
      cpp: `bool isArmstrong(int n) {
    int k = 0;
    for (int rest = n; rest > 0; rest /= 10) k++;
    int total = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        int d = rest % 10;
        int p = 1;
        for (int i = 0; i < k; i++) p *= d;
        total += p;
    }
    return total == n;
}`,
      c: `bool isArmstrong(int n) {
    int k = 0;
    for (int rest = n; rest > 0; rest /= 10) k++;
    int total = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        int d = rest % 10;
        int p = 1;
        for (int i = 0; i < k; i++) p *= d;
        total += p;
    }
    return total == n;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  12: {
    code: {
      python: `def is_perfect(n):
    if n < 2:
        return False
    total = 1
    d = 2
    while d * d <= n:
        if n % d == 0:
            total += d
            if d != n // d:
                total += n // d
        d += 1
    return total == n`,
      javascript: `function isPerfect(n) {
  if (n < 2) return false;
  let total = 0;
  for (let d = 1; d < n; d++) if (n % d === 0) total += d;
  return total === n;
}`,
      java: `static boolean isPerfect(int n) {
    if (n < 2) return false;
    int total = 0;
    for (int d = 1; d < n; d++) {
        if (n % d == 0) total += d;
    }
    return total == n;
}`,
      cpp: `bool isPerfect(int n) {
    if (n < 2) return false;
    int total = 0;
    for (int d = 1; d < n; d++) {
        if (n % d == 0) total += d;
    }
    return total == n;
}`,
      c: `bool isPerfect(int n) {
    if (n < 2) return false;
    int total = 0;
    for (int d = 1; d < n; d++) {
        if (n % d == 0) total += d;
    }
    return total == n;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  13: {
    code: {
      python: `def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
      javascript: `function fib(n) {
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, a + b];
  return a;
}`,
      java: `static long fib(int n) {
    long a = 0;
    long b = 1;
    for (int i = 0; i < n; i++) {
        long next = a + b;
        a = b;
        b = next;
    }
    return a;
}`,
      cpp: `long long fib(int n) {
    long long a = 0;
    long long b = 1;
    for (int i = 0; i < n; i++) {
        long long next = a + b;
        a = b;
        b = next;
    }
    return a;
}`,
      c: `long long fib(int n) {
    long long a = 0;
    long long b = 1;
    for (int i = 0; i < n; i++) {
        long long next = a + b;
        a = b;
        b = next;
    }
    return a;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  14: {
    code: {
      python: `def is_power_of_two(n):
    if n < 1:
        return False
    while n % 2 == 0:
        n //= 2
    return n == 1`,
      javascript: `function isPowerOfTwo(n) {
  if (n < 1) return false;
  while (n % 2 === 0) n /= 2;
  return n === 1;
}`,
      java: `static boolean isPowerOfTwo(int n) {
    if (n < 1) return false;
    while (n % 2 == 0) n /= 2;
    return n == 1;
}`,
      cpp: `bool isPowerOfTwo(int n) {
    if (n < 1) return false;
    while (n % 2 == 0) n /= 2;
    return n == 1;
}`,
      c: `bool isPowerOfTwo(int n) {
    if (n < 1) return false;
    while (n % 2 == 0) n /= 2;
    return n == 1;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  15: {
    code: {
      python: `def to_binary(n):
    if n == 0:
        return "0"
    digits = []
    while n > 0:
        digits.append(str(n % 2))
        n //= 2
    return "".join(reversed(digits))`,
      javascript: `function toBinary(n) {
  if (n === 0) return "0";
  let out = "";
  while (n > 0) {
    out = (n % 2) + out;
    n = Math.floor(n / 2);
  }
  return out;
}`,
      java: `static String toBinary(int n) {
    if (n == 0) return "0";
    String out = "";
    while (n > 0) {
        out = (n % 2) + out;
        n /= 2;
    }
    return out;
}`,
      cpp: `string toBinary(int n) {
    if (n == 0) return "0";
    string out = "";
    while (n > 0) {
        out = char('0' + n % 2) + out;
        n /= 2;
    }
    return out;
}`,
    },
  },
  16: {
    code: {
      python: `def from_binary(s):
    value = 0
    for ch in s:
        value = value * 2 + (1 if ch == "1" else 0)
    return value`,
      javascript: `function fromBinary(s) {
  let value = 0;
  for (const ch of s) value = value * 2 + Number(ch);
  return value;
}`,
      java: `static int fromBinary(String s) {
    int value = 0;
    for (int i = 0; i < s.length(); i++) value = value * 2 + (s.charAt(i) - '0');
    return value;
}`,
      cpp: `int fromBinary(string s) {
    int value = 0;
    for (char c : s) value = value * 2 + (c - '0');
    return value;
}`,
      c: `int fromBinary(char s[]) {
    int value = 0;
    for (int i = 0; s[i] != '\\0'; i++) value = value * 2 + (s[i] - '0');
    return value;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  17: {
    code: {
      python: `def count_ones(n):
    count = 0
    while n > 0:
        count += n & 1
        n >>= 1
    return count`,
      javascript: `function countOnes(n) {
  let count = 0;
  while (n > 0) {
    count += n % 2;
    n = Math.floor(n / 2);
  }
  return count;
}`,
      java: `static int countOnes(int n) {
    int count = 0;
    while (n > 0) {
        count += n % 2;
        n /= 2;
    }
    return count;
}`,
      cpp: `int countOnes(int n) {
    int count = 0;
    while (n > 0) {
        count += n % 2;
        n /= 2;
    }
    return count;
}`,
      c: `int countOnes(int n) {
    int count = 0;
    while (n > 0) {
        count += n % 2;
        n /= 2;
    }
    return count;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  18: {
    code: {
      python: `def power(x, n):
    result = 1
    while n > 0:
        if n % 2 == 1:
            result *= x
        x *= x
        n //= 2
    return result`,
      javascript: `function power(x, n) {
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;
    x *= x;
    n = Math.floor(n / 2);
  }
  return result;
}`,
      java: `static long power(long x, int n) {
    long result = 1;
    while (n > 0) {
        if (n % 2 == 1) result *= x;
        x *= x;
        n /= 2;
    }
    return result;
}`,
      cpp: `long long power(long long x, int n) {
    long long result = 1;
    while (n > 0) {
        if (n % 2 == 1) result *= x;
        x *= x;
        n /= 2;
    }
    return result;
}`,
      c: `long long power(long long x, int n) {
    long long result = 1;
    while (n > 0) {
        if (n % 2 == 1) result *= x;
        x *= x;
        n /= 2;
    }
    return result;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  19: {
    code: {
      python: `def int_sqrt(n):
    low, high = 0, n
    answer = 0
    while low <= high:
        mid = (low + high) // 2
        if mid * mid <= n:
            answer = mid
            low = mid + 1
        else:
            high = mid - 1
    return answer`,
      javascript: `function intSqrt(n) {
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
      java: `static int intSqrt(int n) {
    long low = 0;
    long high = n;
    long answer = 0;
    while (low <= high) {
        long mid = (low + high) / 2;
        if (mid * mid <= n) {
            answer = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return (int) answer;
}`,
      cpp: `int intSqrt(int n) {
    long long low = 0;
    long long high = n;
    long long answer = 0;
    while (low <= high) {
        long long mid = (low + high) / 2;
        if (mid * mid <= n) {
            answer = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return answer;
}`,
      c: `int intSqrt(int n) {
    long long low = 0;
    long long high = n;
    long long answer = 0;
    while (low <= high) {
        long long mid = (low + high) / 2;
        if (mid * mid <= n) {
            answer = mid;
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return answer;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  20: {
    code: {
      python: `def is_leap(year):
    if year % 400 == 0:
        return True
    if year % 100 == 0:
        return False
    return year % 4 == 0`,
      javascript: `function isLeap(year) {
  if (year % 400 === 0) return true;
  if (year % 100 === 0) return false;
  return year % 4 === 0;
}`,
      java: `static boolean isLeap(int year) {
    if (year % 400 == 0) return true;
    if (year % 100 == 0) return false;
    return year % 4 == 0;
}`,
      cpp: `bool isLeap(int year) {
    if (year % 400 == 0) return true;
    if (year % 100 == 0) return false;
    return year % 4 == 0;
}`,
      c: `bool isLeap(int year) {
    if (year % 400 == 0) return true;
    if (year % 100 == 0) return false;
    return year % 4 == 0;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  21: {
    code: {
      python: `def sum_multiples(limit):
    return sum(i for i in range(1, limit) if i % 3 == 0 or i % 5 == 0)`,
      javascript: `function sumMultiples(limit) {
  let total = 0;
  for (let i = 1; i < limit; i++) if (i % 3 === 0 || i % 5 === 0) total += i;
  return total;
}`,
      java: `static int sumMultiples(int limit) {
    int total = 0;
    for (int i = 1; i < limit; i++) {
        if (i % 3 == 0 || i % 5 == 0) total += i;
    }
    return total;
}`,
      cpp: `int sumMultiples(int limit) {
    int total = 0;
    for (int i = 1; i < limit; i++) {
        if (i % 3 == 0 || i % 5 == 0) total += i;
    }
    return total;
}`,
      c: `int sumMultiples(int limit) {
    int total = 0;
    for (int i = 1; i < limit; i++) {
        if (i % 3 == 0 || i % 5 == 0) total += i;
    }
    return total;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>"],
    },
  },
  22: {
    code: {
      python: `def to_roman(n):
    pairs = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
             (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = ""
    for value, letters in pairs:
        while n >= value:
            out += letters
            n -= value
    return out`,
      javascript: `function toRoman(n) {
  const table = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [value, letters] of table) {
    while (n >= value) {
      out += letters;
      n -= value;
    }
  }
  return out;
}`,
      java: `static String toRoman(int n) {
    int[] values = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    String[] letters = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    String out = "";
    for (int i = 0; i < values.length; i++) {
        while (n >= values[i]) {
            out += letters[i];
            n -= values[i];
        }
    }
    return out;
}`,
      cpp: `string toRoman(int n) {
    vector<int> values = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    vector<string> letters = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};
    string out = "";
    for (int i = 0; i < values.size(); i++) {
        while (n >= values[i]) {
            out += letters[i];
            n -= values[i];
        }
    }
    return out;
}`,
    },
  },
  23: {
    code: {
      python: `def from_roman(s):
    values = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i, ch in enumerate(s):
        v = values[ch]
        if i + 1 < len(s) and v < values[s[i + 1]]:
            total -= v
        else:
            total += v
    return total`,
      javascript: `function fromRoman(s) {
  const value = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = value[s[i]];
    if (i + 1 < s.length && v < value[s[i + 1]]) total -= v;
    else total += v;
  }
  return total;
}`,
      java: `static int value(char c) {
    switch (c) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        default: return 1000;
    }
}

static int fromRoman(String s) {
    int total = 0;
    for (int i = 0; i < s.length(); i++) {
        int v = value(s.charAt(i));
        if (i + 1 < s.length() && v < value(s.charAt(i + 1))) total -= v;
        else total += v;
    }
    return total;
}`,
      cpp: `int value(char c) {
    switch (c) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        default: return 1000;
    }
}

int fromRoman(string s) {
    int total = 0;
    for (int i = 0; i < s.size(); i++) {
        int v = value(s[i]);
        if (i + 1 < s.size() && v < value(s[i + 1])) total -= v;
        else total += v;
    }
    return total;
}`,
      c: `int value(char c) {
    switch (c) {
        case 'I': return 1;
        case 'V': return 5;
        case 'X': return 10;
        case 'L': return 50;
        case 'C': return 100;
        case 'D': return 500;
        default: return 1000;
    }
}

int fromRoman(char s[]) {
    int total = 0;
    int n = strlen(s);
    for (int i = 0; i < n; i++) {
        int v = value(s[i]);
        if (i + 1 < n && v < value(s[i + 1])) total -= v;
        else total += v;
    }
    return total;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>"],
    },
  },
  24: {
    code: {
      python: `def add_strings(a, b):
    i, j = len(a) - 1, len(b) - 1
    carry = 0
    out = []
    while i >= 0 or j >= 0 or carry:
        total = carry
        if i >= 0:
            total += ord(a[i]) - ord("0")
            i -= 1
        if j >= 0:
            total += ord(b[j]) - ord("0")
            j -= 1
        out.append(chr(ord("0") + total % 10))
        carry = total // 10
    return "".join(reversed(out))`,
      javascript: `function addStrings(a, b) {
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
      java: `static String addStrings(String a, String b) {
    int i = a.length() - 1;
    int j = b.length() - 1;
    int carry = 0;
    String out = "";
    while (i >= 0 || j >= 0 || carry > 0) {
        int total = carry;
        if (i >= 0) total += a.charAt(i) - '0';
        if (j >= 0) total += b.charAt(j) - '0';
        out = (total % 10) + out;
        carry = total / 10;
        i--;
        j--;
    }
    return out;
}`,
      cpp: `string addStrings(string a, string b) {
    int i = a.size() - 1;
    int j = b.size() - 1;
    int carry = 0;
    string out = "";
    while (i >= 0 || j >= 0 || carry > 0) {
        int total = carry;
        if (i >= 0) total += a[i] - '0';
        if (j >= 0) total += b[j] - '0';
        out = char('0' + total % 10) + out;
        carry = total / 10;
        i--;
        j--;
    }
    return out;
}`,
    },
  },
  25: {
    code: {
      python: `def multiply_strings(a, b):
    places = [0] * (len(a) + len(b))
    for i in range(len(a) - 1, -1, -1):
        for j in range(len(b) - 1, -1, -1):
            d = (ord(a[i]) - 48) * (ord(b[j]) - 48)
            p = (len(a) - 1 - i) + (len(b) - 1 - j)
            places[p] += d
    for p in range(len(places) - 1):
        places[p + 1] += places[p] // 10
        places[p] %= 10
    while len(places) > 1 and places[-1] == 0:
        places.pop()
    return "".join(str(d) for d in reversed(places))`,
      javascript: `function multiplyStrings(a, b) {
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
      java: `static String multiplyStrings(String a, String b) {
    int[] places = new int[a.length() + b.length()];
    for (int i = a.length() - 1; i >= 0; i--) {
        for (int j = b.length() - 1; j >= 0; j--) {
            places[(a.length() - 1 - i) + (b.length() - 1 - j)] += (a.charAt(i) - '0') * (b.charAt(j) - '0');
        }
    }
    for (int k = 0; k + 1 < places.length; k++) {
        places[k + 1] += places[k] / 10;
        places[k] %= 10;
    }
    int top = places.length - 1;
    while (top > 0 && places[top] == 0) top--;
    String out = "";
    for (int k = top; k >= 0; k--) out += places[k];
    return out;
}`,
      cpp: `string multiplyStrings(string a, string b) {
    vector<int> places(a.size() + b.size(), 0);
    for (int i = a.size() - 1; i >= 0; i--) {
        for (int j = b.size() - 1; j >= 0; j--) {
            places[(a.size() - 1 - i) + (b.size() - 1 - j)] += (a[i] - '0') * (b[j] - '0');
        }
    }
    for (int k = 0; k + 1 < places.size(); k++) {
        places[k + 1] += places[k] / 10;
        places[k] %= 10;
    }
    int top = places.size() - 1;
    while (top > 0 && places[top] == 0) top--;
    string out = "";
    for (int k = top; k >= 0; k--) out += char('0' + places[k]);
    return out;
}`,
    },
  },
};
