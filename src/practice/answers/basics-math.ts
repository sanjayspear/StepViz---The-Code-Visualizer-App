// Worked answers (P3) for Basics & math: the easy questions first. Each answer is checked against
// the question's tests in every language in tests/practice-answers.spec.ts.
import type { WorkedAnswer } from './types';

export const BASICS_MATH_ANSWERS: WorkedAnswer[] = [
  {
    id: 1,
    idea: 'Without a spare variable, use one of the two boxes to hold the total of both numbers. From the total you can get either number back by taking the other one away. Like two friends trading seats without a spare chair: one stands up holding the "total" while the other moves.',
    steps: ['Put the total in a: a = a + b.', 'Take b away from the total to get the old a, and store it in b.', 'Take the new b (the old a) away from the total to get the old b, and store it in a.', 'Give back a and b.'],
    code: {
      python: `def swap(a, b):
    a = a + b  # a now holds the total of both numbers
    b = a - b  # total - old b = old a, so b now holds the old a
    a = a - b  # total - old a = old b, so a now holds the old b
    return a, b`,
      javascript: `function swap(a, b) {
  a = a + b; // a now holds the total of both numbers
  b = a - b; // total - old b = old a, so b now holds the old a
  a = a - b; // total - old a = old b, so a now holds the old b
  return [a, b];
}`,
      java: `static int[] swap(int a, int b) {
    a = a + b; // a now holds the total of both numbers
    b = a - b; // total - old b = old a, so b now holds the old a
    a = a - b; // total - old a = old b, so a now holds the old b
    return new int[] {a, b};
}`,
      cpp: `vector<int> swapValues(int a, int b) {
    a = a + b; // a now holds the total of both numbers
    b = a - b; // total - old b = old a, so b now holds the old a
    a = a - b; // total - old a = old b, so a now holds the old b
    return {a, b};
}`,
    },
    traps: ['Equal numbers (4 and 4) must still work: the total is 8, and both steps give 4 back.', 'Negative numbers work the same way, because adding and taking away work for them too.'],
    speed: 'O(1): three sums, whatever the numbers are.',
  },
  {
    id: 2,
    idea: 'Whole-number division drops the remainder. Halve n and double it again: you only get n back when nothing was dropped, which means n is even. Like sharing sweets between two people: if nothing is left over, the number was even.',
    steps: ['Divide n by 2 as a whole number (the remainder is dropped).', 'Multiply the answer by 2.', 'If that gives n back, n is even; otherwise it is odd.'],
    code: {
      python: `def is_even(n):
    # n // 2 drops the remainder; doubling it gives n back only when nothing was dropped
    return n // 2 * 2 == n`,
      javascript: `function isEven(n) {
  // Math.trunc drops the part after the point, like whole-number division
  return Math.trunc(n / 2) * 2 === n;
}`,
      java: `static boolean isEven(int n) {
    // int division drops the remainder; doubling gives n back only when nothing was dropped
    return n / 2 * 2 == n;
}`,
      cpp: `bool isEven(int n) {
    // int division drops the remainder; doubling gives n back only when nothing was dropped
    return n / 2 * 2 == n;
}`,
      c: `bool isEven(int n) {
    // int division drops the remainder; doubling gives n back only when nothing was dropped
    return n / 2 * 2 == n;
}`,
    },
    traps: ['0 is even: 0 / 2 * 2 is 0.', 'Negative numbers: -3 / 2 is -1 (the rest is dropped towards 0), and -1 * 2 = -2 is not -3, so -3 is odd, as it should be.'],
    speed: 'O(1): one division and one multiplication.',
  },
  {
    id: 3,
    idea: 'The last digit of a number is what is left after dividing by 10 (n % 10), and dividing by 10 removes that digit. So take the last digit off again and again, adding it up, until nothing is left. Like counting coins by taking them off a stack one at a time.',
    steps: ['Start a total at 0.', 'While n is above 0: add the last digit (n % 10) to the total.', 'Remove that digit by dividing n by 10 (a whole-number division).', 'When n reaches 0, the total is the answer.'],
    code: {
      python: `def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10  # n % 10 is the last digit
        n //= 10  # // drops the last digit
    return total`,
      javascript: `function digitSum(n) {
  let total = 0;
  while (n > 0) {
    total += n % 10; // n % 10 is the last digit
    n = Math.floor(n / 10); // drop the last digit (keep a whole number)
  }
  return total;
}`,
      java: `static int digitSum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10; // n % 10 is the last digit
        n /= 10; // int division drops the last digit
    }
    return total;
}`,
      cpp: `int digitSum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10; // n % 10 is the last digit
        n /= 10; // int division drops the last digit
    }
    return total;
}`,
      c: `int digitSum(int n) {
    int total = 0;
    while (n > 0) {
        total += n % 10; // n % 10 is the last digit
        n /= 10; // int division drops the last digit
    }
    return total;
}`,
    },
    traps: ['0 has digit sum 0: the loop does not run at all.', 'The division must drop the part after the point: 1234 / 10 must give 123, not 123.4.'],
    notes: { javascript: 'In JavaScript, n / 10 keeps the part after the point (123.4), so Math.floor drops it.' },
    speed: 'O(d), where d is the number of digits: one round per digit.',
  },
  {
    id: 4,
    idea: 'Build the reversed number digit by digit: take the last digit of n and put it on the end of the answer (answer × 10 + digit). Remember the sign first and work with the number without its minus. Like reading a car number plate in a mirror: the digits come out last-first.',
    steps: ['Remember whether n is negative, and work with its size (no minus).', 'Start the answer at 0.', 'While n is above 0: answer = answer × 10 + the last digit of n; then drop that digit from n.', 'Put the minus back if n was negative.'],
    code: {
      python: `def reverse_int(n):
    sign = -1 if n < 0 else 1  # remember the minus
    n = abs(n)  # work with the number without its minus
    result = 0
    while n > 0:
        result = result * 10 + n % 10  # put the last digit on the end of result
        n //= 10  # drop that digit
    return sign * result`,
      javascript: `function reverseInt(n) {
  const sign = n < 0 ? -1 : 1; // remember the minus
  n = Math.abs(n); // work with the number without its minus
  let result = 0;
  while (n > 0) {
    result = result * 10 + (n % 10); // put the last digit on the end of result
    n = Math.floor(n / 10); // drop that digit
  }
  return sign * result;
}`,
      java: `static int reverseInt(int n) {
    int sign = n < 0 ? -1 : 1; // remember the minus
    n = Math.abs(n); // work with the number without its minus
    int result = 0;
    while (n > 0) {
        result = result * 10 + n % 10; // put the last digit on the end of result
        n /= 10; // drop that digit
    }
    return sign * result;
}`,
      cpp: `int reverseInt(int n) {
    int sign = n < 0 ? -1 : 1; // remember the minus
    n = abs(n); // work with the number without its minus
    int result = 0;
    while (n > 0) {
        result = result * 10 + n % 10; // put the last digit on the end of result
        n /= 10; // drop that digit
    }
    return sign * result;
}`,
      c: `int reverseInt(int n) {
    int sign = n < 0 ? -1 : 1; // remember the minus
    n = abs(n); // work with the number without its minus (abs is in <stdlib.h>)
    int result = 0;
    while (n > 0) {
        result = result * 10 + n % 10; // put the last digit on the end of result
        n /= 10; // drop that digit
    }
    return sign * result;
}`,
    },
    includes: { c: ['#include <stdlib.h>'] },
    traps: ['A negative number keeps its minus: -45 gives -54.', 'Zeros at the end disappear: 120 gives 21, because 021 is just 21.'],
    notes: { python: 'In Python, -45 % 10 is 5 (not -5), so the answer takes the minus off first and puts it back at the end.' },
    speed: 'O(d), where d is the number of digits.',
  },
  {
    id: 5,
    idea: 'Reverse the number with % 10 and / 10 (no text), then compare the reversed number with the original. A negative number can never be a palindrome, because it starts with a minus. Like checking a word in a mirror: if the mirror shows the same thing, it is a palindrome.',
    steps: ['If n is negative, the answer is no.', 'Keep a copy of n, and build the reversed number from the copy, digit by digit.', 'Compare the reversed number with n.'],
    code: {
      python: `def is_palindrome_number(n):
    if n < 0:
        return False  # "-121" reads "121-" backwards
    rest = n
    reversed_n = 0
    while rest > 0:
        reversed_n = reversed_n * 10 + rest % 10  # move the last digit across
        rest //= 10
    return reversed_n == n`,
      javascript: `function isPalindromeNumber(n) {
  if (n < 0) return false; // "-121" reads "121-" backwards
  let rest = n;
  let reversed = 0;
  while (rest > 0) {
    reversed = reversed * 10 + (rest % 10); // move the last digit across
    rest = Math.floor(rest / 10);
  }
  return reversed === n;
}`,
      java: `static boolean isPalindromeNumber(int n) {
    if (n < 0) return false; // "-121" reads "121-" backwards
    int rest = n;
    long reversed = 0; // a long, because reversing a big int can go past the int limit
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10; // move the last digit across
        rest /= 10;
    }
    return reversed == n;
}`,
      cpp: `bool isPalindromeNumber(int n) {
    if (n < 0) return false; // "-121" reads "121-" backwards
    int rest = n;
    long long reversed = 0; // a long long, because reversing a big int can go past the int limit
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10; // move the last digit across
        rest /= 10;
    }
    return reversed == n;
}`,
      c: `bool isPalindromeNumber(int n) {
    if (n < 0) return false; // "-121" reads "121-" backwards
    int rest = n;
    long long reversed = 0; // a long long, because reversing a big int can go past the int limit
    while (rest > 0) {
        reversed = reversed * 10 + rest % 10; // move the last digit across
        rest /= 10;
    }
    return reversed == n;
}`,
    },
    traps: ['Negative numbers are never palindromes.', '10 is not a palindrome: reversed it is 01, which is 1.', 'A big number reversed can be bigger than the original, so keep the reversed number in a box big enough for it.'],
    notes: { java: 'A big int reversed can be too big for an int, so the reversed number is a long.', cpp: 'A big int reversed can be too big for an int, so the reversed number is a long long.', c: 'A big int reversed can be too big for an int, so the reversed number is a long long.' },
    speed: 'O(d), where d is the number of digits.',
  },
  {
    id: 6,
    idea: 'Each division by 10 removes one digit, so count how many divisions it takes to reach 0. Two special cases: 0 has one digit, and a minus sign is not a digit. Like counting the floors of a building by walking down one floor at a time until you reach the ground.',
    steps: ['Drop the minus sign (take the size of n).', 'If n is 0, the answer is 1.', 'Otherwise divide by 10 until n is 0, counting each division.'],
    code: {
      python: `def count_digits(n):
    n = abs(n)  # a minus sign is not a digit
    if n == 0:
        return 1  # 0 is written with one digit
    count = 0
    while n > 0:
        n //= 10  # each division removes one digit
        count += 1
    return count`,
      javascript: `function countDigits(n) {
  n = Math.abs(n); // a minus sign is not a digit
  if (n === 0) return 1; // 0 is written with one digit
  let count = 0;
  while (n > 0) {
    n = Math.floor(n / 10); // each division removes one digit
    count++;
  }
  return count;
}`,
      java: `static int countDigits(int n) {
    n = Math.abs(n); // a minus sign is not a digit
    if (n == 0) return 1; // 0 is written with one digit
    int count = 0;
    while (n > 0) {
        n /= 10; // each division removes one digit
        count++;
    }
    return count;
}`,
      cpp: `int countDigits(int n) {
    n = abs(n); // a minus sign is not a digit
    if (n == 0) return 1; // 0 is written with one digit
    int count = 0;
    while (n > 0) {
        n /= 10; // each division removes one digit
        count++;
    }
    return count;
}`,
      c: `int countDigits(int n) {
    n = abs(n); // a minus sign is not a digit (abs is in <stdlib.h>)
    if (n == 0) return 1; // 0 is written with one digit
    int count = 0;
    while (n > 0) {
        n /= 10; // each division removes one digit
        count++;
    }
    return count;
}`,
    },
    includes: { c: ['#include <stdlib.h>'] },
    traps: ['0 has one digit, but the loop would count none, so it needs its own line.', '-305 has 3 digits: the minus is not counted.'],
    speed: 'O(d), where d is the number of digits.',
  },
  {
    id: 7,
    idea: 'n! means 1 × 2 × 3 × ... × n, and 0! is 1. With a loop, multiply a running result by each number in turn. With recursion, notice that n! = n × (n - 1)!, so the function can ask itself for the smaller factorial, stopping at 1. Like a stack of boxes: each box waits for the one below it to finish counting.',
    steps: ['Loop: start with result = 1 and multiply it by 2, 3, ... up to n.', 'Recursion: if n is 0 or 1, the answer is 1 (the stopping point).', 'Otherwise the answer is n × the factorial of n - 1.'],
    code: {
      python: `def factorial_iter(n):
    result = 1  # 0! and 1! are 1
    for i in range(2, n + 1):
        result *= i  # multiply in 2, 3, ..., n
    return result


def factorial_rec(n):
    if n <= 1:
        return 1  # the stopping point: 0! = 1! = 1
    return n * factorial_rec(n - 1)  # n! = n * (n - 1)!`,
      javascript: `function factorialIter(n) {
  let result = 1; // 0! and 1! are 1
  for (let i = 2; i <= n; i++) result *= i; // multiply in 2, 3, ..., n
  return result;
}

function factorialRec(n) {
  if (n <= 1) return 1; // the stopping point: 0! = 1! = 1
  return n * factorialRec(n - 1); // n! = n * (n - 1)!
}`,
      java: `static int factorialIter(int n) {
    int result = 1; // 0! and 1! are 1
    for (int i = 2; i <= n; i++) result *= i; // multiply in 2, 3, ..., n
    return result;
}

static int factorialRec(int n) {
    if (n <= 1) return 1; // the stopping point: 0! = 1! = 1
    return n * factorialRec(n - 1); // n! = n * (n - 1)!
}`,
      cpp: `int factorialIter(int n) {
    int result = 1; // 0! and 1! are 1
    for (int i = 2; i <= n; i++) result *= i; // multiply in 2, 3, ..., n
    return result;
}

int factorialRec(int n) {
    if (n <= 1) return 1; // the stopping point: 0! = 1! = 1
    return n * factorialRec(n - 1); // n! = n * (n - 1)!
}`,
      c: `int factorialIter(int n) {
    int result = 1; // 0! and 1! are 1
    for (int i = 2; i <= n; i++) result *= i; // multiply in 2, 3, ..., n
    return result;
}

int factorialRec(int n) {
    if (n <= 1) return 1; // the stopping point: 0! = 1! = 1
    return n * factorialRec(n - 1); // n! = n * (n - 1)!
}`,
    },
    traps: ['0! is 1, not 0: start the result at 1.', 'Without the stopping point, the recursion would call itself for ever.', 'Factorials grow very fast: 13! is already more than 6 billion.'],
    notes: { java: 'An int holds factorials only up to 12! (13! is too big for it); a long goes up to 20!.', cpp: 'An int holds factorials only up to 12! (13! is too big for it); a long long goes up to 20!.', c: 'An int holds factorials only up to 12! (13! is too big for it); a long long goes up to 20!.' },
    speed: 'O(n) for both: n multiplications. The recursive one also keeps n calls waiting at the deepest point.',
  },
  {
    id: 8,
    idea: 'A prime has no divisor between 2 and itself. You only need to try divisors up to the square root of n: if n = a × b, one of a and b is at most √n. Like trying keys on a lock in order of their number: once a key\'s number squared passes n, no bigger key can be the only one that fits.',
    steps: ['Numbers below 2 are not prime.', 'Try d = 2, 3, 4, ... while d × d is at most n.', 'If any d divides n (no remainder), n is not prime.', 'If none does, n is prime.'],
    code: {
      python: `def is_prime(n):
    if n < 2:
        return False  # 0 and 1 are not prime
    d = 2
    while d * d <= n:  # past the square root there is nothing new to find
        if n % d == 0:
            return False  # d divides n, so n is not prime
        d += 1
    return True`,
      javascript: `function isPrime(n) {
  if (n < 2) return false; // 0 and 1 are not prime
  for (let d = 2; d * d <= n; d++) { // past the square root there is nothing new to find
    if (n % d === 0) return false; // d divides n, so n is not prime
  }
  return true;
}`,
      java: `static boolean isPrime(int n) {
    if (n < 2) return false; // 0 and 1 are not prime
    for (long d = 2; d * d <= n; d++) { // past the square root there is nothing new to find
        if (n % d == 0) return false; // d divides n, so n is not prime
    }
    return true;
}`,
      cpp: `bool isPrime(int n) {
    if (n < 2) return false; // 0 and 1 are not prime
    for (long long d = 2; d * d <= n; d++) { // past the square root there is nothing new to find
        if (n % d == 0) return false; // d divides n, so n is not prime
    }
    return true;
}`,
      c: `bool isPrime(int n) {
    if (n < 2) return false; // 0 and 1 are not prime
    for (long long d = 2; d * d <= n; d++) { // past the square root there is nothing new to find
        if (n % d == 0) return false; // d divides n, so n is not prime
    }
    return true;
}`,
    },
    traps: ['1 is not prime, and neither are 0 or negative numbers.', '2 is prime: the loop does not run, because 2 × 2 is more than 2.', 'For a big n, d × d can get very big just before the loop stops.'],
    notes: { java: 'd × d can go past the int limit for a big n, so d is a long.', cpp: 'd × d can go past the int limit for a big n, so d is a long long.', c: 'd × d can go past the int limit for a big n, so d is a long long.' },
    speed: 'O(√n): at most about √n tries.',
  },
  {
    id: 10,
    idea: 'Euclid\'s idea: the GCD of a and b is the same as the GCD of b and the remainder a % b. Keep replacing the pair until the remainder is 0; the last non-zero number is the GCD. The LCM then comes from a × b = GCD × LCM. Like cutting two ribbons into the longest equal pieces with nothing left over: that piece length is the GCD.',
    steps: ['While b is not 0: replace (a, b) with (b, a % b), using a spare variable.', 'When b is 0, a is the GCD.', 'LCM = a / GCD × b (dividing first keeps the numbers small).'],
    code: {
      python: `def gcd(a, b):
    while b != 0:
        a, b = b, a % b  # the GCD of (a, b) is the GCD of (b, a % b)
    return a


def lcm(a, b):
    return a // gcd(a, b) * b  # divide first, so the numbers stay small`,
      javascript: `function gcd(a, b) {
  while (b !== 0) {
    const rest = a % b; // the GCD of (a, b) is the GCD of (b, a % b)
    a = b;
    b = rest;
  }
  return a;
}

function lcm(a, b) {
  return (a / gcd(a, b)) * b; // divide first, so the numbers stay small
}`,
      java: `static int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b; // the GCD of (a, b) is the GCD of (b, a % b)
        a = b;
        b = rest;
    }
    return a;
}

static int lcm(int a, int b) {
    return a / gcd(a, b) * b; // divide first, so the numbers stay small
}`,
      cpp: `int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b; // the GCD of (a, b) is the GCD of (b, a % b)
        a = b;
        b = rest;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b; // divide first, so the numbers stay small
}`,
      c: `int gcd(int a, int b) {
    while (b != 0) {
        int rest = a % b; // the GCD of (a, b) is the GCD of (b, a % b)
        a = b;
        b = rest;
    }
    return a;
}

int lcm(int a, int b) {
    return a / gcd(a, b) * b; // divide first, so the numbers stay small
}`,
    },
    traps: ['When one number divides the other (4 and 12), the GCD is the smaller one.', 'For the LCM, multiplying a × b first makes a much bigger number than needed; dividing by the GCD first keeps it small.'],
    speed: 'O(log(min(a, b))): the numbers shrink fast with every remainder.',
  },
  {
    id: 11,
    idea: 'First count the digits (k). Then go through the digits again, adding each digit multiplied by itself k times. If the total equals the number, it is an Armstrong number. Like a team where each player scores by the size of the team: the scores must add up to the team number.',
    steps: ['Count the digits of n: that is k.', 'Go through the digits with % 10 and / 10.', 'For each digit, multiply it by itself k times and add that to a total.', 'Compare the total with n.'],
    code: {
      python: `def is_armstrong(n):
    k = 0
    rest = n
    while rest > 0:  # count the digits
        k += 1
        rest //= 10
    total = 0
    rest = n
    while rest > 0:
        total += (rest % 10) ** k  # the digit to the power k
        rest //= 10
    return total == n`,
      javascript: `function isArmstrong(n) {
  let k = 0;
  for (let rest = n; rest > 0; rest = Math.floor(rest / 10)) k++; // count the digits
  let total = 0;
  for (let rest = n; rest > 0; rest = Math.floor(rest / 10)) {
    total += (rest % 10) ** k; // the digit to the power k
  }
  return total === n;
}`,
      java: `static boolean isArmstrong(int n) {
    int k = 0;
    for (int rest = n; rest > 0; rest /= 10) k++; // count the digits
    int total = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        int digit = rest % 10;
        int power = 1;
        for (int i = 0; i < k; i++) power *= digit; // digit multiplied by itself k times
        total += power;
    }
    return total == n;
}`,
      cpp: `bool isArmstrong(int n) {
    int k = 0;
    for (int rest = n; rest > 0; rest /= 10) k++; // count the digits
    int total = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        int digit = rest % 10;
        int power = 1;
        for (int i = 0; i < k; i++) power *= digit; // digit multiplied by itself k times
        total += power;
    }
    return total == n;
}`,
      c: `bool isArmstrong(int n) {
    int k = 0;
    for (int rest = n; rest > 0; rest /= 10) k++; // count the digits
    int total = 0;
    for (int rest = n; rest > 0; rest /= 10) {
        int digit = rest % 10;
        int power = 1;
        for (int i = 0; i < k; i++) power *= digit; // digit multiplied by itself k times
        total += power;
    }
    return total == n;
}`,
    },
    traps: ['Every one-digit number is an Armstrong number (5 = 5¹).', 'The power is the number of digits, not always 3: 9474 = 9⁴ + 4⁴ + 7⁴ + 4⁴.'],
    notes: { cpp: 'Multiplying whole numbers in a loop is exact; pow() works with decimals and can be slightly off.', c: 'Multiplying whole numbers in a loop is exact; pow() works with decimals and can be slightly off.' },
    speed: 'O(d²), where d is the number of digits (d multiplications for each digit) — tiny for real numbers.',
  },
  {
    id: 12,
    idea: 'Add up every divisor of n that is smaller than n, and compare the sum with n. Divisors come in pairs (d and n / d), so you only need to look up to √n and add both of each pair. Like a puzzle whose pieces, put together, make exactly the picture on the box.',
    steps: ['Numbers below 2 are not perfect (1 has no smaller divisor).', 'Start the total at 1 (1 divides everything).', 'For each d from 2 while d × d ≤ n: if d divides n, add d and its partner n / d (once if they are the same).', 'Compare the total with n.'],
    code: {
      python: `def is_perfect(n):
    if n < 2:
        return False  # 1 has no divisor smaller than itself
    total = 1  # 1 divides every number
    d = 2
    while d * d <= n:
        if n % d == 0:
            total += d  # d is a divisor...
            if d != n // d:
                total += n // d  # ...and so is its partner n // d
        d += 1
    return total == n`,
      javascript: `function isPerfect(n) {
  if (n < 2) return false; // 1 has no divisor smaller than itself
  let total = 1; // 1 divides every number
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) {
      total += d; // d is a divisor...
      if (d !== n / d) total += n / d; // ...and so is its partner n / d
    }
  }
  return total === n;
}`,
      java: `static boolean isPerfect(int n) {
    if (n < 2) return false; // 1 has no divisor smaller than itself
    int total = 1; // 1 divides every number
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            total += d; // d is a divisor...
            if (d != n / d) total += n / d; // ...and so is its partner n / d
        }
    }
    return total == n;
}`,
      cpp: `bool isPerfect(int n) {
    if (n < 2) return false; // 1 has no divisor smaller than itself
    int total = 1; // 1 divides every number
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            total += d; // d is a divisor...
            if (d != n / d) total += n / d; // ...and so is its partner n / d
        }
    }
    return total == n;
}`,
      c: `bool isPerfect(int n) {
    if (n < 2) return false; // 1 has no divisor smaller than itself
    int total = 1; // 1 divides every number
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) {
            total += d; // d is a divisor...
            if (d != n / d) total += n / d; // ...and so is its partner n / d
        }
    }
    return total == n;
}`,
    },
    traps: ['1 is not perfect.', 'For a square like 36, the partner of 6 is 6 itself: add it only once.', 'n itself is not one of the divisors that count.'],
    speed: 'O(√n): divisors are found in pairs up to the square root.',
  },
  {
    id: 13,
    idea: 'Each Fibonacci number is the sum of the two before it, so you only ever need to remember the last two. Walk forward n times, sliding the pair along. Calling fib twice inside fib would redo the same work over and over and be far too slow. Like climbing stairs while remembering only the last two steps you stood on.',
    steps: ['Start with a = 0 (fib(0)) and b = 1 (fib(1)).', 'Repeat n times: the next pair is (b, a + b).', 'After n rounds, a is fib(n).'],
    code: {
      python: `def fib(n):
    a, b = 0, 1  # fib(0) and fib(1)
    for _ in range(n):
        a, b = b, a + b  # slide the pair one step along
    return a`,
      javascript: `function fib(n) {
  let a = 0; // fib(0)
  let b = 1; // fib(1)
  for (let i = 0; i < n; i++) {
    const next = a + b; // slide the pair one step along
    a = b;
    b = next;
  }
  return a;
}`,
      java: `static long fib(int n) {
    long a = 0; // fib(0); a long, because the numbers grow fast
    long b = 1; // fib(1)
    for (int i = 0; i < n; i++) {
        long next = a + b; // slide the pair one step along
        a = b;
        b = next;
    }
    return a;
}`,
      cpp: `long long fib(int n) {
    long long a = 0; // fib(0); a long long, because the numbers grow fast
    long long b = 1; // fib(1)
    for (int i = 0; i < n; i++) {
        long long next = a + b; // slide the pair one step along
        a = b;
        b = next;
    }
    return a;
}`,
      c: `long long fib(int n) {
    long long a = 0; // fib(0); a long long, because the numbers grow fast
    long long b = 1; // fib(1)
    for (int i = 0; i < n; i++) {
        long long next = a + b; // slide the pair one step along
        a = b;
        b = next;
    }
    return a;
}`,
    },
    traps: ['fib(0) is 0 and fib(1) is 1: the loop handles both without special lines.', 'fib(70) is about 1.9 × 10¹⁴: the numbers get big quickly.', 'Change both numbers "at the same time": work out a + b before overwriting a.'],
    speed: 'O(n) time and O(1) extra space: n additions and only two numbers kept.',
    notes: { java: 'fib(70) is far past the int limit, so the numbers are longs.', cpp: 'fib(70) is far past the int limit, so the numbers are long longs.', c: 'fib(70) is far past the int limit, so the numbers are long longs.' },
  },
  {
    id: 14,
    idea: 'A power of two is 1 doubled again and again, so it can be halved again and again until it is exactly 1, without ever leaving a remainder. Like folding a sheet of paper in half: a power of two folds all the way down to one layer.',
    steps: ['Numbers below 1 are not powers of two.', 'While n is even, halve it.', 'If you end at 1, it was a power of two.'],
    code: {
      python: `def is_power_of_two(n):
    if n < 1:
        return False  # 0 and negative numbers are not powers of two
    while n % 2 == 0:
        n //= 2  # halve it while it is even
    return n == 1  # only powers of two end at exactly 1`,
      javascript: `function isPowerOfTwo(n) {
  if (n < 1) return false; // 0 and negative numbers are not powers of two
  while (n % 2 === 0) n /= 2; // halve it while it is even
  return n === 1; // only powers of two end at exactly 1
}`,
      java: `static boolean isPowerOfTwo(int n) {
    if (n < 1) return false; // 0 and negative numbers are not powers of two
    while (n % 2 == 0) n /= 2; // halve it while it is even
    return n == 1; // only powers of two end at exactly 1
}`,
      cpp: `bool isPowerOfTwo(int n) {
    if (n < 1) return false; // 0 and negative numbers are not powers of two
    while (n % 2 == 0) n /= 2; // halve it while it is even
    return n == 1; // only powers of two end at exactly 1
}`,
      c: `bool isPowerOfTwo(int n) {
    if (n < 1) return false; // 0 and negative numbers are not powers of two
    while (n % 2 == 0) n /= 2; // halve it while it is even
    return n == 1; // only powers of two end at exactly 1
}`,
    },
    traps: ['1 is a power of two (2⁰).', '0 needs its own check: 0 % 2 is 0 for ever, so the loop would never end.', 'Negative numbers are never powers of two.'],
    speed: 'O(log n): every round halves n.',
  },
  {
    id: 15,
    idea: 'n % 2 is the last binary digit, and dividing by 2 removes it, just as % 10 and / 10 do for normal digits. The digits come out last-first, so put each new one in front of the text built so far. Like paying with only 1-coins and 2-coins: each step tells you whether a coin is left over.',
    steps: ['0 is written "0".', 'While n is above 0: put n % 2 in front of the text.', 'Divide n by 2 (a whole-number division).', 'The text is the answer.'],
    code: {
      python: `def to_binary(n):
    if n == 0:
        return "0"  # the loop would give "" for 0
    text = ""
    while n > 0:
        text = str(n % 2) + text  # the new digit goes in front
        n //= 2
    return text`,
      javascript: `function toBinary(n) {
  if (n === 0) return "0"; // the loop would give "" for 0
  let text = "";
  while (n > 0) {
    text = (n % 2) + text; // the new digit goes in front
    n = Math.floor(n / 2);
  }
  return text;
}`,
      java: `static String toBinary(int n) {
    if (n == 0) return "0"; // the loop would give "" for 0
    String text = "";
    while (n > 0) {
        text = (n % 2) + text; // the new digit goes in front
        n /= 2;
    }
    return text;
}`,
      cpp: `string toBinary(int n) {
    if (n == 0) return "0"; // the loop would give "" for 0
    string text = "";
    while (n > 0) {
        char digit = '0' + n % 2; // the character '0' or '1'
        text = digit + text; // the new digit goes in front
        n /= 2;
    }
    return text;
}`,
    },
    traps: ['0 must give "0", not empty text.', 'The digits come out in reverse order: adding each new one in front fixes that.'],
    speed: 'O(log n): one round per binary digit.',
  },
  {
    id: 16,
    idea: 'Read the digits from left to right. Each new digit doubles everything read so far (it moves one place left) and adds itself. Like reading a row of light switches from left to right, doubling what you have each time you move along.',
    steps: ['Start the value at 0.', 'For each character from the left: value = value × 2 + that digit (0 or 1).', 'The value at the end is the answer.'],
    code: {
      python: `def from_binary(s):
    value = 0
    for ch in s:
        value = value * 2 + (1 if ch == "1" else 0)  # shift left and add the new digit
    return value`,
      javascript: `function fromBinary(s) {
  let value = 0;
  for (const ch of s) {
    value = value * 2 + (ch === "1" ? 1 : 0); // shift left and add the new digit
  }
  return value;
}`,
      java: `static int fromBinary(String s) {
    int value = 0;
    for (int i = 0; i < s.length(); i++) {
        value = value * 2 + (s.charAt(i) - '0'); // '1' - '0' is 1, '0' - '0' is 0
    }
    return value;
}`,
      cpp: `int fromBinary(string s) {
    int value = 0;
    for (char ch : s) {
        value = value * 2 + (ch - '0'); // '1' - '0' is 1, '0' - '0' is 0
    }
    return value;
}`,
      c: `int fromBinary(char s[]) {
    int value = 0;
    for (int i = 0; s[i] != '\\0'; i++) { // text in C ends with the character '\\0'
        value = value * 2 + (s[i] - '0'); // '1' - '0' is 1, '0' - '0' is 0
    }
    return value;
}`,
    },
    traps: ['"0" gives 0.', 'Leading zeros change nothing: "0011" is 3.', 'The digits are characters, not numbers: turn \'1\' into 1 before adding it.'],
    notes: { java: 'A char is a character code: s.charAt(i) - \'0\' turns \'1\' into 1.', cpp: 'A char is a character code: ch - \'0\' turns \'1\' into 1.', c: 'A char is a character code: s[i] - \'0\' turns \'1\' into 1.' },
    speed: 'O(d), where d is the number of binary digits.',
  },
  {
    id: 17,
    idea: 'Look at the last binary digit (n % 2), add it to a count, then drop it by dividing by 2. Repeat until n is 0. Like counting the lights that are on along a row of switches, one switch at a time.',
    steps: ['Start a count at 0.', 'While n is above 0: add n % 2 (the last bit) to the count.', 'Drop that bit by dividing n by 2.', 'The count is the answer.'],
    code: {
      python: `def count_ones(n):
    count = 0
    while n > 0:
        count += n % 2  # the last bit: 1 or 0
        n //= 2  # drop the last bit
    return count`,
      javascript: `function countOnes(n) {
  let count = 0;
  while (n > 0) {
    count += n % 2; // the last bit: 1 or 0
    n = Math.floor(n / 2); // drop the last bit
  }
  return count;
}`,
      java: `static int countOnes(int n) {
    int count = 0;
    while (n > 0) {
        count += n % 2; // the last bit: 1 or 0
        n /= 2; // drop the last bit
    }
    return count;
}`,
      cpp: `int countOnes(int n) {
    int count = 0;
    while (n > 0) {
        count += n % 2; // the last bit: 1 or 0
        n /= 2; // drop the last bit
    }
    return count;
}`,
      c: `int countOnes(int n) {
    int count = 0;
    while (n > 0) {
        count += n % 2; // the last bit: 1 or 0
        n /= 2; // drop the last bit
    }
    return count;
}`,
    },
    traps: ['0 has no 1 bits: the loop does not run.', 'n % 2 and n & 1 both give the last bit; either is fine.'],
    speed: 'O(log n): one round per binary digit.',
  },
  {
    id: 20,
    idea: 'A year is a leap year when it divides by 4, except century years (which divide by 100), unless they also divide by 400. Check the most special rule first. Like a calendar rule with an exception to the exception: every 4 years, but not every 100, yet every 400.',
    steps: ['If the year divides by 400, it is a leap year.', 'Otherwise, if it divides by 100, it is not.', 'Otherwise it is a leap year exactly when it divides by 4.'],
    code: {
      python: `def is_leap(year):
    if year % 400 == 0:
        return True  # 2000 was a leap year
    if year % 100 == 0:
        return False  # 1900 was not
    return year % 4 == 0  # the usual rule: every 4 years`,
      javascript: `function isLeap(year) {
  if (year % 400 === 0) return true; // 2000 was a leap year
  if (year % 100 === 0) return false; // 1900 was not
  return year % 4 === 0; // the usual rule: every 4 years
}`,
      java: `static boolean isLeap(int year) {
    if (year % 400 == 0) return true; // 2000 was a leap year
    if (year % 100 == 0) return false; // 1900 was not
    return year % 4 == 0; // the usual rule: every 4 years
}`,
      cpp: `bool isLeap(int year) {
    if (year % 400 == 0) return true; // 2000 was a leap year
    if (year % 100 == 0) return false; // 1900 was not
    return year % 4 == 0; // the usual rule: every 4 years
}`,
      c: `bool isLeap(int year) {
    if (year % 400 == 0) return true; // 2000 was a leap year
    if (year % 100 == 0) return false; // 1900 was not
    return year % 4 == 0; // the usual rule: every 4 years
}`,
    },
    traps: ['1900 is not a leap year (it divides by 100 but not by 400).', '2000 is a leap year (it divides by 400).', 'The order of the checks matters: the rarest rule comes first.'],
    speed: 'O(1): at most three checks.',
  },
  {
    id: 21,
    idea: 'Go through every number below the limit and add it when it divides by 3 or by 5. Using "or" counts numbers like 15 (which divide by both) only once. Like collecting every third and every fifth card from a deck, but never picking the same card twice.',
    steps: ['Start a total at 0.', 'For each number from 1 to limit - 1: if it divides by 3 or by 5, add it.', 'The total is the answer.'],
    code: {
      python: `def sum_multiples(limit):
    total = 0
    for i in range(1, limit):  # below the limit, so the limit itself is left out
        if i % 3 == 0 or i % 5 == 0:  # "or" counts 15, 30, ... only once
            total += i
    return total`,
      javascript: `function sumMultiples(limit) {
  let total = 0;
  for (let i = 1; i < limit; i++) { // below the limit, so the limit itself is left out
    if (i % 3 === 0 || i % 5 === 0) total += i; // "or" counts 15, 30, ... only once
  }
  return total;
}`,
      java: `static int sumMultiples(int limit) {
    int total = 0;
    for (int i = 1; i < limit; i++) { // below the limit, so the limit itself is left out
        if (i % 3 == 0 || i % 5 == 0) total += i; // "or" counts 15, 30, ... only once
    }
    return total;
}`,
      cpp: `int sumMultiples(int limit) {
    int total = 0;
    for (int i = 1; i < limit; i++) { // below the limit, so the limit itself is left out
        if (i % 3 == 0 || i % 5 == 0) total += i; // "or" counts 15, 30, ... only once
    }
    return total;
}`,
      c: `int sumMultiples(int limit) {
    int total = 0;
    for (int i = 1; i < limit; i++) { // below the limit, so the limit itself is left out
        if (i % 3 == 0 || i % 5 == 0) total += i; // "or" counts 15, 30, ... only once
    }
    return total;
}`,
    },
    traps: ['"Below" the limit: for 10 the answer is 23 (3 + 5 + 6 + 9), without 10 itself.', 'Adding the multiples of 3 and of 5 separately would count 15 twice.'],
    speed: 'O(limit): one check per number.',
  },
  {
    id: 23,
    idea: 'Add up the value of each letter, but when a letter is smaller than the letter right after it (like the I in IV or the C in CM), it is taken away instead. Like reading prices with a "minus" sticker: a small coin placed before a bigger one counts against it.',
    steps: ['Know the value of each letter: I 1, V 5, X 10, L 50, C 100, D 500, M 1000.', 'Go through the letters from left to right.', 'If a letter is worth less than the next one, take its value away; otherwise add it.', 'The total is the answer.'],
    code: {
      python: `def from_roman(s):
    values = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}
    total = 0
    for i in range(len(s)):
        v = values[s[i]]
        if i + 1 < len(s) and v < values[s[i + 1]]:
            total -= v  # a smaller letter before a bigger one: IV is 5 - 1
        else:
            total += v
    return total`,
      javascript: `function fromRoman(s) {
  const values = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const v = values[s[i]];
    if (i + 1 < s.length && v < values[s[i + 1]]) total -= v; // a smaller letter before a bigger one: IV is 5 - 1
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
        default: return 1000; // 'M'
    }
}

static int fromRoman(String s) {
    int total = 0;
    for (int i = 0; i < s.length(); i++) {
        int v = value(s.charAt(i));
        if (i + 1 < s.length() && v < value(s.charAt(i + 1))) total -= v; // IV is 5 - 1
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
        default: return 1000; // 'M'
    }
}

int fromRoman(string s) {
    int total = 0;
    for (int i = 0; i < s.size(); i++) {
        int v = value(s[i]);
        if (i + 1 < s.size() && v < value(s[i + 1])) total -= v; // IV is 5 - 1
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
        default: return 1000; // 'M'
    }
}

int fromRoman(char s[]) {
    int n = strlen(s);
    int total = 0;
    for (int i = 0; i < n; i++) {
        int v = value(s[i]);
        if (i + 1 < n && v < value(s[i + 1])) total -= v; // IV is 5 - 1
        else total += v;
    }
    return total;
}`,
    },
    traps: ['The last letter is always added: there is no letter after it to compare with.', 'MCMXCIV is 1000 + (1000 - 100) + (100 - 10) + (5 - 1) = 1994.'],
    speed: 'O(n), where n is the number of letters.',
  },
{
    id: 9,
    idea: 'Instead of testing every number for being prime, cross out the multiples of each prime. Start with every number from 2 to n marked "maybe prime". Take the first one still marked (2), cross out its multiples, then the next one still marked (3), and so on. Whatever is never crossed out is prime. Like a teacher crossing names off a list: whatever is never crossed out stays.',
    steps: ['Below 2 there are no primes.', 'Mark every number from 0 to n as "maybe prime", except 0 and 1.', 'For each p with p × p ≤ n that is still marked, cross out p × p, p × p + p, ... up to n.', 'Collect the numbers that are still marked.'],
    keyLines: [{ match: 'p \\* p <= n', say: 'a number above √n with no smaller factor is prime already' }],
    traps: ['n below 2 gives an empty list.', 'Start crossing out at p × p: smaller multiples of p were already crossed out by smaller primes.', 'n itself is included when it is prime (primes up to 13 end with 13).'],
    speed: 'O(n log log n): each number is crossed out about once for each of its prime factors. Fast enough for millions.',
  },
  {
    id: 18,
    idea: 'Multiplying x by itself n times takes n steps. Instead, square x again and again (x, x², x⁴, x⁸ ...), and multiply into the result only the squares that n needs, read from the binary digits of n. Like folding paper: each fold doubles the layers, so you reach a huge number in a few folds.',
    steps: ['Start with result = 1.', 'While n is above 0: if n is odd, multiply the result by x.', 'Square x and halve n (whole-number division).', 'When n reaches 0, the result is the answer.'],
    keyLines: [
      { match: '% 2 == 1|% 2 === 1|& 1', say: 'this binary digit of n is 1: this square is needed' },
      { match: 'x \\*= x|x = x \\* x', say: 'the next square: x, x², x⁴, x⁸ ...' },
    ],
    traps: ['x to the power 0 is 1, even for x = 0.', 'A loop of n multiplications would take far too long for n = ten million.', 'The numbers grow fast: the tests keep them small enough to stay exact.'],
    speed: 'O(log n): one round per binary digit of n.',
  },
  {
    id: 19,
    idea: 'The answer r is the biggest whole number with r × r ≤ n. Guess the middle of the possible range: if its square is small enough, the answer is it or bigger; otherwise it is smaller. Halving the range each time finds it in a few dozen guesses. Like guessing a number when someone says "higher" or "lower": halving the range each time finds it fast.',
    steps: ['Search between low = 0 and high = n.', 'Take mid in the middle; if mid × mid ≤ n, remember mid and search above it.', 'Otherwise search below it.', 'When the range is empty, the last remembered mid is the answer.'],
    keyLines: [{ match: 'mid \\* mid', say: 'small enough: mid might be the answer, try bigger' }],
    traps: ['0 and 1 are their own square roots.', 'For a big n, mid × mid can be bigger than the int limit, so it is worked out as a bigger number.'],
    speed: 'O(log n): every guess halves the range.',
    notes: { java: 'mid × mid can go past the int limit, so it is worked out as a long.', cpp: 'mid × mid can go past the int limit, so it is worked out as a long long.', c: 'mid × mid can go past the int limit, so it is worked out as a long long.' },
  },
  {
    id: 22,
    idea: 'Write the biggest Roman value that still fits, take it away, and repeat. The trick is to list the "subtracting" pairs too (900 CM, 400 CD, 90 XC, 40 XL, 9 IX, 4 IV), so they are used like normal letters. Like paying an amount with the fewest notes: always hand over the biggest note that still fits.',
    steps: ['List the values from big to small with their letters, including 900, 400, 90, 40, 9 and 4.', 'For each value: while n is at least that value, write its letters and take the value away.', 'When n is 0, the letters written are the answer.'],
    keyLines: [{ match: 'while \\(?n >= ', say: 'the biggest value that still fits goes first' }],
    traps: ['4 is IV and 9 is IX: without the pairs in the list you would get IIII.', '3999 (MMMCMXCIX) is the biggest number the rules allow.'],
    speed: 'O(1): at most 15 letters are ever written (3888 is MMMDCCCLXXXVIII).',
  },
  {
    id: 24,
    idea: 'Add like on paper: start with the last digits, add them with the carry, write the last digit of the total and carry the rest to the next column. Keep going while either number has digits left or there is still a carry. Like column addition at school, done right to left.',
    steps: ['Point at the last digit of each text and start with carry = 0.', 'While a digit is left in either text or the carry is not 0: add the two digits (0 when a text has run out) and the carry.', 'Write total % 10 and carry total / 10.', 'The digits come out last-first: reverse them at the end.'],
    keyLines: [
      { match: 'total % 10', say: 'the digit written in this column' },
      { match: 'carry = (Math.floor\\()?total', say: 'what is carried to the next column' },
    ],
    traps: ['999 + 1 = 1000: the last carry makes a new digit at the front.', 'The two numbers can have different lengths.', "Turning a digit character into a number: '7' minus '0' is 7."],
    speed: 'O(m + n), where m and n are the numbers of digits.',
  },
  {
    id: 25,
    idea: 'Multiply like on paper, but keep every column in a list: digit i of a (from the right) times digit j of b (from the right) adds to column i + j. When all products are in, carry from each column to the next. Like long multiplication at school, writing the partial results in the right columns before adding up.',
    steps: ['Make a list of columns, as many as the digits of a and b together, all 0.', 'For every pair of digits, add their product to column i + j (counting both from the right).', 'Go through the columns from the right, keeping the last digit and carrying the rest to the next column.', 'Remove zeros at the front (but keep one 0) and read the columns from left to right.'],
    keyLines: [{ match: '\\] \\+= ', say: 'this product belongs in this column (counted from the right)' }],
    traps: ['Anything times "0" is "0", not "0000".', 'The answer can have as many digits as both numbers together (99 × 99 = 9801).', 'The numbers are too big for any number box, which is why they are text.'],
    speed: 'O(m × n): every digit of a meets every digit of b.',
  },
];
