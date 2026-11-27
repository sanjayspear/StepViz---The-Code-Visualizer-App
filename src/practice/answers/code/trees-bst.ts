// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in trees-bst, per language. The explanations are hand-written in ../trees-bst.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  236: {
    code: {
      python: `def inorder(root):
    if root is None:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)


def preorder(root):
    if root is None:
        return []
    return [root.val] + preorder(root.left) + preorder(root.right)


def postorder(root):
    if root is None:
        return []
    return postorder(root.left) + postorder(root.right) + [root.val]`,
      javascript: `function inorder(root) {
  return root ? [...inorder(root.left), root.val, ...inorder(root.right)] : [];
}

function preorder(root) {
  return root ? [root.val, ...preorder(root.left), ...preorder(root.right)] : [];
}

function postorder(root) {
  return root ? [...postorder(root.left), ...postorder(root.right), root.val] : [];
}`,
      java: `static List<Integer> inorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    if (root == null) return out;
    out.addAll(inorder(root.left));
    out.add(root.val);
    out.addAll(inorder(root.right));
    return out;
}

static List<Integer> preorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    if (root == null) return out;
    out.add(root.val);
    out.addAll(preorder(root.left));
    out.addAll(preorder(root.right));
    return out;
}

static List<Integer> postorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    if (root == null) return out;
    out.addAll(postorder(root.left));
    out.addAll(postorder(root.right));
    out.add(root.val);
    return out;
}`,
      cpp: `void walk(TreeNode* n, vector<int>& out, int order) {
    if (n == nullptr) return;
    if (order == 1) out.push_back(n->val);
    walk(n->left, out, order);
    if (order == 0) out.push_back(n->val);
    walk(n->right, out, order);
    if (order == 2) out.push_back(n->val);
}

vector<int> inorder(TreeNode* root) {
    vector<int> out;
    walk(root, out, 0);
    return out;
}

vector<int> preorder(TreeNode* root) {
    vector<int> out;
    walk(root, out, 1);
    return out;
}

vector<int> postorder(TreeNode* root) {
    vector<int> out;
    walk(root, out, 2);
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  237: {
    code: {
      python: `def max_depth(root):
    if root is None:
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
      javascript: `function maxDepth(root) {
  return root ? 1 + Math.max(maxDepth(root.left), maxDepth(root.right)) : 0;
}`,
      java: `static int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
      cpp: `int maxDepth(TreeNode* root) {
    if (root == nullptr) return 0;
    return 1 + max(maxDepth(root->left), maxDepth(root->right));
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  238: {
    code: {
      python: `def min_depth(root):
    if root is None:
        return 0
    if root.left is None:
        return 1 + min_depth(root.right)
    if root.right is None:
        return 1 + min_depth(root.left)
    return 1 + min(min_depth(root.left), min_depth(root.right))`,
      javascript: `function minDepth(root) {
  if (!root) return 0;
  if (!root.left) return 1 + minDepth(root.right);
  if (!root.right) return 1 + minDepth(root.left);
  return 1 + Math.min(minDepth(root.left), minDepth(root.right));
}`,
      java: `static int minDepth(TreeNode root) {
    if (root == null) return 0;
    if (root.left == null) return 1 + minDepth(root.right);
    if (root.right == null) return 1 + minDepth(root.left);
    return 1 + Math.min(minDepth(root.left), minDepth(root.right));
}`,
      cpp: `int minDepth(TreeNode* root) {
    if (root == nullptr) return 0;
    if (root->left == nullptr) return 1 + minDepth(root->right);
    if (root->right == nullptr) return 1 + minDepth(root->left);
    return 1 + min(minDepth(root->left), minDepth(root->right));
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  239: {
    code: {
      python: `def same_tree(p, q):
    if p is None and q is None:
        return True
    if p is None or q is None or p.val != q.val:
        return False
    return same_tree(p.left, q.left) and same_tree(p.right, q.right)`,
      javascript: `function sameTree(p, q) {
  if (!p && !q) return true;
  if (!p || !q || p.val !== q.val) return false;
  return sameTree(p.left, q.left) && sameTree(p.right, q.right);
}`,
      java: `static boolean sameTree(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null || p.val != q.val) return false;
    return sameTree(p.left, q.left) && sameTree(p.right, q.right);
}`,
      cpp: `bool sameTree(TreeNode* p, TreeNode* q) {
    if (p == nullptr || q == nullptr) return p == q;
    return p->val == q->val && sameTree(p->left, q->left) && sameTree(p->right, q->right);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  240: {
    code: {
      python: `def invert_tree(root):
    if root is None:
        return None
    root.left, root.right = invert_tree(root.right), invert_tree(root.left)
    return root`,
      javascript: `function invertTree(root) {
  if (!root) return null;
  [root.left, root.right] = [invertTree(root.right), invertTree(root.left)];
  return root;
}`,
      java: `static TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    TreeNode left = invertTree(root.left);
    root.left = invertTree(root.right);
    root.right = left;
    return root;
}`,
      cpp: `TreeNode* invertTree(TreeNode* root) {
    if (root == nullptr) return root;
    TreeNode* left = invertTree(root->left);
    root->left = invertTree(root->right);
    root->right = left;
    return root;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  241: {
    code: {
      python: `def is_symmetric(root):
    def mirror(a, b):
        if a is None and b is None:
            return True
        if a is None or b is None or a.val != b.val:
            return False
        return mirror(a.left, b.right) and mirror(a.right, b.left)
    return root is None or mirror(root.left, root.right)`,
      javascript: `function isSymmetric(root) {
  const mirror = (a, b) => {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) return false;
    return mirror(a.left, b.right) && mirror(a.right, b.left);
  };
  return !root || mirror(root.left, root.right);
}`,
      java: `static boolean mirror(TreeNode a, TreeNode b) {
    if (a == null && b == null) return true;
    if (a == null || b == null || a.val != b.val) return false;
    return mirror(a.left, b.right) && mirror(a.right, b.left);
}

static boolean isSymmetric(TreeNode root) {
    return root == null || mirror(root.left, root.right);
}`,
      cpp: `bool mirror(TreeNode* a, TreeNode* b) {
    if (a == nullptr || b == nullptr) return a == b;
    return a->val == b->val && mirror(a->left, b->right) && mirror(a->right, b->left);
}

bool isSymmetric(TreeNode* root) {
    return root == nullptr || mirror(root->left, root->right);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  242: {
    code: {
      python: `def count_nodes_leaves(root):
    if root is None:
        return (0, 0)
    if root.left is None and root.right is None:
        return (1, 1)
    a = count_nodes_leaves(root.left)
    b = count_nodes_leaves(root.right)
    return (a[0] + b[0] + 1, a[1] + b[1])`,
      javascript: `function countNodesLeaves(root) {
  if (!root) return [0, 0];
  if (!root.left && !root.right) return [1, 1];
  const a = countNodesLeaves(root.left);
  const b = countNodesLeaves(root.right);
  return [a[0] + b[0] + 1, a[1] + b[1]];
}`,
      java: `static int[] countNodesLeaves(TreeNode root) {
    if (root == null) return new int[] {0, 0};
    if (root.left == null && root.right == null) return new int[] {1, 1};
    int[] a = countNodesLeaves(root.left);
    int[] b = countNodesLeaves(root.right);
    return new int[] {a[0] + b[0] + 1, a[1] + b[1]};
}`,
      cpp: `vector<int> countNodesLeaves(TreeNode* root) {
    vector<int> out = {0, 0};
    if (root == nullptr) return out;
    if (root->left == nullptr && root->right == nullptr) {
        out[0] = 1;
        out[1] = 1;
        return out;
    }
    vector<int> a = countNodesLeaves(root->left);
    vector<int> b = countNodesLeaves(root->right);
    out[0] = a[0] + b[0] + 1;
    out[1] = a[1] + b[1];
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  243: {
    code: {
      python: `def has_path_sum(root, target):
    if root is None:
        return False
    if root.left is None and root.right is None:
        return target == root.val
    rest = target - root.val
    return has_path_sum(root.left, rest) or has_path_sum(root.right, rest)`,
      javascript: `function hasPathSum(root, target) {
  if (!root) return false;
  if (!root.left && !root.right) return target === root.val;
  return hasPathSum(root.left, target - root.val) || hasPathSum(root.right, target - root.val);
}`,
      java: `static boolean hasPathSum(TreeNode root, int target) {
    if (root == null) return false;
    if (root.left == null && root.right == null) return target == root.val;
    return hasPathSum(root.left, target - root.val) || hasPathSum(root.right, target - root.val);
}`,
      cpp: `bool hasPathSum(TreeNode* root, int target) {
    if (root == nullptr) return false;
    if (root->left == nullptr && root->right == nullptr) return root->val == target;
    return hasPathSum(root->left, target - root->val) || hasPathSum(root->right, target - root->val);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  244: {
    code: {
      python: `def binary_tree_paths(root):
    out = []
    def walk(node, path):
        if node is None:
            return
        path = path + "->" + str(node.val) if path else str(node.val)
        if node.left is None and node.right is None:
            out.append(path)
        walk(node.left, path)
        walk(node.right, path)
    walk(root, "")
    return out`,
      javascript: `function binaryTreePaths(root) {
  const out = [];
  const walk = (node, path) => {
    if (!node) return;
    path = path ? path + "->" + node.val : String(node.val);
    if (!node.left && !node.right) out.push(path);
    walk(node.left, path);
    walk(node.right, path);
  };
  walk(root, "");
  return out;
}`,
      java: `static void walk(TreeNode node, String path, List<String> out) {
    if (node == null) return;
    path = path.isEmpty() ? "" + node.val : path + "->" + node.val;
    if (node.left == null && node.right == null) out.add(path);
    walk(node.left, path, out);
    walk(node.right, path, out);
}

static List<String> binaryTreePaths(TreeNode root) {
    List<String> out = new ArrayList<>();
    walk(root, "", out);
    return out;
}`,
      cpp: `void paths(TreeNode* n, string now, vector<string>& out) {
    if (n == nullptr) return;
    string here = now.empty() ? to_string(n->val) : now + "->" + to_string(n->val);
    if (n->left == nullptr && n->right == nullptr) {
        out.push_back(here);
        return;
    }
    paths(n->left, here, out);
    paths(n->right, here, out);
}

vector<string> binaryTreePaths(TreeNode* root) {
    vector<string> out;
    paths(root, "", out);
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  245: {
    code: {
      python: `def diameter(root):
    best = 0
    def height(node):
        nonlocal best
        if node is None:
            return 0
        a, b = height(node.left), height(node.right)
        best = max(best, a + b)
        return 1 + max(a, b)
    height(root)
    return best`,
      javascript: `function diameter(root) {
  let best = 0;
  const height = (node) => {
    if (!node) return 0;
    const a = height(node.left);
    const b = height(node.right);
    best = Math.max(best, a + b);
    return 1 + Math.max(a, b);
  };
  height(root);
  return best;
}`,
      java: `static int best = 0;

static int height(TreeNode node) {
    if (node == null) return 0;
    int a = height(node.left);
    int b = height(node.right);
    best = Math.max(best, a + b);
    return 1 + Math.max(a, b);
}

static int diameter(TreeNode root) {
    best = 0;
    height(root);
    return best;
}`,
      cpp: `int depthOf(TreeNode* n, int& best) {
    if (n == nullptr) return 0;
    int a = depthOf(n->left, best);
    int b = depthOf(n->right, best);
    best = max(best, a + b);
    return 1 + max(a, b);
}

int diameter(TreeNode* root) {
    int best = 0;
    depthOf(root, best);
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  246: {
    code: {
      python: `def is_balanced(root):
    def height(node):
        if node is None:
            return 0
        a, b = height(node.left), height(node.right)
        if a < 0 or b < 0 or abs(a - b) > 1:
            return -1
        return 1 + max(a, b)
    return height(root) >= 0`,
      javascript: `function isBalanced(root) {
  const height = (node) => {
    if (!node) return 0;
    const a = height(node.left);
    const b = height(node.right);
    if (a < 0 || b < 0 || Math.abs(a - b) > 1) return -1;
    return 1 + Math.max(a, b);
  };
  return height(root) >= 0;
}`,
      java: `static int height(TreeNode node) {
    if (node == null) return 0;
    int a = height(node.left);
    int b = height(node.right);
    if (a < 0 || b < 0 || Math.abs(a - b) > 1) return -1;
    return 1 + Math.max(a, b);
}

static boolean isBalanced(TreeNode root) {
    return height(root) >= 0;
}`,
      cpp: `int height(TreeNode* n) {
    if (n == nullptr) return 0;
    return 1 + max(height(n->left), height(n->right));
}

bool isBalanced(TreeNode* root) {
    if (root == nullptr) return true;
    if (abs(height(root->left) - height(root->right)) > 1) return false;
    return isBalanced(root->left) && isBalanced(root->right);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  247: {
    code: {
      python: `def sorted_to_bst(nums):
    def build(lo, hi):
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        return TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi))
    return build(0, len(nums) - 1)`,
      javascript: `function sortedToBst(nums) {
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    return new TreeNode(nums[mid], build(lo, mid - 1), build(mid + 1, hi));
  };
  return build(0, nums.length - 1);
}`,
      java: `static TreeNode build(int[] nums, int lo, int hi) {
    if (lo > hi) return null;
    int mid = (lo + hi) / 2;
    TreeNode node = new TreeNode(nums[mid]);
    node.left = build(nums, lo, mid - 1);
    node.right = build(nums, mid + 1, hi);
    return node;
}

static TreeNode sortedToBst(int[] nums) {
    return build(nums, 0, nums.length - 1);
}`,
      cpp: `TreeNode* make(vector<int>& nums, int lo, int hi) {
    if (lo > hi) return nullptr;
    int mid = (lo + hi) / 2;
    TreeNode* n = new TreeNode(nums[mid]);
    n->left = make(nums, lo, mid - 1);
    n->right = make(nums, mid + 1, hi);
    return n;
}

TreeNode* sortedToBst(vector<int>& nums) {
    return make(nums, 0, nums.size() - 1);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  248: {
    code: {
      python: `def inorder_iterative(root):
    out, stack, node = [], [], root
    while stack or node is not None:
        while node is not None:
            stack.append(node)
            node = node.left
        node = stack.pop()
        out.append(node.val)
        node = node.right
    return out


def preorder_iterative(root):
    out = []
    stack = [root] if root is not None else []
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.right is not None:
            stack.append(node.right)
        if node.left is not None:
            stack.append(node.left)
    return out


def postorder_iterative(root):
    out = []
    stack = [root] if root is not None else []
    while stack:
        node = stack.pop()
        out.append(node.val)
        if node.left is not None:
            stack.append(node.left)
        if node.right is not None:
            stack.append(node.right)
    return out[::-1]`,
      javascript: `function inorderIterative(root) {
  const out = [];
  const stack = [];
  let node = root;
  while (stack.length || node) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    out.push(node.val);
    node = node.right;
  }
  return out;
}

function preorderIterative(root) {
  const out = [];
  const stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop();
    out.push(node.val);
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
  return out;
}

function postorderIterative(root) {
  const out = [];
  const stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop();
    out.push(node.val);
    if (node.left) stack.push(node.left);
    if (node.right) stack.push(node.right);
  }
  return out.reverse();
}`,
      java: `static List<Integer> inorderIterative(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Stack<TreeNode> stack = new Stack<>();
    TreeNode node = root;
    while (!stack.isEmpty() || node != null) {
        while (node != null) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop();
        out.add(node.val);
        node = node.right;
    }
    return out;
}

static List<Integer> preorderIterative(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Stack<TreeNode> stack = new Stack<>();
    if (root != null) stack.push(root);
    while (!stack.isEmpty()) {
        TreeNode node = stack.pop();
        out.add(node.val);
        if (node.right != null) stack.push(node.right);
        if (node.left != null) stack.push(node.left);
    }
    return out;
}

static List<Integer> postorderIterative(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Stack<TreeNode> stack = new Stack<>();
    if (root != null) stack.push(root);
    while (!stack.isEmpty()) {
        TreeNode node = stack.pop();
        out.add(0, node.val);
        if (node.left != null) stack.push(node.left);
        if (node.right != null) stack.push(node.right);
    }
    return out;
}`,
      cpp: `vector<int> inorderIterative(TreeNode* root) {
    vector<int> out;
    vector<TreeNode*> st;
    TreeNode* cur = root;
    while (cur != nullptr || !st.empty()) {
        while (cur != nullptr) {
            st.push_back(cur);
            cur = cur->left;
        }
        cur = st.back();
        st.pop_back();
        out.push_back(cur->val);
        cur = cur->right;
    }
    return out;
}

vector<int> preorderIterative(TreeNode* root) {
    vector<int> out;
    if (root == nullptr) return out;
    vector<TreeNode*> st;
    st.push_back(root);
    while (!st.empty()) {
        TreeNode* n = st.back();
        st.pop_back();
        out.push_back(n->val);
        if (n->right != nullptr) st.push_back(n->right);
        if (n->left != nullptr) st.push_back(n->left);
    }
    return out;
}

vector<int> postorderIterative(TreeNode* root) {
    vector<int> out;
    if (root == nullptr) return out;
    vector<TreeNode*> st;
    st.push_back(root);
    while (!st.empty()) {
        TreeNode* n = st.back();
        st.pop_back();
        out.push_back(n->val);
        if (n->left != nullptr) st.push_back(n->left);
        if (n->right != nullptr) st.push_back(n->right);
    }
    reverse(out.begin(), out.end());
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  249: {
    code: {
      python: `def level_order(root):
    out = []
    level = [root] if root is not None else []
    while level:
        out.append([n.val for n in level])
        level = [c for n in level for c in (n.left, n.right) if c is not None]
    return out`,
      javascript: `function levels(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level);
    level = level.flatMap((n) => [n.left, n.right]).filter((c) => c);
  }
  return out;
}

function levelOrder(root) {
  return levels(root).map((level) => level.map((n) => n.val));
}`,
      java: `static List<List<TreeNode>> levels(TreeNode root) {
    List<List<TreeNode>> out = new ArrayList<>();
    List<TreeNode> level = new ArrayList<>();
    if (root != null) level.add(root);
    while (!level.isEmpty()) {
        out.add(level);
        List<TreeNode> next = new ArrayList<>();
        for (TreeNode n : level) {
            if (n.left != null) next.add(n.left);
            if (n.right != null) next.add(n.right);
        }
        level = next;
    }
    return out;
}

static List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> out = new ArrayList<>();
    for (List<TreeNode> level : levels(root)) {
        List<Integer> values = new ArrayList<>();
        for (TreeNode n : level) values.add(n.val);
        out.add(values);
    }
    return out;
}`,
      cpp: `vector<vector<int>> levels(TreeNode* root) {
    vector<vector<int>> out;
    if (root == nullptr) return out;
    vector<TreeNode*> row;
    row.push_back(root);
    while (!row.empty()) {
        vector<int> values;
        vector<TreeNode*> next;
        for (TreeNode* n : row) {
            values.push_back(n->val);
            if (n->left != nullptr) next.push_back(n->left);
            if (n->right != nullptr) next.push_back(n->right);
        }
        out.push_back(values);
        row = next;
    }
    return out;
}

vector<vector<int>> levelOrder(TreeNode* root) {
    return levels(root);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  250: {
    code: {
      python: `def zigzag_order(root):
    out = []
    level = [root] if root is not None else []
    while level:
        values = [n.val for n in level]
        if len(out) % 2 == 1:
            values.reverse()
        out.append(values)
        level = [c for n in level for c in (n.left, n.right) if c is not None]
    return out`,
      javascript: `function levels(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level);
    level = level.flatMap((n) => [n.left, n.right]).filter((c) => c);
  }
  return out;
}

function zigzagOrder(root) {
  return levels(root).map((level, i) => {
    const values = level.map((n) => n.val);
    return i % 2 === 1 ? values.reverse() : values;
  });
}`,
      java: `static List<List<TreeNode>> levels(TreeNode root) {
    List<List<TreeNode>> out = new ArrayList<>();
    List<TreeNode> level = new ArrayList<>();
    if (root != null) level.add(root);
    while (!level.isEmpty()) {
        out.add(level);
        List<TreeNode> next = new ArrayList<>();
        for (TreeNode n : level) {
            if (n.left != null) next.add(n.left);
            if (n.right != null) next.add(n.right);
        }
        level = next;
    }
    return out;
}

static List<List<Integer>> zigzagOrder(TreeNode root) {
    List<List<Integer>> out = new ArrayList<>();
    for (List<TreeNode> level : levels(root)) {
        List<Integer> values = new ArrayList<>();
        for (TreeNode n : level) {
            if (out.size() % 2 == 1) values.add(0, n.val);
            else values.add(n.val);
        }
        out.add(values);
    }
    return out;
}`,
      cpp: `vector<vector<int>> levels(TreeNode* root) {
    vector<vector<int>> out;
    if (root == nullptr) return out;
    vector<TreeNode*> row;
    row.push_back(root);
    while (!row.empty()) {
        vector<int> values;
        vector<TreeNode*> next;
        for (TreeNode* n : row) {
            values.push_back(n->val);
            if (n->left != nullptr) next.push_back(n->left);
            if (n->right != nullptr) next.push_back(n->right);
        }
        out.push_back(values);
        row = next;
    }
    return out;
}

vector<vector<int>> zigzagOrder(TreeNode* root) {
    vector<vector<int>> out = levels(root);
    for (int i = 1; i < out.size(); i += 2) reverse(out[i].begin(), out[i].end());
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  251: {
    code: {
      python: `def right_side_view(root):
    out = []
    level = [root] if root is not None else []
    while level:
        out.append(level[-1].val)
        level = [c for n in level for c in (n.left, n.right) if c is not None]
    return out`,
      javascript: `function levels(root) {
  const out = [];
  let level = root ? [root] : [];
  while (level.length) {
    out.push(level);
    level = level.flatMap((n) => [n.left, n.right]).filter((c) => c);
  }
  return out;
}

function rightSideView(root) {
  return levels(root).map((level) => level[level.length - 1].val);
}`,
      java: `static List<List<TreeNode>> levels(TreeNode root) {
    List<List<TreeNode>> out = new ArrayList<>();
    List<TreeNode> level = new ArrayList<>();
    if (root != null) level.add(root);
    while (!level.isEmpty()) {
        out.add(level);
        List<TreeNode> next = new ArrayList<>();
        for (TreeNode n : level) {
            if (n.left != null) next.add(n.left);
            if (n.right != null) next.add(n.right);
        }
        level = next;
    }
    return out;
}

static List<Integer> rightSideView(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    for (List<TreeNode> level : levels(root)) out.add(level.get(level.size() - 1).val);
    return out;
}`,
      cpp: `vector<vector<int>> levels(TreeNode* root) {
    vector<vector<int>> out;
    if (root == nullptr) return out;
    vector<TreeNode*> row;
    row.push_back(root);
    while (!row.empty()) {
        vector<int> values;
        vector<TreeNode*> next;
        for (TreeNode* n : row) {
            values.push_back(n->val);
            if (n->left != nullptr) next.push_back(n->left);
            if (n->right != nullptr) next.push_back(n->right);
        }
        out.push_back(values);
        row = next;
    }
    return out;
}

vector<int> rightSideView(TreeNode* root) {
    vector<vector<int>> rows = levels(root);
    vector<int> out;
    for (int i = 0; i < rows.size(); i++) out.push_back(rows[i].back());
    return out;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  252: {
    code: {
      python: `def lowest_common_ancestor(root, p, q):
    if root is None or root.val == p or root.val == q:
        return root
    left = lowest_common_ancestor(root.left, p, q)
    right = lowest_common_ancestor(root.right, p, q)
    if left is not None and right is not None:
        return root
    return left if left is not None else right`,
      javascript: `function lowestCommonAncestor(root, p, q) {
  if (!root || root.val === p || root.val === q) return root;
  const left = lowestCommonAncestor(root.left, p, q);
  const right = lowestCommonAncestor(root.right, p, q);
  if (left && right) return root;
  return left ? left : right;
}`,
      java: `static TreeNode lowestCommonAncestor(TreeNode root, int p, int q) {
    if (root == null || root.val == p || root.val == q) return root;
    TreeNode left = lowestCommonAncestor(root.left, p, q);
    TreeNode right = lowestCommonAncestor(root.right, p, q);
    if (left != null && right != null) return root;
    return left != null ? left : right;
}`,
      cpp: `TreeNode* lowestCommonAncestor(TreeNode* root, int p, int q) {
    if (root == nullptr || root->val == p || root->val == q) return root;
    TreeNode* a = lowestCommonAncestor(root->left, p, q);
    TreeNode* b = lowestCommonAncestor(root->right, p, q);
    if (a != nullptr && b != nullptr) return root;
    return a != nullptr ? a : b;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  253: {
    code: {
      python: `def lca_bst(root, p, q):
    node = root
    while node is not None:
        if p < node.val and q < node.val:
            node = node.left
        elif p > node.val and q > node.val:
            node = node.right
        else:
            return node`,
      javascript: `function lcaBst(root, p, q) {
  let node = root;
  while (node) {
    if (p < node.val && q < node.val) node = node.left;
    else if (p > node.val && q > node.val) node = node.right;
    else return node;
  }
  return null;
}`,
      java: `static TreeNode lcaBst(TreeNode root, int p, int q) {
    TreeNode node = root;
    while (node != null) {
        if (p < node.val && q < node.val) node = node.left;
        else if (p > node.val && q > node.val) node = node.right;
        else return node;
    }
    return null;
}`,
      cpp: `TreeNode* lcaBst(TreeNode* root, int p, int q) {
    TreeNode* n = root;
    while (n != nullptr) {
        if (p < n->val && q < n->val) n = n->left;
        else if (p > n->val && q > n->val) n = n->right;
        else return n;
    }
    return nullptr;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  254: {
    code: {
      python: `def is_valid_bst(root):
    def ok(node, low, high):
        if node is None:
            return True
        if not (low < node.val < high):
            return False
        return ok(node.left, low, node.val) and ok(node.right, node.val, high)
    return ok(root, float("-inf"), float("inf"))`,
      javascript: `function isValidBst(root) {
  const ok = (node, low, high) => {
    if (!node) return true;
    if (!(low < node.val && node.val < high)) return false;
    return ok(node.left, low, node.val) && ok(node.right, node.val, high);
  };
  return ok(root, -Infinity, Infinity);
}`,
      java: `static boolean ok(TreeNode node, long low, long high) {
    if (node == null) return true;
    if (node.val <= low || node.val >= high) return false;
    return ok(node.left, low, node.val) && ok(node.right, node.val, high);
}

static boolean isValidBst(TreeNode root) {
    return ok(root, Long.MIN_VALUE, Long.MAX_VALUE);
}`,
      cpp: `bool fits(TreeNode* n, long long low, long long high) {
    if (n == nullptr) return true;
    if (n->val <= low || n->val >= high) return false;
    return fits(n->left, low, n->val) && fits(n->right, n->val, high);
}

bool isValidBst(TreeNode* root) {
    return fits(root, LLONG_MIN, LLONG_MAX);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  255: {
    code: {
      python: `def insert_bst(root, val):
    if root is None:
        return TreeNode(val)
    if val < root.val:
        root.left = insert_bst(root.left, val)
    else:
        root.right = insert_bst(root.right, val)
    return root


def delete_bst(root, key):
    if root is None:
        return None
    if key < root.val:
        root.left = delete_bst(root.left, key)
    elif key > root.val:
        root.right = delete_bst(root.right, key)
    else:
        if root.left is None:
            return root.right
        if root.right is None:
            return root.left
        smallest = root.right
        while smallest.left is not None:
            smallest = smallest.left
        root.val = smallest.val
        root.right = delete_bst(root.right, smallest.val)
    return root`,
      javascript: `function insertBst(root, val) {
  if (!root) return new TreeNode(val);
  if (val < root.val) root.left = insertBst(root.left, val);
  else root.right = insertBst(root.right, val);
  return root;
}

function deleteBst(root, key) {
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
      java: `static TreeNode insertBst(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) root.left = insertBst(root.left, val);
    else root.right = insertBst(root.right, val);
    return root;
}

static TreeNode deleteBst(TreeNode root, int key) {
    if (root == null) return null;
    if (key < root.val) root.left = deleteBst(root.left, key);
    else if (key > root.val) root.right = deleteBst(root.right, key);
    else {
        if (root.left == null) return root.right;
        if (root.right == null) return root.left;
        TreeNode smallest = root.right;
        while (smallest.left != null) smallest = smallest.left;
        root.val = smallest.val;
        root.right = deleteBst(root.right, smallest.val);
    }
    return root;
}`,
      cpp: `TreeNode* insertBst(TreeNode* root, int val) {
    if (root == nullptr) return new TreeNode(val);
    if (val < root->val) root->left = insertBst(root->left, val);
    else root->right = insertBst(root->right, val);
    return root;
}

TreeNode* deleteBst(TreeNode* root, int key) {
    if (root == nullptr) return root;
    if (key < root->val) {
        root->left = deleteBst(root->left, key);
        return root;
    }
    if (key > root->val) {
        root->right = deleteBst(root->right, key);
        return root;
    }
    if (root->left == nullptr) return root->right;
    if (root->right == nullptr) return root->left;
    TreeNode* next = root->right;
    while (next->left != nullptr) next = next->left;
    root->val = next->val;
    root->right = deleteBst(root->right, next->val);
    return root;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  256: {
    code: {
      python: `def kth_smallest(root, k):
    stack, node = [], root
    while True:
        while node is not None:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right`,
      javascript: `function kthSmallest(root, k) {
  const stack = [];
  let node = root;
  while (true) {
    while (node) {
      stack.push(node);
      node = node.left;
    }
    node = stack.pop();
    if (--k === 0) return node.val;
    node = node.right;
  }
}`,
      java: `static int kthSmallest(TreeNode root, int k) {
    Stack<TreeNode> stack = new Stack<>();
    TreeNode node = root;
    while (true) {
        while (node != null) {
            stack.push(node);
            node = node.left;
        }
        node = stack.pop();
        k--;
        if (k == 0) return node.val;
        node = node.right;
    }
}`,
      cpp: `void walk(TreeNode* n, vector<int>& out) {
    if (n == nullptr) return;
    walk(n->left, out);
    out.push_back(n->val);
    walk(n->right, out);
}

int kthSmallest(TreeNode* root, int k) {
    vector<int> out;
    walk(root, out);
    return out[k - 1];
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  257: {
    code: {
      python: `def tree_from_orders(preorder, inorder):
    where = {v: i for i, v in enumerate(inorder)}
    nxt = 0
    def build(lo, hi):
        nonlocal nxt
        if lo > hi:
            return None
        val = preorder[nxt]
        nxt += 1
        node = TreeNode(val)
        mid = where[val]
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node
    return build(0, len(inorder) - 1)`,
      javascript: `function treeFromOrders(preorder, inorder) {
  const where = new Map(inorder.map((v, i) => [v, i]));
  let next = 0;
  const build = (lo, hi) => {
    if (lo > hi) return null;
    const val = preorder[next++];
    const node = new TreeNode(val);
    const mid = where.get(val);
    node.left = build(lo, mid - 1);
    node.right = build(mid + 1, hi);
    return node;
  };
  return build(0, inorder.length - 1);
}`,
      java: `static int next = 0;

static TreeNode build(int[] preorder, Map<Integer, Integer> where, int lo, int hi) {
    if (lo > hi) return null;
    int val = preorder[next];
    next++;
    TreeNode node = new TreeNode(val);
    int mid = where.get(val);
    node.left = build(preorder, where, lo, mid - 1);
    node.right = build(preorder, where, mid + 1, hi);
    return node;
}

static TreeNode treeFromOrders(int[] preorder, int[] inorder) {
    Map<Integer, Integer> where = new HashMap<>();
    for (int i = 0; i < inorder.length; i++) where.put(inorder[i], i);
    next = 0;
    return build(preorder, where, 0, inorder.length - 1);
}`,
      cpp: `TreeNode* make(vector<int>& pre, int& at, vector<int>& in, int lo, int hi) {
    if (lo > hi) return nullptr;
    int v = pre[at];
    at++;
    int mid = lo;
    while (in[mid] != v) mid++;
    TreeNode* n = new TreeNode(v);
    n->left = make(pre, at, in, lo, mid - 1);
    n->right = make(pre, at, in, mid + 1, hi);
    return n;
}

TreeNode* treeFromOrders(vector<int>& preorder, vector<int>& inorder) {
    int at = 0;
    return make(preorder, at, inorder, 0, inorder.size() - 1);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  258: {
    code: {
      python: `def flatten(root):
    node = root
    while node is not None:
        if node.left is not None:
            last = node.left
            while last.right is not None:
                last = last.right
            last.right = node.right
            node.right = node.left
            node.left = None
        node = node.right`,
      javascript: `function flatten(root) {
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
      java: `static void flatten(TreeNode root) {
    TreeNode node = root;
    while (node != null) {
        if (node.left != null) {
            TreeNode last = node.left;
            while (last.right != null) last = last.right;
            last.right = node.right;
            node.right = node.left;
            node.left = null;
        }
        node = node.right;
    }
}`,
      cpp: `void flatten(TreeNode* root) {
    TreeNode* n = root;
    while (n != nullptr) {
        if (n->left != nullptr) {
            TreeNode* last = n->left;
            while (last->right != nullptr) last = last->right;
            last->right = n->right;
            n->right = n->left;
            n->left = nullptr;
        }
        n = n->right;
    }
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  259: {
    code: {
      python: `def serialize(root):
    parts = []
    def walk(node):
        if node is None:
            parts.append("#")
            return
        parts.append(str(node.val))
        walk(node.left)
        walk(node.right)
    walk(root)
    return ",".join(parts)


def deserialize(text):
    values = iter(text.split(","))
    def build():
        v = next(values)
        if v == "#":
            return None
        node = TreeNode(int(v))
        node.left = build()
        node.right = build()
        return node
    return build()`,
      javascript: `function serialize(root) {
  const parts = [];
  const walk = (node) => {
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

function deserialize(text) {
  const values = text.split(",");
  let i = 0;
  const build = () => {
    const v = values[i++];
    if (v === "#") return null;
    const node = new TreeNode(Number(v));
    node.left = build();
    node.right = build();
    return node;
  };
  return build();
}`,
      java: `static void write(TreeNode node, List<String> parts) {
    if (node == null) {
        parts.add("#");
        return;
    }
    parts.add("" + node.val);
    write(node.left, parts);
    write(node.right, parts);
}

static String serialize(TreeNode root) {
    List<String> parts = new ArrayList<>();
    write(root, parts);
    return String.join(",", parts);
}

static int at = 0;

static TreeNode read(String[] values) {
    String v = values[at];
    at++;
    if (v.equals("#")) return null;
    TreeNode node = new TreeNode(Integer.parseInt(v));
    node.left = read(values);
    node.right = read(values);
    return node;
}

static TreeNode deserialize(String text) {
    at = 0;
    return read(text.split(","));
}`,
      cpp: `string serialize(TreeNode* root) {
    if (root == nullptr) return "#";
    return to_string(root->val) + "," + serialize(root->left) + "," + serialize(root->right);
}

TreeNode* readTree(vector<string>& parts, int& at) {
    string p = parts[at];
    at++;
    if (p == "#") return nullptr;
    TreeNode* n = new TreeNode(stoi(p));
    n->left = readTree(parts, at);
    n->right = readTree(parts, at);
    return n;
}

TreeNode* deserialize(string text) {
    vector<string> parts;
    string word = "";
    for (char c : text) {
        if (c == ',') {
            parts.push_back(word);
            word = "";
        } else {
            word += c;
        }
    }
    parts.push_back(word);
    int at = 0;
    return readTree(parts, at);
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
  260: {
    code: {
      python: `def max_path_sum(root):
    best = float("-inf")
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        a = max(gain(node.left), 0)
        b = max(gain(node.right), 0)
        best = max(best, node.val + a + b)
        return node.val + max(a, b)
    gain(root)
    return best`,
      javascript: `function maxPathSum(root) {
  let best = -Infinity;
  const gain = (node) => {
    if (!node) return 0;
    const a = Math.max(gain(node.left), 0);
    const b = Math.max(gain(node.right), 0);
    best = Math.max(best, node.val + a + b);
    return node.val + Math.max(a, b);
  };
  gain(root);
  return best;
}`,
      java: `static int best;

static int gain(TreeNode node) {
    if (node == null) return 0;
    int a = Math.max(gain(node.left), 0);
    int b = Math.max(gain(node.right), 0);
    best = Math.max(best, node.val + a + b);
    return node.val + Math.max(a, b);
}

static int maxPathSum(TreeNode root) {
    best = Integer.MIN_VALUE;
    gain(root);
    return best;
}`,
      cpp: `int gain(TreeNode* n, int& best) {
    if (n == nullptr) return 0;
    int a = max(0, gain(n->left, best));
    int b = max(0, gain(n->right, best));
    best = max(best, n->val + a + b);
    return n->val + max(a, b);
}

int maxPathSum(TreeNode* root) {
    int best = INT_MIN;
    gain(root, best);
    return best;
}`,
    },
    includes: {
      cpp: ["#include <climits>"],
    },
  },
};
