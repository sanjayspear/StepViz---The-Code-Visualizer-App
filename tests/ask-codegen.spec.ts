// "Ask about this" code requests (owner, 2026-12-06): the language named in the question wins (typos too), the
// reply is checked to be in that language, programs in languages StepViz cannot run are never run, and leaked
// tags ([P] ...) are cleaned out. All with a mocked model.
import { test, expect } from '@playwright/test';
import { runJs } from '../src/runner/js/runtime';
import { languageIn, looksLike, sanitizeAnswer, explanationFor, isRunnable } from '../src/ask/codegen';
import { askForCode, convertCode, cleanGeneral, codeMessages, extractCode, type Chat, type Runner } from '../src/ask/ai';
import { routeQuestion } from '../src/ask/intent';

const JAVA = 'public class Main {\n  public static void main(String[] args) {\n    String s = "hello";\n    System.out.println(new StringBuilder(s).reverse().toString());\n  }\n}';
const PY = 's = "hello"\nprint(s[::-1])';
const TS = 'const s: string = "hello";\nconsole.log(s.split("").reverse().join(""));';
const JS = 'const s = "hello";\nconsole.log(s.split("").reverse().join(""));';
const fence = (tag: string, code: string, note = 'Here is the program.') => `${note}\n\`\`\`${tag}\n${code}\n\`\`\``;
const bg = { language: 'typescript' as const, source: 'let x: number = 1;', history: [] };

test('the language named in the question wins, typos and case included; otherwise none', () => {
  const cases: [string, string | null][] = [
    ['write program to print reverse a given string using java prgram', 'java'],
    ['write program to reverse a string using java prgram', 'java'],
    ['reverse a string in Java', 'java'],
    ['write a javva program for fibonacci', 'java'],
    ['python code to sort a list', 'python'],
    ['in pyhton please', 'python'],
    ['write it in JS', 'javascript'],
    ['a javascript function to add numbers', 'javascript'],
    ['TypeScript version please', 'typescript'],
    ['in ts', 'typescript'],
    ['write a C program for factorial', 'c'],
    ['factorial in c++', 'cpp'],
    ['cpp code for bubble sort', 'cpp'],
    ['hello world in C#', 'csharp'],
    ['csharp hello world', 'csharp'],
    ['write it in golang', 'go'],
    ['a go program that prints primes', 'go'],
    ['rust program for fizzbuzz', 'rust'],
    ['kotlin hello world', 'kotlin'],
    ['write in swift', 'swift'],
    ['php code to reverse a string', 'php'],
    ['ruby script for fibonacci', 'ruby'],
    ['sql query to find duplicates', 'sql'],
    ['bash script to list files', 'bash'],
    ['write a program to print fibonacci numbers', null],
    ['write a program to compute c = a + b', null],
    ['go through a list and print each item', null],
  ];
  const wrong = cases.filter(([q, want]) => languageIn(q) !== want).map(([q, want]) => `${q}: got ${languageIn(q)}, want ${want}`);
  expect(wrong).toEqual([]);
  expect(routeQuestion('write program to reverse a string using java prgram', { selected: null, lineCount: 3, stepCount: 3, names: [] }).kind).toBe('code');
});

test('the prompt names the language explicitly; the student\'s own program is left out unless asked about', () => {
  const m = codeMessages('write program to reverse a string using java prgram', 'java', bg);
  expect(m.at(-1)!.content).toContain('Write the program in Java. Do not use any other language.');
  expect(m.map((x) => x.content).join('\n')).not.toContain('let x: number = 1;');
  expect(codeMessages('rewrite my code in python', 'python', bg).map((x) => x.content).join('\n')).toContain('let x: number = 1;');
});

test('the result is checked to be in the requested language', () => {
  expect(looksLike(JAVA, 'java', 'java')).toBe(true);
  expect(looksLike(TS, 'java', 'typescript')).toBe(false);
  expect(looksLike(TS, 'java', '')).toBe(false);
  expect(looksLike(PY, 'python', 'python')).toBe(true);
  expect(looksLike(JS, 'python', '')).toBe(false);
  expect(looksLike(JS, 'javascript', 'js')).toBe(true);
  expect(looksLike(TS, 'javascript', 'ts')).toBe(false);
  expect(looksLike(JS, 'typescript', 'javascript')).toBe(true);
  expect(looksLike('#include <stdio.h>\nint main() { printf("hi"); return 0; }', 'c', 'c')).toBe(true);
  expect(looksLike('#include <iostream>\nint main() { std::cout << "hi"; }', 'c', '')).toBe(false);
  expect(looksLike('package main\nimport "fmt"\nfunc main() { fmt.Println("hi") }', 'go', 'go')).toBe(true);
  expect(isRunnable('java')).toBe(true);
  expect(isRunnable('csharp')).toBe(false);
});

test('leaked tags are cleaned: the exact bad output "[P]Here is a simple ... [P]This program ..."', () => {
  const bad = '[P]Here is a simple Java program that reverses a string. [P]This program uses a StringBuilder.';
  expect(sanitizeAnswer(bad)).toBe('Here is a simple Java program that reverses a string.\n\nThis program uses a StringBuilder.');
  expect(cleanGeneral(bad)).toBe('Here is a simple Java program that reverses a string.\n\nThis program uses a StringBuilder.');
  expect(sanitizeAnswer('One.[BR]Two.[/P] Three <br/> Four [B]bold[/B]')).toBe('One.\n\nTwo.\n\n Three\n\n Four bold');
  expect(sanitizeAnswer('Look:[CODE=java]int x = 1;[/CODE]done')).toBe('Look:\n\n```java\nint x = 1;\n```\n\ndone');
  // code inside a fence is left alone (arr[P] is code)
  expect(sanitizeAnswer('[P]Text\n```java\nint v = arr[P];\n```')).toBe('Text\n```java\nint v = arr[P];\n```');
  // the explanation next to a program is cleaned too
  expect(extractCode(`[P]Here is a simple Java program. [P]This program prints the reverse.\n\`\`\`java\n${JAVA}\n\`\`\``, 'java')).toEqual({ code: JAVA, note: 'Here is a simple Java program. This program prints the reverse.', tag: 'java' });
});

test('the explanation must match the code\'s language: a Java answer does not say "TypeScript program"', () => {
  expect(explanationFor('Here is a TypeScript program that reverses a string. It uses a loop.', 'java')).toBe('It uses a loop.');
  expect(explanationFor('Here is a Java program. It prints the reverse.', 'java')).toBe('Here is a Java program. It prints the reverse.');
  expect(explanationFor('This JavaScript code works in TypeScript too.', 'typescript')).toBe('This JavaScript code works in TypeScript too.');
});

// ---- the whole flow with a mocked model ----
const replies = (list: string[]): { chat: Chat; asked: string[] } => {
  const asked: string[] = [];
  let n = 0;
  return {
    asked,
    chat: async (m) => {
      asked.push(m.at(-1)!.content);
      return list[Math.min(n++, list.length - 1)];
    },
  };
};
const runJsOnly: Runner = async (code, language) => {
  if (language !== 'javascript' && language !== 'typescript') return { ok: true, output: '(ran)' };
  const r = runJs(code.replace(/: string/g, ''), { maxSteps: 2000, maxSeconds: 5 });
  return r.status === 'ok' ? { ok: true, output: r.steps.at(-1)?.output ?? '' } : { ok: false, error: 'it crashed' };
};

test('"write program to reverse a string using java prgram" gives Java, even with a TypeScript editor', async () => {
  const m = replies([fence('java', JAVA)]);
  const r = await askForCode('write program to reverse a string using java prgram', 'typescript', bg, m.chat, runJsOnly);
  expect(r).toMatchObject({ state: 'verified', lang: 'java', code: JAVA });
});

test('a language StepViz cannot run is shown but never run', async () => {
  const cs = 'using System;\nclass P { static void Main() { Console.WriteLine("olleh"); } }';
  let ran = false;
  const r = await askForCode('reverse a string in C#', 'typescript', bg, replies([fence('csharp', cs)]).chat, async () => {
    ran = true;
    return { ok: true, output: '' };
  });
  expect(r).toMatchObject({ state: 'not-runnable', lang: 'csharp', code: cs });
  expect(ran).toBe(false);
  // Convert: translated into the editor's language, then checked as usual
  const c = await convertCode(cs, 'csharp', 'typescript', replies([fence('ts', TS)]).chat, runJsOnly);
  expect(c).toMatchObject({ state: 'verified', lang: 'typescript' });
});

test('"in python" gives Python; nothing named uses the editor\'s language', async () => {
  expect(await askForCode('reverse a string in python', 'typescript', bg, replies([fence('python', PY)]).chat, runJsOnly)).toMatchObject({ state: 'verified', lang: 'python' });
  expect(await askForCode('write a program to reverse a string', 'typescript', bg, replies([fence('typescript', TS)]).chat, runJsOnly)).toMatchObject({ state: 'verified', lang: 'typescript' });
});

test('a reply in the wrong language is retried once with a stricter prompt, then labelled', async () => {
  const ok = replies([fence('typescript', TS), fence('java', JAVA)]);
  expect(await askForCode('reverse a string in java', 'typescript', bg, ok.chat, runJsOnly)).toMatchObject({ state: 'verified', lang: 'java' });
  expect(ok.asked[1]).toMatch(/^That program is not in Java\. Write the whole program again in Java only/);
  const stubborn = replies([fence('typescript', TS), fence('typescript', TS)]);
  expect(await askForCode('reverse a string in java', 'typescript', bg, stubborn.chat, runJsOnly)).toMatchObject({ state: 'wrong-language', lang: 'java', code: TS });
  expect(stubborn.asked).toHaveLength(2);
});
