// Practice, TypeScript: Trees & BST (Q236-Q260). Everything but the starter comes from the JavaScript content
// (same tests, hints and rules); the starter is the JavaScript one with types, checked by the real
// TypeScript compiler (strict). Reference solutions in tests/practice/ts/trees-bst.solutions.ts.
import { fromJs } from './shared';
import { TREES_BST_JS } from '../javascript/trees-bst';

export const TREES_BST_TS = fromJs(TREES_BST_JS, {
  236: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function inorder(root: TreeNode | null): number[] {
  // Left subtree, then the node, then the right subtree, recursively. An array of values.
  return [];
}

function preorder(root: TreeNode | null): number[] {
  // The node first, then left, then right.
  return [];
}

function postorder(root: TreeNode | null): number[] {
  // Left, then right, then the node last.
  return [];
}

const root = buildTree([1, 2, 3]);
console.log(inorder(root), preorder(root), postorder(root));
`,
  237: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function maxDepth(root: TreeNode | null): number {
  // How many nodes are on the longest path from the root down to a leaf (0 for an empty tree)?
  return 0;
}

console.log(maxDepth(buildTree([3, 9, 20, null, null, 15, 7])));
`,
  238: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function minDepth(root: TreeNode | null): number {
  // How many nodes are on the shortest path from the root down to a leaf (0 for an empty tree)?
  return 0;
}

console.log(minDepth(buildTree([3, 9, 20, null, null, 15, 7])));
`,
  239: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function sameTree(p: TreeNode | null, q: TreeNode | null): boolean {
  // true if both trees have the same shape and the same values.
  return false;
}

console.log(sameTree(buildTree([1, 2, 3]), buildTree([1, 2, 3])));
`,
  240: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function invertTree(root: TreeNode | null): TreeNode | null {
  // Swap the left and right child of every node (a mirror image). Return the root.
  return null;
}

const root = invertTree(buildTree([2, 1, 3]));
console.log(root && root.left ? root.left.val : null);
`,
  241: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function isSymmetric(root: TreeNode | null): boolean {
  // true if the tree is a mirror image of itself around its centre.
  return false;
}

console.log(isSymmetric(buildTree([1, 2, 2, 3, 4, 4, 3])));
`,
  242: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function countNodesLeaves(root: TreeNode | null): number[] {
  // [how many nodes, how many leaves]; a leaf is a node with no children.
  return [];
}

console.log(countNodesLeaves(buildTree([1, 2, 3, 4, 5])));
`,
  243: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function hasPathSum(root: TreeNode | null, target: number): boolean {
  // true if some path from the root down to a leaf adds up to target.
  return false;
}

console.log(hasPathSum(buildTree([5, 4, 8, 11, null, 13, 4, 7, 2, null, null, null, 1]), 22));
`,
  244: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function binaryTreePaths(root: TreeNode | null): string[] {
  // Every path from the root to a leaf, written like "1->2->5".
  return [];
}

console.log(binaryTreePaths(buildTree([1, 2, 3, null, 5])));
`,
  245: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function diameter(root: TreeNode | null): number {
  // The number of edges on the longest path between any two nodes (0 for 0 or 1 node).
  return 0;
}

console.log(diameter(buildTree([1, 2, 3, 4, 5])));
`,
  246: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function isBalanced(root: TreeNode | null): boolean {
  // true if, at every node, the heights of the two subtrees differ by at most 1.
  return false;
}

console.log(isBalanced(buildTree([3, 9, 20, null, null, 15, 7])));
`,
  247: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function sortedToBst(nums: number[]): TreeNode | null {
  // nums is sorted (all different). A height-balanced binary search tree holding them; return its root.
  return null;
}

const root = sortedToBst([-10, -3, 0, 5, 9]);
console.log(root ? root.val : null);
`,
  248: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function inorderIterative(root: TreeNode | null): number[] {
  // The three traversals again, with a loop and a stack instead of recursion.
  return [];
}

function preorderIterative(root: TreeNode | null): number[] {

  return [];
}

function postorderIterative(root: TreeNode | null): number[] {

  return [];
}

const root = buildTree([1, 2, 3]);
console.log(inorderIterative(root), preorderIterative(root), postorderIterative(root));
`,
  249: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function levelOrder(root: TreeNode | null): number[][] {
  // The values level by level, left to right: an array of arrays.
  return [];
}

console.log(levelOrder(buildTree([3, 9, 20, null, null, 15, 7])));
`,
  250: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function zigzagOrder(root: TreeNode | null): number[][] {
  // Level by level, left to right on the first level, right to left on the next, and so on.
  return [];
}

console.log(zigzagOrder(buildTree([3, 9, 20, null, null, 15, 7])));
`,
  251: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function rightSideView(root: TreeNode | null): number[] {
  // Standing on the right of the tree: the value you see on each level, top to bottom.
  return [];
}

console.log(rightSideView(buildTree([1, 2, 3, null, 5, null, 4])));
`,
  252: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function lowestCommonAncestor(root: TreeNode | null, p: number, q: number): TreeNode | null {
  // p and q are values in the tree (all values are different). Return the lowest node
  // that has both below it (a node counts as below itself).
  return null;
}

const root = buildTree([3, 5, 1, 6, 2, 0, 8, null, null, 7, 4]);
const node = lowestCommonAncestor(root, 5, 1);
console.log(node ? node.val : null);
`,
  253: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function lcaBst(root: TreeNode | null, p: number, q: number): TreeNode | null {
  // root is a binary search tree; p and q are values in it. Return the lowest common ancestor node.
  return null;
}

const root = buildTree([6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]);
const node = lcaBst(root, 2, 8);
console.log(node ? node.val : null);
`,
  254: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function isValidBst(root: TreeNode | null): boolean {
  // true if every node is bigger than everything in its left subtree and
  // smaller than everything in its right subtree.
  return false;
}

console.log(isValidBst(buildTree([2, 1, 3])));
`,
  255: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function insertBst(root: TreeNode | null, val: number): TreeNode | null {
  // Put val into the BST (it is not there yet). Return the root.
  return null;
}

function deleteBst(root: TreeNode | null, key: number): TreeNode | null {
  // Remove key from the BST if it is there. Return the root.
  return null;
}

let root = insertBst(buildTree([4, 2, 7, 1, 3]), 5);
root = deleteBst(root, 2);
console.log(root ? root.val : null);
`,
  256: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function kthSmallest(root: TreeNode | null, k: number): number {
  // root is a BST. The kth smallest value (k = 1 is the smallest).
  return 0;
}

console.log(kthSmallest(buildTree([3, 1, 4, null, 2]), 1));
`,
  257: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function treeFromOrders(preorder: number[], inorder: number[]): TreeNode | null {
  // Rebuild the tree (all values are different) from its preorder and inorder arrays. Return the root.
  return null;
}

const root = treeFromOrders([3, 9, 20, 15, 7], [9, 3, 15, 20, 7]);
console.log(root ? root.val : null);
`,
  258: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function flatten(root: TreeNode | null): void {
  // Change the tree itself into a chain along right children, in preorder; every left child becomes null.
}

const root = buildTree([1, 2, 5, 3, 4, null, 6]);
flatten(root);
console.log(root && root.right ? root.right.val : null);
`,
  259: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function serialize(root: TreeNode | null): string {
  // Turn the tree into a piece of text (any format you like).
  return "";
}

function deserialize(text: string): TreeNode | null {
  // Rebuild the tree from that text; return its root.
  return null;
}

const root = buildTree([1, 2, 3, null, null, 4, 5]);
const text = serialize(root);
console.log(text);
console.log(deserialize(text) != null);
`,
  260: `class TreeNode {
  val: number;
  left: TreeNode | null;
  right: TreeNode | null;
  constructor(val: number = 0, left: TreeNode | null = null, right: TreeNode | null = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

function buildTree(values: (number | null)[]): TreeNode | null {
  // A tree from a level-order array, null for a missing child: [3, 9, 20, null, null, 15, 7]
  if (values.length === 0 || values[0] === null) return null;
  const root = new TreeNode(values[0]);
  const queue: TreeNode[] = [root];
  let i = 1;
  while (queue.length && i < values.length) {
    const node = queue.shift()!;
    const left = values[i];
    if (left !== null) queue.push((node.left = new TreeNode(left)));
    i++;
    const right = i < values.length ? values[i] : null;
    if (right !== null) queue.push((node.right = new TreeNode(right)));
    i++;
  }
  return root;
}

function maxPathSum(root: TreeNode | null): number {
  // The largest sum of values along any path between two nodes (at least one node; values may be negative).
  return 0;
}

console.log(maxPathSum(buildTree([-10, 9, 20, null, null, 15, 7])));
`,
});
