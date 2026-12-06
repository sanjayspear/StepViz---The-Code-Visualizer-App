// Programs the AI explanation tests run (traced live by StepViz's own runtimes). The facts tests and the
// validation tests use different programs from the few-shot examples in src/ai/prompt.ts.

/** The reported case: letters reversed, other characters stay put (if on line 8, else if on line 9). */
export const REVERSE_STRING = `function reverseString(s) {
  const arr = s.split('');
  let left = 0;
  let right = arr.length - 1;

  while (left < right) {
    // skip anything that is not a letter
    if (!/[a-zA-Z]/.test(arr[left])) left++;
    else if (!/[a-zA-Z]/.test(arr[right])) right--;
    else {
      const temp = arr[left];
      arr[left] = arr[right];
      arr[right] = temp;
      left++;
      right--;
    }
  }
  return arr.join('');
}

console.log(reverseString("a@b#c$d"));`;

export const SUM_EVENS = `let total = 0;
for (let i = 1; i <= 6; i++) {
  if (i % 2 === 0) {
    total += i;
  }
}
console.log(total);`;

export const FACTORIAL = `function fact(n) {
  if (n <= 1) return 1;
  return n * fact(n - 1);
}
console.log(fact(3));`;

export const BUBBLE = `const nums = [3, 1, 2];
for (let i = 0; i < nums.length; i++) {
  for (let j = 0; j < nums.length - 1 - i; j++) {
    if (nums[j] > nums[j + 1]) {
      const t = nums[j];
      nums[j] = nums[j + 1];
      nums[j + 1] = t;
    }
  }
}
console.log(nums);`;

export const VOWELS = `const word = "Banana";
let count = 0;
for (const ch of word.toLowerCase()) {
  if (ch === "a" || ch === "e" || ch === "o") {
    count++;
  }
}
console.log(count);`;

export const ACCOUNT = `class Account {
  constructor(owner) {
    this.owner = owner;
    this.balance = 0;
  }
  deposit(amount) {
    this.balance += amount;
    return this.balance;
  }
}
const acct = new Account("Ana");
acct.deposit(50);
console.log(acct.balance);`;

export const FLAG_SEARCH = `const items = [4, 9, 7];
let found = false;
let k = 0;
while (!found && k < items.length) {
  if (items[k] > 8) {
    found = true;
  } else {
    k++;
  }
}
console.log(found, k);`;

export const BINARY_SEARCH = `const sorted = [2, 5, 8, 12];
let low = 0;
let high = sorted.length - 1;
let at = -1;
while (low <= high) {
  const mid = Math.floor((low + high) / 2);
  if (sorted[mid] === 8) {
    at = mid;
    break;
  } else if (sorted[mid] < 8) {
    low = mid + 1;
  } else {
    high = mid - 1;
  }
}
console.log(at);`;

/** The owner's "Ask about this" check (2026-12-06): reverseString with the regex if on line 7 and a destructuring swap on line 12. */
export const REVERSE_DESTRUCTURE = `function reverseString(s) {
  const arr = s.split('');
  let left = 0;
  let right = arr.length - 1;

  while (left < right) {
    if (!/[a-zA-Z]/.test(arr[left])) {
      left++;
    } else if (!/[a-zA-Z]/.test(arr[right])) {
      right--;
    } else {
      [arr[left], arr[right]] = [arr[right], arr[left]];
      left++;
      right--;
    }
  }
  return arr.join('');
}

console.log(reverseString("a@b#c$d"));`;

/** A model answer with a list crammed into one line (the owner's screenshot, 2026-12-06): 3 bullets when rendered. */
export const FACTORIAL_ANSWER =
  'Here is how factorial(3) works: - **factorial(3)** calls factorial(2) and waits - **factorial(2)** calls factorial(1) and waits - **factorial(1)** returns 1, so the answers multiply back up: 2 * 1 = 2, then 3 * 2 = 6.';
