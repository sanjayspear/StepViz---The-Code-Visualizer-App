// Practice, TypeScript: Stacks & queues (Q151-Q170). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/stacks-queues.solutions.ts.
import { fromJs } from './shared';
import { STACKS_QUEUES_JS } from '../javascript/stacks-queues';

export const STACKS_QUEUES_TS = fromJs(STACKS_QUEUES_JS, {
  151: `function isBalanced(s: string): boolean {
  // true if every (, [ and { is closed by the right bracket in the right order.
  // Characters that are not brackets do not matter.
  return false;
}

console.log(isBalanced("{[]}"));
`,
  152: `class Stack {
  // A stack kept in an array. pop() and peek() give null when the stack is empty.
  // Declare each field you use, with its type (TypeScript needs this), like: items: number[] = [];
  constructor() {
  }

  push(x: number): void {
  }

  pop(): number | null {
    return null;
  }

  peek(): number | null {
    return null;
  }

  isEmpty(): boolean {
    return false;
  }
}

const s = new Stack();
s.push(1);
s.push(2);
console.log(s.pop(), s.peek());
`,
  153: `class MyQueue {
  // A first-in first-out queue built from two stacks (arrays used only with push() and pop()).
  // Declare each field you use, with its type (TypeScript needs this), like: inbox: number[] = [];
  constructor() {
  }

  push(x: number): void {
  }

  pop(): number {
    // Remove and return the front item.
    return 0;
  }

  peek(): number {
    // The front item.
    return 0;
  }

  empty(): boolean {
    return false;
  }
}

const q = new MyQueue();
q.push(1);
q.push(2);
console.log(q.peek(), q.pop());
`,
  154: `class MyStack {
  // A last-in first-out stack built from a queue (an array used only with push() and shift()).
  // Declare each field you use, with its type (TypeScript needs this), like: queue: number[] = [];
  constructor() {
  }

  push(x: number): void {
  }

  pop(): number {
    // Remove and return the top item.
    return 0;
  }

  top(): number {
    return 0;
  }

  empty(): boolean {
    return false;
  }
}

const s = new MyStack();
s.push(1);
s.push(2);
console.log(s.top(), s.pop());
`,
  155: `function reverseWithStack(s: string): string {
  // Reverse s by pushing its letters on a stack and popping them off.
  return "";
}

console.log(reverseWithStack("hello"));
`,
  156: `function removeAdjacentDuplicates(s: string): string {
  // Remove two equal letters standing side by side, again and again, until none are left.
  return "";
}

console.log(removeAdjacentDuplicates("abbaca"));
`,
  157: `function binaryNumbers(n: number): string[] {
  // The binary forms of 1 to n, as text, using a queue (no toString(2)).
  return [];
}

console.log(binaryNumbers(5));
`,
  158: `class MinStack {
  // A stack that can also tell its smallest item in O(1).
  // Declare each field you use, with its type (TypeScript needs this), like: items: number[] = [];
  constructor() {
  }

  push(x: number): void {
  }

  pop(): void {
  }

  top(): number {
    return 0;
  }

  getMin(): number {
    return 0;
  }
}

const s = new MinStack();
s.push(-2);
s.push(0);
s.push(-3);
console.log(s.getMin());
`,
  159: `function evalPostfix(expr: string): number {
  // Numbers and + - * / separated by spaces, operators after their two numbers.
  // "/" is whole-number division that cuts toward zero (int(a / b)).
  return 0;
}

console.log(evalPostfix("2 3 1 * + 9 -"));
`,
  160: `function infixToPostfix(expr: string): string {
  // Letters, + - * / ^ and brackets, no spaces. Write it in postfix (operators after their operands).
  // * and / come before + and -; ^ comes first and groups right to left.
  return "";
}

console.log(infixToPostfix("(a+b)*c"));
`,
  161: `function nextGreater(nums: number[]): number[] {
  // For each number, the first bigger number to its right, or -1.
  return [];
}

console.log(nextGreater([4, 5, 2, 25]));
`,
  162: `function dailyTemperatures(temps: number[]): number[] {
  // For each day, how many days until a warmer day (0 if none).
  return [];
}

console.log(dailyTemperatures([73, 74, 75, 71, 69, 72, 76, 73]));
`,
  163: `function simplifyPath(path: string): string {
  // A Unix path: "." stays, ".." goes up one folder, extra slashes don't count.
  // Return the shortest form (it starts with "/" and has no "/" at the end).
  return "";
}

console.log(simplifyPath("/a/./b/../c/"));
`,
  164: `function decodeString(s: string): string {
  // k[text] means text repeated k times; brackets can be inside brackets.
  return "";
}

console.log(decodeString("3[a2[c]]"));
`,
  165: `class MyCircularQueue {
  // A queue of fixed size k kept in an array of k places that wraps around.
  // Declare each field you use, with its type (TypeScript needs this), like: data: number[];
  constructor(k: number) {
  }

  enqueue(value: number): boolean {
    // Add at the back; false if the queue is full.
    return false;
  }

  dequeue(): boolean {
    // Remove the front; false if the queue is empty.
    return false;
  }

  front(): number {
    // The front value, or -1 if empty.
    return 0;
  }

  rear(): number {
    // The back value, or -1 if empty.
    return 0;
  }

  isEmpty(): boolean {
    return false;
  }

  isFull(): boolean {
    return false;
  }
}

const q = new MyCircularQueue(3);
console.log(q.enqueue(1), q.front());
`,
  166: `function stockSpan(prices: number[]): number[] {
  // For each day, how many days in a row up to and including it had a price <= that day's price.
  return [];
}

console.log(stockSpan([100, 80, 60, 70, 60, 75, 85]));
`,
  167: `function asteroidCollision(asteroids: number[]): number[] {
  // Positive moves right, negative moves left, size is the absolute value.
  // When two meet, the smaller one explodes (both if equal). What is left, in order?
  return [];
}

console.log(asteroidCollision([10, 2, -5]));
`,
  168: `function largestRectangle(heights: number[]): number {
  // Bars of width 1 with these heights. The area of the largest rectangle inside them.
  return 0;
}

console.log(largestRectangle([2, 1, 5, 6, 2, 3]));
`,
  169: `function calculate(s: string): number {
  // Whole numbers, + and - (also a minus in front of brackets), brackets and spaces.
  return 0;
}

console.log(calculate("(1+(4+5+2)-3)+(6+8)"));
`,
  170: `function longestValidParentheses(s: string): number {
  // The length of the longest part of s made of correctly matched ( and ).
  return 0;
}

console.log(longestValidParentheses(")()())"));
`,
});
