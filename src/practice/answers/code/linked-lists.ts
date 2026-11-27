// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in linked-lists, per language. The explanations are hand-written in ../linked-lists.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  216: {
    code: {
      python: `class LinkedList:
    def __init__(self):
        self.head = None

    def add_first(self, x):
        self.head = ListNode(x, self.head)

    def add_last(self, x):
        if self.head is None:
            self.head = ListNode(x)
            return
        n = self.head
        while n.next is not None:
            n = n.next
        n.next = ListNode(x)

    def delete(self, x):
        if self.head is None:
            return False
        if self.head.val == x:
            self.head = self.head.next
            return True
        n = self.head
        while n.next is not None:
            if n.next.val == x:
                n.next = n.next.next
                return True
            n = n.next
        return False

    def size(self):
        count, n = 0, self.head
        while n is not None:
            count += 1
            n = n.next
        return count

    def to_text(self):
        parts, n = [], self.head
        while n is not None:
            parts.append(str(n.val))
            n = n.next
        return " -> ".join(parts)`,
      javascript: `class LinkedList {
  constructor() {
    this.head = null;
  }

  addFirst(x) {
    this.head = new ListNode(x, this.head);
  }

  addLast(x) {
    if (this.head === null) {
      this.head = new ListNode(x);
      return;
    }
    let n = this.head;
    while (n.next !== null) n = n.next;
    n.next = new ListNode(x);
  }

  delete(x) {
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

  size() {
    let count = 0;
    for (let n = this.head; n !== null; n = n.next) count++;
    return count;
  }

  toText() {
    const parts = [];
    for (let n = this.head; n !== null; n = n.next) parts.push(n.val);
    return parts.join(" -> ");
  }
}`,
      java: `class MyLinkedList {
    ListNode head;

    MyLinkedList() {
    }

    void addFirst(int x) {
        ListNode node = new ListNode(x);
        node.next = head;
        head = node;
    }

    void addLast(int x) {
        if (head == null) {
            head = new ListNode(x);
            return;
        }
        ListNode n = head;
        while (n.next != null) n = n.next;
        n.next = new ListNode(x);
    }

    boolean delete(int x) {
        if (head == null) return false;
        if (head.val == x) {
            head = head.next;
            return true;
        }
        for (ListNode n = head; n.next != null; n = n.next) {
            if (n.next.val == x) {
                n.next = n.next.next;
                return true;
            }
        }
        return false;
    }

    int size() {
        int count = 0;
        for (ListNode n = head; n != null; n = n.next) count++;
        return count;
    }

    String toText() {
        String out = "";
        for (ListNode n = head; n != null; n = n.next) out += (out.isEmpty() ? "" : " -> ") + n.val;
        return out;
    }
}`,
      cpp: `class LinkedList {
public:
    ListNode* head = nullptr;

    LinkedList() {
    }

    void addFirst(int x) {
        ListNode* node = new ListNode(x);
        node->next = head;
        head = node;
    }

    void addLast(int x) {
        ListNode* node = new ListNode(x);
        if (head == nullptr) {
            head = node;
            return;
        }
        ListNode* cur = head;
        while (cur->next != nullptr) cur = cur->next;
        cur->next = node;
    }

    bool remove(int x) {
        if (head == nullptr) return false;
        if (head->val == x) {
            head = head->next;
            return true;
        }
        for (ListNode* cur = head; cur->next != nullptr; cur = cur->next) {
            if (cur->next->val == x) {
                cur->next = cur->next->next;
                return true;
            }
        }
        return false;
    }

    int size() {
        int n = 0;
        for (ListNode* cur = head; cur != nullptr; cur = cur->next) n++;
        return n;
    }

    string toText() {
        string out = "";
        for (ListNode* cur = head; cur != nullptr; cur = cur->next) {
            if (!out.empty()) out += " -> ";
            out += to_string(cur->val);
        }
        return out;
    }
};`,
    },
    includes: {
      java: ["import java.util.*;"],
      cpp: ["#include <vector>"],
    },
  },
  217: {
    code: {
      python: `def reverse_iterative(head):
    prev = None
    while head is not None:
        nxt = head.next
        head.next = prev
        prev = head
        head = nxt
    return prev


def reverse_recursive(head):
    if head is None or head.next is None:
        return head
    new_head = reverse_recursive(head.next)
    head.next.next = head
    head.next = None
    return new_head`,
      javascript: `function reverseIterative(head) {
  let prev = null;
  while (head !== null) {
    const next = head.next;
    head.next = prev;
    prev = head;
    head = next;
  }
  return prev;
}

function reverseRecursive(head) {
  if (head === null || head.next === null) return head;
  const newHead = reverseRecursive(head.next);
  head.next.next = head;
  head.next = null;
  return newHead;
}`,
      java: `static ListNode reverseIterative(ListNode head) {
    ListNode prev = null;
    while (head != null) {
        ListNode next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

static ListNode reverseRecursive(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverseRecursive(head.next);
    head.next.next = head;
    head.next = null;
    return newHead;
}`,
      cpp: `ListNode* reverseIterative(ListNode* head) {
    ListNode* prev = nullptr;
    while (head != nullptr) {
        ListNode* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

ListNode* reverseRecursive(ListNode* head) {
    if (head == nullptr || head->next == nullptr) return head;
    ListNode* rest = reverseRecursive(head->next);
    head->next->next = head;
    head->next = nullptr;
    return rest;
}`,
    },
  },
  218: {
    code: {
      python: `def middle_node(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    return slow`,
      javascript: `function middleNode(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow;
}`,
      java: `static ListNode middleNode(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}`,
      cpp: `ListNode* middleNode(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    return slow;
}`,
    },
  },
  219: {
    code: {
      python: `def has_cycle(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
      javascript: `function hasCycle(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`,
      java: `static boolean hasCycle(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
      cpp: `bool hasCycle(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) return true;
    }
    return false;
}`,
    },
  },
  220: {
    code: {
      python: `def merge_two(a, b):
    dummy = tail = ListNode()
    while a is not None and b is not None:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a if a is not None else b
    return dummy.next`,
      javascript: `function mergeTwo(a, b) {
  const dummy = new ListNode();
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.val <= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}`,
      java: `static ListNode mergeTwo(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}`,
      cpp: `ListNode* mergeTwo(ListNode* a, ListNode* b) {
    ListNode* dummy = new ListNode(0);
    ListNode* tail = dummy;
    while (a != nullptr && b != nullptr) {
        if (a->val <= b->val) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = a != nullptr ? a : b;
    return dummy->next;
}`,
    },
  },
  221: {
    code: {
      python: `def delete_duplicates(head):
    n = head
    while n is not None and n.next is not None:
        if n.next.val == n.val:
            n.next = n.next.next
        else:
            n = n.next
    return head`,
      javascript: `function deleteDuplicates(head) {
  let n = head;
  while (n !== null && n.next !== null) {
    if (n.next.val === n.val) n.next = n.next.next;
    else n = n.next;
  }
  return head;
}`,
      java: `static ListNode deleteDuplicates(ListNode head) {
    ListNode n = head;
    while (n != null && n.next != null) {
        if (n.next.val == n.val) n.next = n.next.next;
        else n = n.next;
    }
    return head;
}`,
      cpp: `ListNode* deleteDuplicates(ListNode* head) {
    ListNode* cur = head;
    while (cur != nullptr && cur->next != nullptr) {
        if (cur->next->val == cur->val) cur->next = cur->next->next;
        else cur = cur->next;
    }
    return head;
}`,
    },
  },
  222: {
    code: {
      python: `def is_palindrome_list(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    prev = None
    while slow is not None:
        nxt = slow.next
        slow.next = prev
        prev = slow
        slow = nxt
    a, b = head, prev
    while b is not None:
        if a.val != b.val:
            return False
        a, b = a.next, b.next
    return True`,
      javascript: `function isPalindromeList(head) {
  const values = [];
  for (let n = head; n !== null; n = n.next) values.push(n.val);
  for (let i = 0, j = values.length - 1; i < j; i++, j--) if (values[i] !== values[j]) return false;
  return true;
}`,
      java: `static boolean isPalindromeList(ListNode head) {
    List<Integer> values = new ArrayList<>();
    for (ListNode n = head; n != null; n = n.next) values.add(n.val);
    for (int i = 0, j = values.size() - 1; i < j; i++, j--) {
        if (!values.get(i).equals(values.get(j))) return false;
    }
    return true;
}`,
      cpp: `bool isPalindromeList(ListNode* head) {
    vector<int> values;
    for (ListNode* n = head; n != nullptr; n = n->next) values.push_back(n->val);
    int i = 0;
    int j = values.size() - 1;
    while (i < j) {
        if (values[i] != values[j]) return false;
        i++;
        j--;
    }
    return true;
}`,
    },
  },
  223: {
    code: {
      python: `def get_intersection(a, b):
    p, q = a, b
    while p is not q:
        p = p.next if p is not None else b
        q = q.next if q is not None else a
    return p`,
      javascript: `function getIntersection(a, b) {
  let p = a;
  let q = b;
  while (p !== q) {
    p = p !== null ? p.next : b;
    q = q !== null ? q.next : a;
  }
  return p;
}`,
      java: `static ListNode getIntersection(ListNode a, ListNode b) {
    ListNode p = a;
    ListNode q = b;
    while (p != q) {
        p = p != null ? p.next : b;
        q = q != null ? q.next : a;
    }
    return p;
}`,
      cpp: `ListNode* getIntersection(ListNode* a, ListNode* b) {
    ListNode* p = a;
    ListNode* q = b;
    while (p != q) {
        p = p == nullptr ? b : p->next;
        q = q == nullptr ? a : q->next;
    }
    return p;
}`,
    },
  },
  224: {
    code: {
      python: `def detect_cycle_start(head):
    slow = fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            p = head
            while p is not slow:
                p = p.next
                slow = slow.next
            return p
    return None`,
      javascript: `function detectCycleStart(head) {
  let slow = head;
  let fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow === fast) {
      let p = head;
      while (p !== slow) {
        p = p.next;
        slow = slow.next;
      }
      return p;
    }
  }
  return null;
}`,
      java: `static ListNode detectCycleStart(ListNode head) {
    ListNode slow = head;
    ListNode fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            ListNode p = head;
            while (p != slow) {
                p = p.next;
                slow = slow.next;
            }
            return p;
        }
    }
    return null;
}`,
      cpp: `ListNode* detectCycleStart(ListNode* head) {
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
        if (slow == fast) {
            ListNode* p = head;
            while (p != slow) {
                p = p->next;
                slow = slow->next;
            }
            return p;
        }
    }
    return nullptr;
}`,
    },
  },
  225: {
    code: {
      python: `def remove_nth_from_end(head, n):
    dummy = ListNode(0, head)
    front = back = dummy
    for _ in range(n + 1):
        front = front.next
    while front is not None:
        front = front.next
        back = back.next
    back.next = back.next.next
    return dummy.next`,
      javascript: `function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head);
  let front = dummy;
  let back = dummy;
  for (let i = 0; i <= n; i++) front = front.next;
  while (front !== null) {
    front = front.next;
    back = back.next;
  }
  back.next = back.next.next;
  return dummy.next;
}`,
      java: `static ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode front = dummy;
    ListNode back = dummy;
    for (int i = 0; i <= n; i++) front = front.next;
    while (front != null) {
        front = front.next;
        back = back.next;
    }
    back.next = back.next.next;
    return dummy.next;
}`,
      cpp: `ListNode* removeNthFromEnd(ListNode* head, int n) {
    ListNode* dummy = new ListNode(0);
    dummy->next = head;
    ListNode* fast = dummy;
    ListNode* slow = dummy;
    for (int i = 0; i < n; i++) fast = fast->next;
    while (fast->next != nullptr) {
        fast = fast->next;
        slow = slow->next;
    }
    slow->next = slow->next->next;
    return dummy->next;
}`,
    },
  },
  226: {
    code: {
      python: `def add_two_numbers(a, b):
    dummy = tail = ListNode()
    carry = 0
    while a is not None or b is not None or carry:
        total = carry
        if a is not None:
            total += a.val
            a = a.next
        if b is not None:
            total += b.val
            b = b.next
        tail.next = ListNode(total % 10)
        tail = tail.next
        carry = total // 10
    return dummy.next`,
      javascript: `function addTwoNumbers(a, b) {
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
      java: `static ListNode addTwoNumbers(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    int carry = 0;
    while (a != null || b != null || carry > 0) {
        int total = carry;
        if (a != null) {
            total += a.val;
            a = a.next;
        }
        if (b != null) {
            total += b.val;
            b = b.next;
        }
        tail.next = new ListNode(total % 10);
        tail = tail.next;
        carry = total / 10;
    }
    return dummy.next;
}`,
      cpp: `ListNode* addTwoNumbers(ListNode* a, ListNode* b) {
    ListNode* dummy = new ListNode(0);
    ListNode* tail = dummy;
    int carry = 0;
    while (a != nullptr || b != nullptr || carry > 0) {
        int total = carry;
        if (a != nullptr) {
            total += a->val;
            a = a->next;
        }
        if (b != nullptr) {
            total += b->val;
            b = b->next;
        }
        tail->next = new ListNode(total % 10);
        tail = tail->next;
        carry = total / 10;
    }
    return dummy->next;
}`,
    },
  },
  227: {
    code: {
      python: `def reorder_list(head):
    if head is None:
        return
    slow = fast = head
    while fast.next is not None and fast.next.next is not None:
        slow = slow.next
        fast = fast.next.next
    second = slow.next
    slow.next = None
    prev = None
    while second is not None:
        nxt = second.next
        second.next = prev
        prev = second
        second = nxt
    first, second = head, prev
    while second is not None:
        a, b = first.next, second.next
        first.next = second
        second.next = a
        first, second = a, b`,
      javascript: `function reorderList(head) {
  if (head === null) return;
  let slow = head;
  let fast = head;
  while (fast.next !== null && fast.next.next !== null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  let second = slow.next;
  slow.next = null;
  let prev = null;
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
    first = a;
    second = b;
  }
}`,
      java: `static void reorderList(ListNode head) {
    if (head == null) return;
    ListNode slow = head;
    ListNode fast = head;
    while (fast.next != null && fast.next.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    ListNode second = slow.next;
    slow.next = null;
    ListNode prev = null;
    while (second != null) {
        ListNode next = second.next;
        second.next = prev;
        prev = second;
        second = next;
    }
    ListNode first = head;
    second = prev;
    while (second != null) {
        ListNode a = first.next;
        ListNode b = second.next;
        first.next = second;
        second.next = a;
        first = a;
        second = b;
    }
}`,
      cpp: `ListNode* reverseIterative(ListNode* head) {
    ListNode* prev = nullptr;
    while (head != nullptr) {
        ListNode* next = head->next;
        head->next = prev;
        prev = head;
        head = next;
    }
    return prev;
}

void reorderList(ListNode* head) {
    if (head == nullptr || head->next == nullptr) return;
    ListNode* slow = head;
    ListNode* fast = head;
    while (fast->next != nullptr && fast->next->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode* second = reverseIterative(slow->next);
    slow->next = nullptr;
    ListNode* first = head;
    while (second != nullptr) {
        ListNode* a = first->next;
        ListNode* b = second->next;
        first->next = second;
        second->next = a;
        first = a;
        second = b;
    }
}`,
    },
  },
  228: {
    code: {
      python: `def rotate_right(head, k):
    if head is None:
        return None
    n, tail = 1, head
    while tail.next is not None:
        tail = tail.next
        n += 1
    k %= n
    if k == 0:
        return head
    tail.next = head
    new_tail = head
    for _ in range(n - k - 1):
        new_tail = new_tail.next
    new_head = new_tail.next
    new_tail.next = None
    return new_head`,
      javascript: `function rotateRight(head, k) {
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
  for (let i = 0; i < n - k - 1; i++) newTail = newTail.next;
  const newHead = newTail.next;
  newTail.next = null;
  return newHead;
}`,
      java: `static ListNode rotateRight(ListNode head, int k) {
    if (head == null) return null;
    int n = 1;
    ListNode tail = head;
    while (tail.next != null) {
        tail = tail.next;
        n++;
    }
    k %= n;
    if (k == 0) return head;
    tail.next = head;
    ListNode newTail = head;
    for (int i = 0; i < n - k - 1; i++) newTail = newTail.next;
    ListNode newHead = newTail.next;
    newTail.next = null;
    return newHead;
}`,
      cpp: `ListNode* rotateRight(ListNode* head, int k) {
    if (head == nullptr) return head;
    int n = 1;
    ListNode* tail = head;
    while (tail->next != nullptr) {
        tail = tail->next;
        n++;
    }
    k = k % n;
    if (k == 0) return head;
    ListNode* cut = head;
    for (int i = 1; i < n - k; i++) cut = cut->next;
    ListNode* newHead = cut->next;
    cut->next = nullptr;
    tail->next = head;
    return newHead;
}`,
    },
  },
  229: {
    code: {
      python: `def swap_pairs(head):
    dummy = ListNode(0, head)
    prev = dummy
    while prev.next is not None and prev.next.next is not None:
        a, b = prev.next, prev.next.next
        prev.next = b
        a.next = b.next
        b.next = a
        prev = a
    return dummy.next`,
      javascript: `function swapPairs(head) {
  const dummy = new ListNode(0, head);
  let prev = dummy;
  while (prev.next !== null && prev.next.next !== null) {
    const a = prev.next;
    const b = a.next;
    prev.next = b;
    a.next = b.next;
    b.next = a;
    prev = a;
  }
  return dummy.next;
}`,
      java: `static ListNode swapPairs(ListNode head) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode prev = dummy;
    while (prev.next != null && prev.next.next != null) {
        ListNode a = prev.next;
        ListNode b = a.next;
        prev.next = b;
        a.next = b.next;
        b.next = a;
        prev = a;
    }
    return dummy.next;
}`,
      cpp: `ListNode* swapPairs(ListNode* head) {
    ListNode* dummy = new ListNode(0);
    dummy->next = head;
    ListNode* prev = dummy;
    while (prev->next != nullptr && prev->next->next != nullptr) {
        ListNode* a = prev->next;
        ListNode* b = a->next;
        a->next = b->next;
        b->next = a;
        prev->next = b;
        prev = a;
    }
    return dummy->next;
}`,
    },
  },
  230: {
    code: {
      python: `def odd_even_list(head):
    if head is None:
        return None
    odd, even = head, head.next
    even_head = even
    while even is not None and even.next is not None:
        odd.next = even.next
        odd = odd.next
        even.next = odd.next
        even = even.next
    odd.next = even_head
    return head`,
      javascript: `function oddEvenList(head) {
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
      java: `static ListNode oddEvenList(ListNode head) {
    if (head == null) return null;
    ListNode odd = head;
    ListNode even = head.next;
    ListNode evenHead = even;
    while (even != null && even.next != null) {
        odd.next = even.next;
        odd = odd.next;
        even.next = odd.next;
        even = even.next;
    }
    odd.next = evenHead;
    return head;
}`,
      cpp: `ListNode* oddEvenList(ListNode* head) {
    if (head == nullptr) return head;
    ListNode* odd = head;
    ListNode* even = head->next;
    ListNode* evenHead = even;
    while (even != nullptr && even->next != nullptr) {
        odd->next = even->next;
        odd = odd->next;
        even->next = odd->next;
        even = even->next;
    }
    odd->next = evenHead;
    return head;
}`,
    },
  },
  231: {
    code: {
      python: `def partition_list(head, x):
    less = less_tail = ListNode()
    rest = rest_tail = ListNode()
    while head is not None:
        if head.val < x:
            less_tail.next = head
            less_tail = head
        else:
            rest_tail.next = head
            rest_tail = head
        head = head.next
    rest_tail.next = None
    less_tail.next = rest.next
    return less.next`,
      javascript: `function partitionList(head, x) {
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
      java: `static ListNode partitionList(ListNode head, int x) {
    ListNode less = new ListNode(0);
    ListNode rest = new ListNode(0);
    ListNode lessTail = less;
    ListNode restTail = rest;
    for (ListNode n = head; n != null; n = n.next) {
        if (n.val < x) {
            lessTail.next = n;
            lessTail = n;
        } else {
            restTail.next = n;
            restTail = n;
        }
    }
    restTail.next = null;
    lessTail.next = rest.next;
    return less.next;
}`,
      cpp: `ListNode* partitionList(ListNode* head, int x) {
    ListNode* less = new ListNode(0);
    ListNode* rest = new ListNode(0);
    ListNode* a = less;
    ListNode* b = rest;
    for (ListNode* n = head; n != nullptr; n = n->next) {
        if (n->val < x) {
            a->next = n;
            a = n;
        } else {
            b->next = n;
            b = n;
        }
    }
    b->next = nullptr;
    a->next = rest->next;
    return less->next;
}`,
    },
  },
  232: {
    code: {
      python: `def copy_random_list(head):
    copies = {None: None}
    n = head
    while n is not None:
        copies[n] = Node(n.val)
        n = n.next
    n = head
    while n is not None:
        copies[n].next = copies[n.next]
        copies[n].random = copies[n.random]
        n = n.next
    return copies[head]`,
      javascript: `function copyRandomList(head) {
  const copies = new Map([[null, null]]);
  for (let n = head; n !== null; n = n.next) copies.set(n, new Node(n.val));
  for (let n = head; n !== null; n = n.next) {
    copies.get(n).next = copies.get(n.next);
    copies.get(n).random = copies.get(n.random);
  }
  return copies.get(head);
}`,
      java: `static Node copyRandomList(Node head) {
    if (head == null) return null;
    for (Node n = head; n != null; n = n.next.next) {
        Node c = new Node(n.val);
        c.next = n.next;
        n.next = c;
    }
    for (Node n = head; n != null; n = n.next.next) {
        n.next.random = n.random == null ? null : n.random.next;
    }
    Node copyHead = head.next;
    for (Node n = head; n != null; n = n.next) {
        Node c = n.next;
        n.next = c.next;
        c.next = c.next == null ? null : c.next.next;
    }
    return copyHead;
}`,
      cpp: `Node* copyRandomList(Node* head) {
    if (head == nullptr) return nullptr;
    for (Node* n = head; n != nullptr; n = n->next->next) {
        Node* copy = new Node(n->val);
        copy->next = n->next;
        n->next = copy;
    }
    for (Node* n = head; n != nullptr; n = n->next->next) {
        if (n->random != nullptr) n->next->random = n->random->next;
    }
    Node* newHead = head->next;
    for (Node* n = head; n != nullptr; n = n->next) {
        Node* copy = n->next;
        n->next = copy->next;
        if (copy->next != nullptr) copy->next = copy->next->next;
    }
    return newHead;
}`,
    },
    includes: {
      cpp: ["#include <vector>", "#include <string>"],
    },
  },
  233: {
    code: {
      python: `def sort_list(head):
    if head is None or head.next is None:
        return head
    slow, fast = head, head.next
    while fast is not None and fast.next is not None:
        slow = slow.next
        fast = fast.next.next
    second = slow.next
    slow.next = None
    a, b = sort_list(head), sort_list(second)
    dummy = tail = ListNode()
    while a is not None and b is not None:
        if a.val <= b.val:
            tail.next, a = a, a.next
        else:
            tail.next, b = b, b.next
        tail = tail.next
    tail.next = a if a is not None else b
    return dummy.next`,
      javascript: `function sortList(head) {
  if (head === null || head.next === null) return head;
  let slow = head;
  let fast = head.next;
  while (fast !== null && fast.next !== null) {
    slow = slow.next;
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
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}`,
      java: `static ListNode mergeTwo(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}

static ListNode sortList(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode slow = head;
    ListNode fast = head.next;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    ListNode second = slow.next;
    slow.next = null;
    return mergeTwo(sortList(head), sortList(second));
}`,
      cpp: `ListNode* mergeTwo(ListNode* a, ListNode* b) {
    ListNode* dummy = new ListNode(0);
    ListNode* tail = dummy;
    while (a != nullptr && b != nullptr) {
        if (a->val <= b->val) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = a != nullptr ? a : b;
    return dummy->next;
}

ListNode* sortList(ListNode* head) {
    if (head == nullptr || head->next == nullptr) return head;
    ListNode* slow = head;
    ListNode* fast = head->next;
    while (fast != nullptr && fast->next != nullptr) {
        slow = slow->next;
        fast = fast->next->next;
    }
    ListNode* second = slow->next;
    slow->next = nullptr;
    return mergeTwo(sortList(head), sortList(second));
}`,
    },
  },
  234: {
    code: {
      python: `def reverse_k_group(head, k):
    dummy = ListNode(0, head)
    before = dummy
    while True:
        check = before
        for _ in range(k):
            check = check.next
            if check is None:
                return dummy.next
        first = before.next
        after = check.next
        prev, cur = after, first
        while cur is not after:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt
        before.next = check
        before = first`,
      javascript: `function reverseKGroup(head, k) {
  const dummy = new ListNode(0, head);
  let before = dummy;
  while (true) {
    let check = before;
    for (let i = 0; i < k; i++) {
      check = check.next;
      if (check === null) return dummy.next;
    }
    const first = before.next;
    const after = check.next;
    let prev = after;
    let cur = first;
    while (cur !== after) {
      const next = cur.next;
      cur.next = prev;
      prev = cur;
      cur = next;
    }
    before.next = check;
    before = first;
  }
}`,
      java: `static ListNode reverseKGroup(ListNode head, int k) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode before = dummy;
    while (true) {
        ListNode check = before;
        for (int i = 0; i < k; i++) {
            check = check.next;
            if (check == null) return dummy.next;
        }
        ListNode first = before.next;
        ListNode after = check.next;
        ListNode prev = after;
        ListNode cur = first;
        while (cur != after) {
            ListNode next = cur.next;
            cur.next = prev;
            prev = cur;
            cur = next;
        }
        before.next = check;
        before = first;
    }
}`,
      cpp: `ListNode* reverseKGroup(ListNode* head, int k) {
    ListNode* check = head;
    for (int i = 0; i < k; i++) {
        if (check == nullptr) return head;
        check = check->next;
    }
    ListNode* prev = reverseKGroup(check, k);
    ListNode* cur = head;
    for (int i = 0; i < k; i++) {
        ListNode* next = cur->next;
        cur->next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}`,
    },
  },
  235: {
    code: {
      python: `def merge_k_lists(lists):
    heap = []
    for i, node in enumerate(lists):
        if node is not None:
            heapq.heappush(heap, (node.val, i, node))
    dummy = tail = ListNode()
    while heap:
        _v, i, node = heapq.heappop(heap)
        tail.next = node
        tail = node
        if node.next is not None:
            heapq.heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
      javascript: `function mergeTwo(a, b) {
  const dummy = new ListNode();
  let tail = dummy;
  while (a !== null && b !== null) {
    if (a.val <= b.val) {
      tail.next = a;
      a = a.next;
    } else {
      tail.next = b;
      b = b.next;
    }
    tail = tail.next;
  }
  tail.next = a !== null ? a : b;
  return dummy.next;
}

function mergeKLists(lists) {
  if (lists.length === 0) return null;
  while (lists.length > 1) {
    const next = [];
    for (let i = 0; i < lists.length; i += 2) next.push(i + 1 < lists.length ? mergeTwo(lists[i], lists[i + 1]) : lists[i]);
    lists = next;
  }
  return lists[0];
}`,
      java: `static ListNode mergeTwo(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = a != null ? a : b;
    return dummy.next;
}

static ListNode mergeKLists(ListNode[] lists) {
    if (lists.length == 0) return null;
    List<ListNode> current = new ArrayList<>();
    for (ListNode l : lists) current.add(l);
    while (current.size() > 1) {
        List<ListNode> next = new ArrayList<>();
        for (int i = 0; i < current.size(); i += 2) {
            next.add(i + 1 < current.size() ? mergeTwo(current.get(i), current.get(i + 1)) : current.get(i));
        }
        current = next;
    }
    return current.get(0);
}`,
      cpp: `ListNode* mergeTwo(ListNode* a, ListNode* b) {
    ListNode* dummy = new ListNode(0);
    ListNode* tail = dummy;
    while (a != nullptr && b != nullptr) {
        if (a->val <= b->val) {
            tail->next = a;
            a = a->next;
        } else {
            tail->next = b;
            b = b->next;
        }
        tail = tail->next;
    }
    tail->next = a != nullptr ? a : b;
    return dummy->next;
}

ListNode* mergeKLists(vector<ListNode*>& lists) {
    if (lists.empty()) return nullptr;
    vector<ListNode*> now = lists;
    while (now.size() > 1) {
        vector<ListNode*> next;
        for (int i = 0; i < now.size(); i += 2) {
            if (i + 1 < now.size()) next.push_back(mergeTwo(now[i], now[i + 1]));
            else next.push_back(now[i]);
        }
        now = next;
    }
    return now[0];
}`,
    },
    includes: {
      python: ["import heapq"],
    },
  },
};
