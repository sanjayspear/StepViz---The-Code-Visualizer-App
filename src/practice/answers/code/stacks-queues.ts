// Generated from the reference solutions (tests/practice/), which pass every test: the code of each
// worked answer in stacks-queues, per language. The explanations are hand-written in ../stacks-queues.ts.
import type { AnswerCode } from '../types';

export const CODE: Record<number, AnswerCode> = {
  151: {
    code: {
      python: `def is_balanced(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
    return not stack`,
      javascript: `function isBalanced(s) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (ch in pairs) {
      if (stack.length === 0 || stack[stack.length - 1] !== pairs[ch]) return false;
      stack.pop();
    }
  }
  return stack.length === 0;
}`,
      java: `static boolean isBalanced(String s) {
    Stack<Character> stack = new Stack<>();
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (c == '(' || c == '[' || c == '{') stack.push(c);
        else if (c == ')' || c == ']' || c == '}') {
            char open = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (stack.isEmpty() || stack.peek() != open) return false;
            stack.pop();
        }
    }
    return stack.isEmpty();
}`,
      cpp: `bool isBalanced(string s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else if (c == ')' || c == ']' || c == '}') {
            char open = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (st.empty() || st.top() != open) return false;
            st.pop();
        }
    }
    return st.empty();
}`,
      c: `bool isBalanced(char s[]) {
    char st[strlen(s) + 1];
    int top = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st[top] = c;
            top++;
        } else if (c == ')' || c == ']' || c == '}') {
            char open = c == ')' ? '(' : c == ']' ? '[' : '{';
            if (top == 0 || st[top - 1] != open) return false;
            top--;
        }
    }
    return top == 0;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  152: {
    code: {
      python: `class Stack:
    def __init__(self):
        self.items = []

    def push(self, x):
        self.items.append(x)

    def pop(self):
        return self.items.pop() if self.items else None

    def peek(self):
        return self.items[-1] if self.items else None

    def is_empty(self):
        return len(self.items) == 0`,
      javascript: `class Stack {
  constructor() {
    this.items = [];
  }

  push(x) {
    this.items.push(x);
  }

  pop() {
    return this.items.length ? this.items.pop() : null;
  }

  peek() {
    return this.items.length ? this.items[this.items.length - 1] : null;
  }

  isEmpty() {
    return this.items.length === 0;
  }
}`,
      java: `class ArrayStack {
    List<Integer> items = new ArrayList<>();

    ArrayStack() {
    }

    void push(int x) {
        items.add(x);
    }

    Integer pop() {
        if (items.isEmpty()) return null;
        return items.remove(items.size() - 1);
    }

    Integer peek() {
        if (items.isEmpty()) return null;
        return items.get(items.size() - 1);
    }

    boolean isEmpty() {
        return items.isEmpty();
    }
}`,
      cpp: `class Stack {
public:
    vector<int> items;

    Stack() {
    }

    void push(int x) {
        items.push_back(x);
    }

    int pop() {
        if (items.empty()) return -1;
        int x = items.back();
        items.pop_back();
        return x;
    }

    int peek() {
        if (items.empty()) return -1;
        return items.back();
    }

    bool isEmpty() {
        return items.empty();
    }
};`,
    },
    includes: {
      cpp: ["#include <string>", "#include <algorithm>"],
    },
  },
  153: {
    code: {
      python: `class MyQueue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def push(self, x):
        self.inbox.append(x)

    def _move(self):
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())

    def pop(self):
        self._move()
        return self.outbox.pop()

    def peek(self):
        self._move()
        return self.outbox[-1]

    def empty(self):
        return not self.inbox and not self.outbox`,
      javascript: `class MyQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
  }

  push(x) {
    this.inbox.push(x);
  }

  move() {
    if (this.outbox.length === 0) while (this.inbox.length) this.outbox.push(this.inbox.pop());
  }

  pop() {
    this.move();
    return this.outbox.pop();
  }

  peek() {
    this.move();
    return this.outbox[this.outbox.length - 1];
  }

  empty() {
    return this.inbox.length === 0 && this.outbox.length === 0;
  }
}`,
      java: `class MyQueue {
    Stack<Integer> inbox = new Stack<>();
    Stack<Integer> outbox = new Stack<>();

    MyQueue() {
    }

    void push(int x) {
        inbox.push(x);
    }

    void move() {
        if (outbox.isEmpty()) {
            while (!inbox.isEmpty()) outbox.push(inbox.pop());
        }
    }

    int pop() {
        move();
        return outbox.pop();
    }

    int peek() {
        move();
        return outbox.peek();
    }

    boolean empty() {
        return inbox.isEmpty() && outbox.isEmpty();
    }
}`,
      cpp: `class MyQueue {
public:
    stack<int> inbox;
    stack<int> outbox;

    MyQueue() {
    }

    void push(int x) {
        inbox.push(x);
    }

    void move() {
        if (outbox.empty()) {
            while (!inbox.empty()) {
                outbox.push(inbox.top());
                inbox.pop();
            }
        }
    }

    int pop() {
        move();
        int x = outbox.top();
        outbox.pop();
        return x;
    }

    int peek() {
        move();
        return outbox.top();
    }

    bool empty() {
        return inbox.empty() && outbox.empty();
    }
};`,
    },
    includes: {
      cpp: ["#include <string>", "#include <algorithm>"],
    },
  },
  154: {
    code: {
      python: `class MyStack:
    def __init__(self):
        self.q = deque()

    def push(self, x):
        self.q.append(x)
        for _ in range(len(self.q) - 1):
            self.q.append(self.q.popleft())

    def pop(self):
        return self.q.popleft()

    def top(self):
        return self.q[0]

    def empty(self):
        return len(self.q) == 0`,
      javascript: `class MyStack {
  constructor() {
    this.q = [];
  }

  push(x) {
    this.q.push(x);
    for (let i = 0; i < this.q.length - 1; i++) this.q.push(this.q.shift());
  }

  pop() {
    return this.q.shift();
  }

  top() {
    return this.q[0];
  }

  empty() {
    return this.q.length === 0;
  }
}`,
      java: `class MyStack {
    Queue<Integer> q = new LinkedList<>();

    MyStack() {
    }

    void push(int x) {
        q.offer(x);
        for (int i = 0; i < q.size() - 1; i++) q.offer(q.poll());
    }

    int pop() {
        return q.poll();
    }

    int top() {
        return q.peek();
    }

    boolean empty() {
        return q.isEmpty();
    }
}`,
      cpp: `class MyStack {
public:
    queue<int> q;

    MyStack() {
    }

    void push(int x) {
        q.push(x);
        for (int i = 0; i + 1 < q.size(); i++) {
            q.push(q.front());
            q.pop();
        }
    }

    int pop() {
        int x = q.front();
        q.pop();
        return x;
    }

    int top() {
        return q.front();
    }

    bool empty() {
        return q.empty();
    }
};`,
    },
    includes: {
      cpp: ["#include <string>", "#include <algorithm>"],
    },
  },
  155: {
    code: {
      python: `def reverse_with_stack(s):
    stack = list(s)
    out = ""
    while stack:
        out += stack.pop()
    return out`,
      javascript: `function reverseWithStack(s) {
  const stack = [...s];
  let out = "";
  while (stack.length) out += stack.pop();
  return out;
}`,
      java: `static String reverseWithStack(String s) {
    Stack<Character> stack = new Stack<>();
    for (int i = 0; i < s.length(); i++) stack.push(s.charAt(i));
    String out = "";
    while (!stack.isEmpty()) out += stack.pop();
    return out;
}`,
      cpp: `string reverseWithStack(string s) {
    stack<char> st;
    for (char c : s) st.push(c);
    string out = "";
    while (!st.empty()) {
        out += st.top();
        st.pop();
    }
    return out;
}`,
    },
  },
  156: {
    code: {
      python: `def remove_adjacent_duplicates(s):
    stack = []
    for ch in s:
        if stack and stack[-1] == ch:
            stack.pop()
        else:
            stack.append(ch)
    return "".join(stack)`,
      javascript: `function removeAdjacentDuplicates(s) {
  const stack = [];
  for (const ch of s) {
    if (stack.length && stack[stack.length - 1] === ch) stack.pop();
    else stack.push(ch);
  }
  return stack.join("");
}`,
      java: `static String removeAdjacentDuplicates(String s) {
    StringBuilder stack = new StringBuilder();
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (stack.length() > 0 && stack.charAt(stack.length() - 1) == c) stack.deleteCharAt(stack.length() - 1);
        else stack.append(c);
    }
    return stack.toString();
}`,
      cpp: `string removeAdjacentDuplicates(string s) {
    string st = "";
    for (char c : s) {
        if (!st.empty() && st.back() == c) st.pop_back();
        else st.push_back(c);
    }
    return st;
}`,
    },
  },
  157: {
    code: {
      python: `def binary_numbers(n):
    out = []
    q = deque(["1"])
    for _ in range(n):
        item = q.popleft()
        out.append(item)
        q.append(item + "0")
        q.append(item + "1")
    return out`,
      javascript: `function binaryNumbers(n) {
  const out = [];
  const q = ["1"];
  for (let i = 0; i < n; i++) {
    const item = q.shift();
    out.push(item);
    q.push(item + "0", item + "1");
  }
  return out;
}`,
      java: `static List<String> binaryNumbers(int n) {
    List<String> out = new ArrayList<>();
    Queue<String> q = new LinkedList<>();
    q.offer("1");
    for (int i = 0; i < n; i++) {
        String item = q.poll();
        out.add(item);
        q.offer(item + "0");
        q.offer(item + "1");
    }
    return out;
}`,
      cpp: `vector<string> binaryNumbers(int n) {
    vector<string> out;
    queue<string> q;
    q.push("1");
    for (int i = 0; i < n; i++) {
        string item = q.front();
        q.pop();
        out.push_back(item);
        q.push(item + "0");
        q.push(item + "1");
    }
    return out;
}`,
    },
    includes: {
      python: ["from collections import deque"],
    },
  },
  158: {
    code: {
      python: `class MinStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        smallest = min(x, self.items[-1][1]) if self.items else x
        self.items.append((x, smallest))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def get_min(self):
        return self.items[-1][1]`,
      javascript: `class MinStack {
  constructor() {
    this.items = [];
  }

  push(x) {
    const n = this.items.length;
    this.items.push([x, n ? Math.min(x, this.items[n - 1][1]) : x]);
  }

  pop() {
    this.items.pop();
  }

  top() {
    return this.items[this.items.length - 1][0];
  }

  getMin() {
    return this.items[this.items.length - 1][1];
  }
}`,
      java: `class MinStack {
    Stack<Integer> values = new Stack<>();
    Stack<Integer> mins = new Stack<>();

    MinStack() {
    }

    void push(int x) {
        values.push(x);
        mins.push(mins.isEmpty() ? x : Math.min(x, mins.peek()));
    }

    void pop() {
        values.pop();
        mins.pop();
    }

    int top() {
        return values.peek();
    }

    int getMin() {
        return mins.peek();
    }
}`,
      cpp: `class MinStack {
public:
    vector<int> values;
    vector<int> mins;

    MinStack() {
    }

    void push(int x) {
        values.push_back(x);
        if (mins.empty()) mins.push_back(x);
        else mins.push_back(min(x, mins.back()));
    }

    void pop() {
        values.pop_back();
        mins.pop_back();
    }

    int top() {
        return values.back();
    }

    int getMin() {
        return mins.back();
    }
};`,
    },
    includes: {
      cpp: ["#include <string>", "#include <algorithm>"],
    },
  },
  159: {
    code: {
      python: `def eval_postfix(expr):
    stack = []
    for tok in expr.split():
        if tok in "+-*/" and len(tok) == 1:
            b = stack.pop()
            a = stack.pop()
            if tok == "+":
                stack.append(a + b)
            elif tok == "-":
                stack.append(a - b)
            elif tok == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))
        else:
            stack.append(int(tok))
    return stack[-1]`,
      javascript: `function evalPostfix(expr) {
  const stack = [];
  for (const tok of expr.split(" ")) {
    if (["+", "-", "*", "/"].includes(tok)) {
      const b = stack.pop();
      const a = stack.pop();
      if (tok === "+") stack.push(a + b);
      else if (tok === "-") stack.push(a - b);
      else if (tok === "*") stack.push(a * b);
      else stack.push(Math.trunc(a / b));
    } else stack.push(Number(tok));
  }
  return stack[stack.length - 1];
}`,
      java: `static int evalPostfix(String expr) {
    Stack<Integer> stack = new Stack<>();
    for (String tok : expr.split(" ")) {
        if (tok.equals("+") || tok.equals("-") || tok.equals("*") || tok.equals("/")) {
            int b = stack.pop();
            int a = stack.pop();
            if (tok.equals("+")) stack.push(a + b);
            else if (tok.equals("-")) stack.push(a - b);
            else if (tok.equals("*")) stack.push(a * b);
            else stack.push(a / b);
        } else {
            stack.push(Integer.parseInt(tok));
        }
    }
    return stack.peek();
}`,
      cpp: `int evalPostfix(string expr) {
    stack<int> st;
    string tok = "";
    expr += " ";
    for (char c : expr) {
        if (c != ' ') {
            tok += c;
            continue;
        }
        if (tok.empty()) continue;
        if (tok == "+" || tok == "-" || tok == "*" || tok == "/") {
            int b = st.top();
            st.pop();
            int a = st.top();
            st.pop();
            if (tok == "+") st.push(a + b);
            else if (tok == "-") st.push(a - b);
            else if (tok == "*") st.push(a * b);
            else st.push(a / b);
        } else {
            st.push(stoi(tok));
        }
        tok = "";
    }
    return st.top();
}`,
      c: `int evalPostfix(char expr[]) {
    int st[strlen(expr) + 1];
    int top = 0;
    int i = 0;
    while (expr[i] != '\\0') {
        if (expr[i] == ' ') {
            i++;
            continue;
        }
        bool number = isdigit(expr[i]) || (expr[i] == '-' && isdigit(expr[i + 1]));
        if (number) {
            int sign = 1;
            if (expr[i] == '-') {
                sign = -1;
                i++;
            }
            int v = 0;
            while (isdigit(expr[i])) {
                v = v * 10 + (expr[i] - '0');
                i++;
            }
            st[top] = sign * v;
            top++;
        } else {
            int b = st[top - 1];
            int a = st[top - 2];
            top -= 2;
            int r;
            if (expr[i] == '+') r = a + b;
            else if (expr[i] == '-') r = a - b;
            else if (expr[i] == '*') r = a * b;
            else r = a / b;
            st[top] = r;
            top++;
            i++;
        }
    }
    return st[top - 1];
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  160: {
    code: {
      python: `def infix_to_postfix(expr):
    prec = {"+": 1, "-": 1, "*": 2, "/": 2, "^": 3}
    out = ""
    stack = []
    for ch in expr:
        if ch.isalpha():
            out += ch
        elif ch == "(":
            stack.append(ch)
        elif ch == ")":
            while stack[-1] != "(":
                out += stack.pop()
            stack.pop()
        else:
            while stack and stack[-1] != "(" and (prec[stack[-1]] > prec[ch] or (prec[stack[-1]] == prec[ch] and ch != "^")):
                out += stack.pop()
            stack.append(ch)
    while stack:
        out += stack.pop()
    return out`,
      javascript: `function infixToPostfix(expr) {
  const prec = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 3 };
  let out = "";
  const stack = [];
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
}`,
      java: `static int prec(char c) {
    if (c == '+' || c == '-') return 1;
    if (c == '*' || c == '/') return 2;
    return 3;
}

static String infixToPostfix(String expr) {
    String out = "";
    Stack<Character> stack = new Stack<>();
    for (int i = 0; i < expr.length(); i++) {
        char c = expr.charAt(i);
        if (Character.isLetter(c)) out += c;
        else if (c == '(') stack.push(c);
        else if (c == ')') {
            while (stack.peek() != '(') out += stack.pop();
            stack.pop();
        } else {
            while (!stack.isEmpty() && stack.peek() != '(' && (prec(stack.peek()) > prec(c) || (prec(stack.peek()) == prec(c) && c != '^'))) out += stack.pop();
            stack.push(c);
        }
    }
    while (!stack.isEmpty()) out += stack.pop();
    return out;
}`,
      cpp: `int prec(char c) {
    if (c == '+' || c == '-') return 1;
    if (c == '*' || c == '/') return 2;
    return 3;
}

string infixToPostfix(string expr) {
    string out = "";
    stack<char> st;
    for (char c : expr) {
        if (isalpha(c)) out += c;
        else if (c == '(') st.push(c);
        else if (c == ')') {
            while (st.top() != '(') {
                out += st.top();
                st.pop();
            }
            st.pop();
        } else {
            while (!st.empty() && st.top() != '(' && (prec(st.top()) > prec(c) || (prec(st.top()) == prec(c) && c != '^'))) {
                out += st.top();
                st.pop();
            }
            st.push(c);
        }
    }
    while (!st.empty()) {
        out += st.top();
        st.pop();
    }
    return out;
}`,
    },
  },
  161: {
    code: {
      python: `def next_greater(nums):
    out = [-1] * len(nums)
    waiting = []
    for i, x in enumerate(nums):
        while waiting and nums[waiting[-1]] < x:
            out[waiting.pop()] = x
        waiting.append(i)
    return out`,
      javascript: `function nextGreater(nums) {
  const out = new Array(nums.length).fill(-1);
  const waiting = [];
  nums.forEach((x, i) => {
    while (waiting.length && nums[waiting[waiting.length - 1]] < x) out[waiting.pop()] = x;
    waiting.push(i);
  });
  return out;
}`,
      java: `static int[] nextGreater(int[] nums) {
    int[] out = new int[nums.length];
    for (int i = 0; i < out.length; i++) out[i] = -1;
    Stack<Integer> waiting = new Stack<>();
    for (int i = 0; i < nums.length; i++) {
        while (!waiting.isEmpty() && nums[waiting.peek()] < nums[i]) out[waiting.pop()] = nums[i];
        waiting.push(i);
    }
    return out;
}`,
      cpp: `vector<int> nextGreater(vector<int>& nums) {
    vector<int> out(nums.size(), -1);
    stack<int> waiting;
    for (int i = 0; i < nums.size(); i++) {
        while (!waiting.empty() && nums[waiting.top()] < nums[i]) {
            out[waiting.top()] = nums[i];
            waiting.pop();
        }
        waiting.push(i);
    }
    return out;
}`,
    },
  },
  162: {
    code: {
      python: `def daily_temperatures(temps):
    out = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            out[j] = i - j
        waiting.append(i)
    return out`,
      javascript: `function dailyTemperatures(temps) {
  const out = new Array(temps.length).fill(0);
  const waiting = [];
  temps.forEach((t, i) => {
    while (waiting.length && temps[waiting[waiting.length - 1]] < t) {
      const j = waiting.pop();
      out[j] = i - j;
    }
    waiting.push(i);
  });
  return out;
}`,
      java: `static int[] dailyTemperatures(int[] temps) {
    int[] out = new int[temps.length];
    Stack<Integer> waiting = new Stack<>();
    for (int i = 0; i < temps.length; i++) {
        while (!waiting.isEmpty() && temps[waiting.peek()] < temps[i]) {
            int j = waiting.pop();
            out[j] = i - j;
        }
        waiting.push(i);
    }
    return out;
}`,
      cpp: `vector<int> dailyTemperatures(vector<int>& temps) {
    vector<int> out(temps.size(), 0);
    stack<int> waiting;
    for (int i = 0; i < temps.size(); i++) {
        while (!waiting.empty() && temps[waiting.top()] < temps[i]) {
            int j = waiting.top();
            waiting.pop();
            out[j] = i - j;
        }
        waiting.push(i);
    }
    return out;
}`,
    },
  },
  163: {
    code: {
      python: `def simplify_path(path):
    stack = []
    for part in path.split("/"):
        if part == "" or part == ".":
            continue
        if part == "..":
            if stack:
                stack.pop()
        else:
            stack.append(part)
    return "/" + "/".join(stack)`,
      javascript: `function simplifyPath(path) {
  const stack = [];
  for (const part of path.split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return "/" + stack.join("/");
}`,
      java: `static String simplifyPath(String path) {
    List<String> stack = new ArrayList<>();
    for (String part : path.split("/")) {
        if (part.isEmpty() || part.equals(".")) continue;
        if (part.equals("..")) {
            if (!stack.isEmpty()) stack.remove(stack.size() - 1);
        } else {
            stack.add(part);
        }
    }
    return "/" + String.join("/", stack);
}`,
      cpp: `string simplifyPath(string path) {
    vector<string> st;
    string part = "";
    path += "/";
    for (char c : path) {
        if (c != '/') {
            part += c;
            continue;
        }
        if (part == "..") {
            if (!st.empty()) st.pop_back();
        } else if (!part.empty() && part != ".") {
            st.push_back(part);
        }
        part = "";
    }
    string out = "";
    for (string s : st) out += "/" + s;
    return out.empty() ? "/" : out;
}`,
    },
  },
  164: {
    code: {
      python: `def decode_string(s):
    stack = []
    text = ""
    number = 0
    for ch in s:
        if ch.isdigit():
            number = number * 10 + int(ch)
        elif ch == "[":
            stack.append((text, number))
            text, number = "", 0
        elif ch == "]":
            old_text, k = stack.pop()
            text = old_text + text * k
        else:
            text += ch
    return text`,
      javascript: `function decodeString(s) {
  const stack = [];
  let text = "";
  let number = 0;
  for (const ch of s) {
    if (ch >= "0" && ch <= "9") number = number * 10 + Number(ch);
    else if (ch === "[") {
      stack.push([text, number]);
      text = "";
      number = 0;
    } else if (ch === "]") {
      const [oldText, k] = stack.pop();
      text = oldText + text.repeat(k);
    } else text += ch;
  }
  return text;
}`,
      java: `static String decodeString(String s) {
    Stack<String> texts = new Stack<>();
    Stack<Integer> counts = new Stack<>();
    String text = "";
    int number = 0;
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (Character.isDigit(c)) number = number * 10 + (c - '0');
        else if (c == '[') {
            texts.push(text);
            counts.push(number);
            text = "";
            number = 0;
        } else if (c == ']') {
            String repeated = "";
            int k = counts.pop();
            for (int j = 0; j < k; j++) repeated += text;
            text = texts.pop() + repeated;
        } else {
            text += c;
        }
    }
    return text;
}`,
      cpp: `string decodeString(string s) {
    stack<string> texts;
    stack<int> counts;
    string text = "";
    int number = 0;
    for (char c : s) {
        if (isdigit(c)) number = number * 10 + (c - '0');
        else if (c == '[') {
            texts.push(text);
            counts.push(number);
            text = "";
            number = 0;
        } else if (c == ']') {
            string repeated = "";
            int k = counts.top();
            counts.pop();
            for (int j = 0; j < k; j++) repeated += text;
            text = texts.top() + repeated;
            texts.pop();
        } else {
            text += c;
        }
    }
    return text;
}`,
    },
  },
  165: {
    code: {
      python: `class MyCircularQueue:
    def __init__(self, k):
        self.data = [0] * k
        self.k = k
        self.head = 0
        self.count = 0

    def enqueue(self, value):
        if self.count == self.k:
            return False
        self.data[(self.head + self.count) % self.k] = value
        self.count += 1
        return True

    def dequeue(self):
        if self.count == 0:
            return False
        self.head = (self.head + 1) % self.k
        self.count -= 1
        return True

    def front(self):
        return -1 if self.count == 0 else self.data[self.head]

    def rear(self):
        return -1 if self.count == 0 else self.data[(self.head + self.count - 1) % self.k]

    def is_empty(self):
        return self.count == 0

    def is_full(self):
        return self.count == self.k`,
      javascript: `class MyCircularQueue {
  constructor(k) {
    this.data = new Array(k).fill(0);
    this.k = k;
    this.head = 0;
    this.count = 0;
  }

  enqueue(value) {
    if (this.count === this.k) return false;
    this.data[(this.head + this.count) % this.k] = value;
    this.count++;
    return true;
  }

  dequeue() {
    if (this.count === 0) return false;
    this.head = (this.head + 1) % this.k;
    this.count--;
    return true;
  }

  front() {
    return this.count === 0 ? -1 : this.data[this.head];
  }

  rear() {
    return this.count === 0 ? -1 : this.data[(this.head + this.count - 1) % this.k];
  }

  isEmpty() {
    return this.count === 0;
  }

  isFull() {
    return this.count === this.k;
  }
}`,
      java: `class MyCircularQueue {
    int[] data;
    int k;
    int head = 0;
    int count = 0;

    MyCircularQueue(int k) {
        this.k = k;
        data = new int[k];
    }

    boolean enqueue(int value) {
        if (count == k) return false;
        data[(head + count) % k] = value;
        count++;
        return true;
    }

    boolean dequeue() {
        if (count == 0) return false;
        head = (head + 1) % k;
        count--;
        return true;
    }

    int front() {
        return count == 0 ? -1 : data[head];
    }

    int rear() {
        return count == 0 ? -1 : data[(head + count - 1) % k];
    }

    boolean isEmpty() {
        return count == 0;
    }

    boolean isFull() {
        return count == k;
    }
}`,
      cpp: `class MyCircularQueue {
public:
    vector<int> data;
    int k;
    int head = 0;
    int count = 0;

    MyCircularQueue(int k) {
        this->k = k;
        for (int i = 0; i < k; i++) data.push_back(0);
    }

    bool enqueue(int value) {
        if (count == k) return false;
        data[(head + count) % k] = value;
        count++;
        return true;
    }

    bool dequeue() {
        if (count == 0) return false;
        head = (head + 1) % k;
        count--;
        return true;
    }

    int front() {
        return count == 0 ? -1 : data[head];
    }

    int rear() {
        return count == 0 ? -1 : data[(head + count - 1) % k];
    }

    bool isEmpty() {
        return count == 0;
    }

    bool isFull() {
        return count == k;
    }
};`,
    },
    includes: {
      cpp: ["#include <string>", "#include <algorithm>"],
    },
  },
  166: {
    code: {
      python: `def stock_span(prices):
    stack = []
    out = []
    for p in prices:
        span = 1
        while stack and stack[-1][0] <= p:
            span += stack.pop()[1]
        stack.append((p, span))
        out.append(span)
    return out`,
      javascript: `function stockSpan(prices) {
  const stack = [];
  const out = [];
  for (const p of prices) {
    let span = 1;
    while (stack.length && stack[stack.length - 1][0] <= p) span += stack.pop()[1];
    stack.push([p, span]);
    out.push(span);
  }
  return out;
}`,
      java: `static int[] stockSpan(int[] prices) {
    int[] out = new int[prices.length];
    Stack<Integer> stack = new Stack<>();
    for (int i = 0; i < prices.length; i++) {
        while (!stack.isEmpty() && prices[stack.peek()] <= prices[i]) stack.pop();
        out[i] = stack.isEmpty() ? i + 1 : i - stack.peek();
        stack.push(i);
    }
    return out;
}`,
      cpp: `vector<int> stockSpan(vector<int>& prices) {
    vector<int> out(prices.size(), 0);
    stack<int> st;
    for (int i = 0; i < prices.size(); i++) {
        while (!st.empty() && prices[st.top()] <= prices[i]) st.pop();
        out[i] = st.empty() ? i + 1 : i - st.top();
        st.push(i);
    }
    return out;
}`,
    },
  },
  167: {
    code: {
      python: `def asteroid_collision(asteroids):
    stack = []
    for a in asteroids:
        alive = True
        while alive and a < 0 and stack and stack[-1] > 0:
            if stack[-1] < -a:
                stack.pop()
            elif stack[-1] == -a:
                stack.pop()
                alive = False
            else:
                alive = False
        if alive:
            stack.append(a)
    return stack`,
      javascript: `function asteroidCollision(asteroids) {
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
}`,
      java: `static int[] asteroidCollision(int[] asteroids) {
    List<Integer> stack = new ArrayList<>();
    for (int a : asteroids) {
        boolean alive = true;
        while (alive && a < 0 && !stack.isEmpty() && stack.get(stack.size() - 1) > 0) {
            int top = stack.get(stack.size() - 1);
            if (top < -a) stack.remove(stack.size() - 1);
            else if (top == -a) {
                stack.remove(stack.size() - 1);
                alive = false;
            } else {
                alive = false;
            }
        }
        if (alive) stack.add(a);
    }
    int[] out = new int[stack.size()];
    for (int i = 0; i < out.length; i++) out[i] = stack.get(i);
    return out;
}`,
      cpp: `vector<int> asteroidCollision(vector<int>& asteroids) {
    vector<int> st;
    for (int a : asteroids) {
        bool alive = true;
        while (alive && a < 0 && !st.empty() && st.back() > 0) {
            if (st.back() < -a) st.pop_back();
            else if (st.back() == -a) {
                st.pop_back();
                alive = false;
            } else {
                alive = false;
            }
        }
        if (alive) st.push_back(a);
    }
    return st;
}`,
    },
  },
  168: {
    code: {
      python: `def largest_rectangle(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        while stack and heights[stack[-1]] > h:
            height = heights[stack.pop()]
            left = stack[-1] + 1 if stack else 0
            best = max(best, height * (i - left))
        stack.append(i)
    return best`,
      javascript: `function largestRectangle(heights) {
  const stack = [];
  let best = 0;
  const bars = [...heights, 0];
  bars.forEach((h, i) => {
    while (stack.length && bars[stack[stack.length - 1]] > h) {
      const height = bars[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] + 1 : 0;
      best = Math.max(best, height * (i - left));
    }
    stack.push(i);
  });
  return best;
}`,
      java: `static int largestRectangle(int[] heights) {
    Stack<Integer> stack = new Stack<>();
    int best = 0;
    for (int i = 0; i <= heights.length; i++) {
        int h = i == heights.length ? 0 : heights[i];
        while (!stack.isEmpty() && heights[stack.peek()] > h) {
            int height = heights[stack.pop()];
            int left = stack.isEmpty() ? 0 : stack.peek() + 1;
            best = Math.max(best, height * (i - left));
        }
        stack.push(i);
    }
    return best;
}`,
      cpp: `int largestRectangle(vector<int>& heights) {
    stack<int> st;
    int best = 0;
    int n = heights.size();
    for (int i = 0; i <= n; i++) {
        int h = i == n ? 0 : heights[i];
        while (!st.empty() && heights[st.top()] > h) {
            int height = heights[st.top()];
            st.pop();
            int left = st.empty() ? 0 : st.top() + 1;
            best = max(best, height * (i - left));
        }
        st.push(i);
    }
    return best;
}`,
      c: `int largestRectangle(int heights[], int n) {
    int st[n + 1];
    int top = 0;
    int best = 0;
    for (int i = 0; i <= n; i++) {
        int h = i == n ? 0 : heights[i];
        while (top > 0 && heights[st[top - 1]] > h) {
            int height = heights[st[top - 1]];
            top--;
            int left = top == 0 ? 0 : st[top - 1] + 1;
            if (height * (i - left) > best) best = height * (i - left);
        }
        st[top] = i;
        top++;
    }
    return best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <string.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  169: {
    code: {
      python: `def calculate(s):
    result, sign, number = 0, 1, 0
    stack = []
    for ch in s:
        if ch.isdigit():
            number = number * 10 + int(ch)
        elif ch in "+-":
            result += sign * number
            number = 0
            sign = 1 if ch == "+" else -1
        elif ch == "(":
            stack.append((result, sign))
            result, sign = 0, 1
        elif ch == ")":
            result += sign * number
            number = 0
            old_result, old_sign = stack.pop()
            result = old_result + old_sign * result
    return result + sign * number`,
      javascript: `function calculate(s) {
  let result = 0;
  let sign = 1;
  let number = 0;
  const stack = [];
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
      const [oldResult, oldSign] = stack.pop();
      result = oldResult + oldSign * result;
    }
  }
  return result + sign * number;
}`,
      java: `static int calculate(String s) {
    int result = 0;
    int sign = 1;
    int number = 0;
    Stack<Integer> stack = new Stack<>();
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (Character.isDigit(c)) number = number * 10 + (c - '0');
        else if (c == '+' || c == '-') {
            result += sign * number;
            number = 0;
            sign = c == '+' ? 1 : -1;
        } else if (c == '(') {
            stack.push(result);
            stack.push(sign);
            result = 0;
            sign = 1;
        } else if (c == ')') {
            result += sign * number;
            number = 0;
            int oldSign = stack.pop();
            int oldResult = stack.pop();
            result = oldResult + oldSign * result;
        }
    }
    return result + sign * number;
}`,
      cpp: `int calculate(string s) {
    int result = 0;
    int sign = 1;
    int number = 0;
    stack<int> st;
    for (char c : s) {
        if (isdigit(c)) number = number * 10 + (c - '0');
        else if (c == '+' || c == '-') {
            result += sign * number;
            number = 0;
            sign = c == '+' ? 1 : -1;
        } else if (c == '(') {
            st.push(result);
            st.push(sign);
            result = 0;
            sign = 1;
        } else if (c == ')') {
            result += sign * number;
            number = 0;
            int oldSign = st.top();
            st.pop();
            int oldResult = st.top();
            st.pop();
            result = oldResult + oldSign * result;
        }
    }
    return result + sign * number;
}`,
      c: `int calculate(char s[]) {
    int st[2 * strlen(s) + 2];
    int top = 0;
    int result = 0;
    int sign = 1;
    int number = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = s[i];
        if (isdigit(c)) number = number * 10 + (c - '0');
        else if (c == '+' || c == '-') {
            result += sign * number;
            number = 0;
            sign = c == '+' ? 1 : -1;
        } else if (c == '(') {
            st[top] = result;
            st[top + 1] = sign;
            top += 2;
            result = 0;
            sign = 1;
        } else if (c == ')') {
            result += sign * number;
            number = 0;
            int oldSign = st[top - 1];
            int oldResult = st[top - 2];
            top -= 2;
            result = oldResult + oldSign * result;
        }
    }
    return result + sign * number;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
  170: {
    code: {
      python: `def longest_valid_parentheses(s):
    stack = [-1]
    best = 0
    for i, ch in enumerate(s):
        if ch == "(":
            stack.append(i)
        else:
            stack.pop()
            if not stack:
                stack.append(i)
            else:
                best = max(best, i - stack[-1])
    return best`,
      javascript: `function longestValidParentheses(s) {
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
}`,
      java: `static int longestValidParentheses(String s) {
    Stack<Integer> stack = new Stack<>();
    stack.push(-1);
    int best = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') stack.push(i);
        else {
            stack.pop();
            if (stack.isEmpty()) stack.push(i);
            else best = Math.max(best, i - stack.peek());
        }
    }
    return best;
}`,
      cpp: `int longestValidParentheses(string s) {
    stack<int> st;
    st.push(-1);
    int best = 0;
    for (int i = 0; i < s.size(); i++) {
        if (s[i] == '(') st.push(i);
        else {
            st.pop();
            if (st.empty()) st.push(i);
            else best = max(best, i - st.top());
        }
    }
    return best;
}`,
      c: `int longestValidParentheses(char s[]) {
    int st[strlen(s) + 2];
    int top = 0;
    st[top] = -1;
    top++;
    int best = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        if (s[i] == '(') {
            st[top] = i;
            top++;
        } else {
            top--;
            if (top == 0) {
                st[top] = i;
                top++;
            } else if (i - st[top - 1] > best) {
                best = i - st[top - 1];
            }
        }
    }
    return best;
}`,
    },
    includes: {
      c: ["#include <stdlib.h>", "#include <limits.h>", "#include <ctype.h>"],
    },
  },
};
