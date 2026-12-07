// Built-in examples. Sources are final: Factorial from section 6 of the spec,
// the other three as approved by the product owner; JavaScript versions of the
// same four programs (Phase 2).

export type CodeLanguage = 'python' | 'javascript' | 'typescript' | 'java' | 'cpp' | 'c';

export type ExampleId = 'factorial' | 'bubble-sort' | 'fibonacci' | 'for-loop';

export interface Example {
  id: ExampleId;
  /** Label on the "Try an example" chip. */
  chip: string;
  /** Program title in the Step-through top bar. */
  title: string;
  /** Python source */
  source: string;
  /** JavaScript version of the same program */
  jsSource: string;
  /** TypeScript version of the same program (the JavaScript one with types, on the same lines) */
  tsSource: string;
  /** Java version of the same program */
  javaSource: string;
  /** C++ version of the same program */
  cppSource: string;
  /** C version of the same program */
  cSource: string;
}

export const EXAMPLES: Example[] = [
  {
    id: 'factorial',
    chip: 'Factorial',
    title: 'factorial(3)',
    source: `def factorial(n):
    if n == 0:
        return 1
    return n * factorial(n - 1)

result = factorial(3)
print(result)`,
    jsSource: `function factorial(n) {
  if (n === 0) {
    return 1;
  }
  return n * factorial(n - 1);
}

const result = factorial(3);
console.log(result);`,
    tsSource: `function factorial(n: number): number {
  if (n === 0) {
    return 1;
  }
  return n * factorial(n - 1);
}

const result: number = factorial(3);
console.log(result);`,
    javaSource: `public class Main {
    static int factorial(int n) {
        if (n == 0) {
            return 1;
        }
        return n * factorial(n - 1);
    }

    public static void main(String[] args) {
        int result = factorial(3);
        System.out.println(result);
    }
}`,
    cppSource: `#include <iostream>
using namespace std;

int factorial(int n) {
    if (n == 0) {
        return 1;
    }
    return n * factorial(n - 1);
}

int main() {
    int result = factorial(3);
    cout << result << endl;
    return 0;
}`,
    cSource: `#include <stdio.h>

int factorial(int n) {
    if (n == 0) {
        return 1;
    }
    return n * factorial(n - 1);
}

int main() {
    int result = factorial(3);
    printf("%d\\n", result);
    return 0;
}`,
  },
  {
    id: 'bubble-sort',
    chip: 'Bubble sort',
    title: 'Bubble sort',
    source: `nums = [5, 2, 8, 1]
for i in range(len(nums)):
    for j in range(len(nums) - i - 1):
        if nums[j] > nums[j + 1]:
            nums[j], nums[j + 1] = nums[j + 1], nums[j]
print(nums)`,
    jsSource: `const nums = [5, 2, 8, 1];
for (let i = 0; i < nums.length; i++) {
  for (let j = 0; j < nums.length - i - 1; j++) {
    if (nums[j] > nums[j + 1]) {
      [nums[j], nums[j + 1]] = [nums[j + 1], nums[j]];
    }
  }
}
console.log(nums);`,
    tsSource: `const nums: number[] = [5, 2, 8, 1];
for (let i = 0; i < nums.length; i++) {
  for (let j = 0; j < nums.length - i - 1; j++) {
    if (nums[j] > nums[j + 1]) {
      [nums[j], nums[j + 1]] = [nums[j + 1], nums[j]];
    }
  }
}
console.log(nums);`,
    javaSource: `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] nums = {5, 2, 8, 1};
        for (int i = 0; i < nums.length; i++) {
            for (int j = 0; j < nums.length - i - 1; j++) {
                if (nums[j] > nums[j + 1]) {
                    int temp = nums[j];
                    nums[j] = nums[j + 1];
                    nums[j + 1] = temp;
                }
            }
        }
        System.out.println(Arrays.toString(nums));
    }
}`,
    cppSource: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {5, 2, 8, 1};
    for (int i = 0; i < nums.size(); i++) {
        for (int j = 0; j < nums.size() - i - 1; j++) {
            if (nums[j] > nums[j + 1]) {
                swap(nums[j], nums[j + 1]);
            }
        }
    }
    for (int x : nums) {
        cout << x << " ";
    }
    cout << endl;
    return 0;
}`,
    cSource: `#include <stdio.h>

int main() {
    int nums[4] = {5, 2, 8, 1};
    int n = 4;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n - i - 1; j++) {
            if (nums[j] > nums[j + 1]) {
                int temp = nums[j];
                nums[j] = nums[j + 1];
                nums[j + 1] = temp;
            }
        }
    }
    for (int i = 0; i < n; i++) {
        printf("%d ", nums[i]);
    }
    printf("\\n");
    return 0;
}`,
  },
  {
    id: 'fibonacci',
    chip: 'Fibonacci',
    title: 'fibonacci(5)',
    source: `a, b = 0, 1
for i in range(5):
    print(a)
    a, b = b, a + b`,
    jsSource: `let a = 0, b = 1;
for (let i = 0; i < 5; i++) {
  console.log(a);
  [a, b] = [b, a + b];
}`,
    tsSource: `let a: number = 0, b: number = 1;
for (let i = 0; i < 5; i++) {
  console.log(a);
  [a, b] = [b, a + b];
}`,
    javaSource: `public class Main {
    public static void main(String[] args) {
        int a = 0, b = 1;
        for (int i = 0; i < 5; i++) {
            System.out.println(a);
            int next = a + b;
            a = b;
            b = next;
        }
    }
}`,
    cppSource: `#include <iostream>
using namespace std;

int main() {
    int a = 0, b = 1;
    for (int i = 0; i < 5; i++) {
        cout << a << endl;
        int next = a + b;
        a = b;
        b = next;
    }
    return 0;
}`,
    cSource: `#include <stdio.h>

int main() {
    int a = 0, b = 1;
    for (int i = 0; i < 5; i++) {
        printf("%d\\n", a);
        int next = a + b;
        a = b;
        b = next;
    }
    return 0;
}`,
  },
  {
    id: 'for-loop',
    chip: 'For loop',
    title: 'For loop: sum of 1 to 3',
    source: `total = 0
for i in range(1, 4):
    total = total + i
print(total)`,
    jsSource: `let total = 0;
for (let i = 1; i <= 3; i++) {
  total = total + i;
}
console.log(total);`,
    tsSource: `let total: number = 0;
for (let i = 1; i <= 3; i++) {
  total = total + i;
}
console.log(total);`,
    javaSource: `public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 3; i++) {
            total = total + i;
        }
        System.out.println(total);
    }
}`,
    cppSource: `#include <iostream>
using namespace std;

int main() {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        total = total + i;
    }
    cout << total << endl;
    return 0;
}`,
    cSource: `#include <stdio.h>

int main() {
    int total = 0;
    for (int i = 1; i <= 3; i++) {
        total = total + i;
    }
    printf("%d\\n", total);
    return 0;
}`,
  },
];

export const DEFAULT_EXAMPLE = EXAMPLES[0];

export function sourceOf(example: Example, language: CodeLanguage): string {
  if (language === 'javascript') return example.jsSource;
  if (language === 'typescript') return example.tsSource;
  if (language === 'java') return example.javaSource;
  if (language === 'cpp') return example.cppSource;
  if (language === 'c') return example.cSource;
  return example.source;
}

/** The example whose source (in either language) is exactly the given text, if any. */
export function exampleForSource(source: string): Example | undefined {
  return EXAMPLES.find((e) => [e.source, e.jsSource, e.tsSource, e.javaSource, e.cppSource, e.cSource].includes(source));
}

/** Title for the Step-through top bar. */
export function titleForSource(source: string): string {
  return exampleForSource(source)?.title ?? 'Your code';
}

/**
 * The starter program for each language (owner, 2026-12-07): what Home shows on load and after
 * Reset, and what switching language loads. It is Factorial, the spec's sample, in that language.
 */
export const DEFAULT_PROGRAMS: Record<CodeLanguage, string> = {
  python: sourceOf(DEFAULT_EXAMPLE, 'python'),
  javascript: sourceOf(DEFAULT_EXAMPLE, 'javascript'),
  typescript: sourceOf(DEFAULT_EXAMPLE, 'typescript'),
  java: sourceOf(DEFAULT_EXAMPLE, 'java'),
  cpp: sourceOf(DEFAULT_EXAMPLE, 'cpp'),
  c: sourceOf(DEFAULT_EXAMPLE, 'c'),
};
