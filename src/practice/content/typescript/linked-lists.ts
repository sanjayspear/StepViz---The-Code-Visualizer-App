// Practice, TypeScript: Linked lists (Q216-Q235). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/linked-lists.solutions.ts.
import { fromJs } from './shared';
import { LINKED_LISTS_JS } from '../javascript/linked-lists';

export const LINKED_LISTS_TS = fromJs(LINKED_LISTS_JS, {
  216: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

class LinkedList {
  head: ListNode | null = null;

  addFirst(x: number): void {
    // Put x at the front.
  }

  addLast(x: number): void {
    // Put x at the end.
  }

  delete(x: number): boolean {
    // Remove the first node holding x. true if one was removed, false if x is not there.
    return false;
  }

  size(): number {
    return 0;
  }

  toText(): string {
    // The values joined by " -> ", like "0 -> 1 -> 2" ("" when empty). console.log() it to see the list.
    return "";
  }
}

const lst = new LinkedList();
lst.addLast(1);
lst.addLast(2);
lst.addFirst(0);
console.log(lst.toText());
`,
  217: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function reverseIterative(head: ListNode | null): ListNode | null {
  // Reverse the list with a loop; return the new head.
  return null;
}

function reverseRecursive(head: ListNode | null): ListNode | null {
  // Reverse the list with recursion; return the new head.
  return null;
}

console.log(toList(reverseIterative(build([1, 2, 3]))));
console.log(toList(reverseRecursive(build([1, 2, 3]))));
`,
  218: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function middleNode(head: ListNode | null): ListNode | null {
  // The middle node in one pass (the second middle one when there are two).
  return null;
}

console.log(toList(middleNode(build([1, 2, 3, 4, 5]))));
`,
  219: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function hasCycle(head: ListNode | null): boolean {
  // true if following next from head ever comes back to a node already visited.
  return false;
}

const head = build([3, 2, 0, -4])!;
let last = head;
while (last.next !== null) last = last.next;
last.next = head.next; // -4 links back to 2
console.log(hasCycle(head));
`,
  220: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function mergeTwo(a: ListNode | null, b: ListNode | null): ListNode | null {
  // a and b are sorted. One sorted list made of their nodes; return its head.
  return null;
}

console.log(toList(mergeTwo(build([1, 2, 4]), build([1, 3, 4]))));
`,
  221: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function deleteDuplicates(head: ListNode | null): ListNode | null {
  // The list is sorted. Keep each value once; return the head.
  return null;
}

console.log(toList(deleteDuplicates(build([1, 1, 2, 3, 3]))));
`,
  222: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function isPalindromeList(head: ListNode | null): boolean {
  // true if the values read the same forwards and backwards.
  return false;
}

console.log(isPalindromeList(build([1, 2, 2, 1])));
`,
  223: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function getIntersection(a: ListNode | null, b: ListNode | null): ListNode | null {
  // The first node that both lists share (the same node, not just the same value), or null.
  return null;
}

const common = build([8, 9, 10]);
const a = new ListNode(4, new ListNode(1, common));
const b = new ListNode(5, new ListNode(6, new ListNode(2, common)));
console.log(getIntersection(a, b) === common); // true when it finds the shared node
`,
  224: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function detectCycleStart(head: ListNode | null): ListNode | null {
  // The node where the cycle begins, or null if there is no cycle.
  return null;
}

const head = build([3, 2, 0, -4])!;
let last = head;
while (last.next !== null) last = last.next;
last.next = head.next; // -4 links back to 2
console.log(detectCycleStart(head) === head.next); // true when it finds the node holding 2
`,
  225: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function removeNthFromEnd(head: ListNode | null, n: number): ListNode | null {
  // Remove the nth node counting from the end (n = 1 is the last), in one pass. Return the head.
  return null;
}

console.log(toList(removeNthFromEnd(build([1, 2, 3, 4, 5]), 2)));
`,
  226: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function addTwoNumbers(a: ListNode | null, b: ListNode | null): ListNode | null {
  // Each list holds a number's digits, ones digit first. Return their sum the same way.
  return null;
}

console.log(toList(addTwoNumbers(build([2, 4, 3]), build([5, 6, 4]))));
`,
  227: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function reorderList(head: ListNode | null): void {
  // Change the list itself to first, last, second, second-last, ... (return nothing).
}

const head = build([1, 2, 3, 4, 5]);
reorderList(head);
console.log(toList(head));
`,
  228: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function rotateRight(head: ListNode | null, k: number): ListNode | null {
  // Move the last k nodes to the front (k may be bigger than the length). Return the head.
  return null;
}

console.log(toList(rotateRight(build([1, 2, 3, 4, 5]), 2)));
`,
  229: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function swapPairs(head: ListNode | null): ListNode | null {
  // Swap every two neighbouring nodes (move the nodes, not just their values). Return the head.
  return null;
}

console.log(toList(swapPairs(build([1, 2, 3, 4]))));
`,
  230: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function oddEvenList(head: ListNode | null): ListNode | null {
  // Nodes at positions 1, 3, 5, ... first, then positions 2, 4, 6, ... (each group keeps its order).
  return null;
}

console.log(toList(oddEvenList(build([1, 2, 3, 4, 5]))));
`,
  231: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function partitionList(head: ListNode | null, x: number): ListNode | null {
  // Nodes with values less than x first, then the rest; each group keeps its order.
  return null;
}

console.log(toList(partitionList(build([1, 4, 3, 2, 5, 2]), 3)));
`,
  232: `class Node {
  val: number;
  next: Node | null;
  random: Node | null;
  constructor(val: number, next: Node | null = null, random: Node | null = null) {
    this.val = val;
    this.next = next;
    this.random = random;
  }
}

function copyRandomList(head: Node | null): Node | null {
  // A deep copy: brand-new nodes whose next and random links point inside the copy.
  return null;
}

const a = new Node(7);
const b = new Node(13);
const c = new Node(11);
a.next = b;
b.next = c;
b.random = a;
c.random = a;
const copy = copyRandomList(a);
console.log(copy != null && copy !== a); // true when it makes new nodes
`,
  233: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function sortList(head: ListNode | null): ListNode | null {
  // Sort the list in O(n log n) by moving nodes (no sort()). Return the head.
  return null;
}

console.log(toList(sortList(build([4, 2, 1, 3]))));
`,
  234: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function reverseKGroup(head: ListNode | null, k: number): ListNode | null {
  // Reverse each group of k nodes; a last group shorter than k stays as it is. Return the head.
  return null;
}

console.log(toList(reverseKGroup(build([1, 2, 3, 4, 5]), 2)));
`,
  235: `class ListNode {
  val: number;
  next: ListNode | null;
  constructor(val: number = 0, next: ListNode | null = null) {
    this.val = val;
    this.next = next;
  }
}

function build(values: number[]): ListNode | null {
  // A linked list holding these values, in order.
  let head = null;
  for (let i = values.length - 1; i >= 0; i--) head = new ListNode(values[i], head);
  return head;
}

function toList(head: ListNode | null): number[] {
  // The values of a linked list, as an array (to print it).
  const out = [];
  for (let node = head; node != null; node = node.next) out.push(node.val);
  return out;
}

function mergeKLists(lists: (ListNode | null)[]): ListNode | null {
  // lists holds the heads of sorted linked lists (some may be null). One sorted list of all the nodes.
  return null;
}

console.log(toList(mergeKLists([build([1, 4, 5]), build([1, 3, 4]), build([2, 6])])));
`,
});
