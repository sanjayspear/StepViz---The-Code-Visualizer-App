// TypeScript reference solutions for Practice: Stacks & queues. Never shipped to students. They must pass
// TypeScript's strict check and every test (tests/practice-ts.spec.ts).
export const SOLUTIONS: Record<number, string> = {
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
}
`,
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
}
`,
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
}
`,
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
}
`,
  155: `function reverseWithStack(s: string): string {
  const stack = [...s];
  let out = "";
  while (stack.length) out += stack.pop();
  return out;
}
`,
  156: `function removeAdjacentDuplicates(s: string): string {
  const stack: string[] = [];
  for (const ch of s) {
    if (stack.length && stack[stack.length - 1] === ch) stack.pop();
    else stack.push(ch);
  }
  return stack.join("");
}
`,
  157: `function binaryNumbers(n: number): string[] {
  const out: string[] = [];
  const q = ["1"];
  for (let i = 0; i < n; i++) {
    const item = q.shift()!;
    out.push(item);
    q.push(item + "0", item + "1");
  }
  return out;
}
`,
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
}
`,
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
}
`,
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
}
`,
  161: `function nextGreater(nums: number[]): number[] {
  const out: number[] = new Array(nums.length).fill(-1);
  const waiting: number[] = [];
  nums.forEach((x, i) => {
    while (waiting.length && nums[waiting[waiting.length - 1]] < x) out[waiting.pop()!] = x;
    waiting.push(i);
  });
  return out;
}
`,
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
}
`,
  163: `function simplifyPath(path: string): string {
  const stack = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return "/" + stack.join("/");
}
`,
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
}
`,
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
}
`,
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
}
`,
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
}
`,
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
}
`,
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
}
`,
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
}
`,
};
