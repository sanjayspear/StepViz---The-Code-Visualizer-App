// Module 12: In real projects. Content only; checked by tests/learnts-content.spec.ts against the
// real React, Express, Jest and Playwright types (dev dependencies, never shipped to the site).
import type { ModuleLessons } from '../types';

export const REAL_PROJECTS: ModuleLessons = {
  slug: 'in-real-projects',
  interview:
    'Expect questions on typing React props and events, Express handlers, typed mocks, sharing API contracts and keeping type-checking fast. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'React components',
      title: 'React components and props',
      plain: [
        'A React component is a function that takes props and returns what to show. In TypeScript you describe the props with a type, and every place that uses the component is checked against it.',
        'Optional props get a `?` and often a default value in the parameter list. `children` is typed as `React.ReactNode`, which covers text, elements, lists and nothing.',
        'You rarely need `React.FC`; a plain function with typed props is clearer and handles generics better.',
        'Files with JSX use the .tsx extension, and tsconfig sets `"jsx": "react-jsx"`.',
      ],
      comparison: {
        title: 'an order form for a cake',
        text: 'A bakery\'s cake form lists what you must fill in (flavour), what is optional (writing on top) and the box for anything extra (decorations). Props are that form: the component knows exactly what it will get.',
      },
      tsx: true,
      runs: false,
      code: `import type { ReactNode } from "react";

type ButtonProps = {
  label: string;
  variant?: "primary" | "outline";
  children?: ReactNode;
};

export function Button({ label, variant = "primary", children }: ButtonProps) {
  return (
    <button className={variant}>
      {label}
      {children}
    </button>
  );
}

export const save = <Button label="Save" variant="outline" />;`,
      steps: [
        {
          line: 3,
          text: 'The props type: label is required, variant optional, children anything React can show.',
          boxes: [{ name: 'ButtonProps', value: '{ label: string; variant?: "primary" | "outline"; children?: ReactNode; }', kind: 'type', shape: true }],
        },
        {
          line: 9,
          text: 'A default value makes variant always defined inside the component.',
          boxes: [{ name: 'variant', value: '"primary" | "outline"', kind: 'type', at: 11 }],
        },
        {
          line: 18,
          text: 'Using the component checks its props: a missing label or a wrong variant is an error here. The result is a JSX element (the compiler writes it as Element).',
          boxes: [{ name: 'save', value: 'Element', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'A missing required prop',
          why: 'label is required, so leaving it out is caught where the component is used.',
          avoid: 'const b = <Button variant="outline" />;',
          avoidError: 2741,
          better: 'const b = <Button label="Save" variant="outline" />;',
          context: 'import type { JSX } from "react";\ndeclare function Button(props: { label: string; variant?: "primary" | "outline" }): JSX.Element;',
        },
        {
          title: 'A value outside the prop\'s union',
          why: 'variant only accepts the listed values.',
          avoid: 'const b = <Button label="Save" variant="danger" />;',
          avoidError: 2322,
          better: 'const b = <Button label="Save" variant="primary" />;',
          context: 'import type { JSX } from "react";\ndeclare function Button(props: { label: string; variant?: "primary" | "outline" }): JSX.Element;',
        },
      ],
      recap: [
        'Describe props with a type; every use is checked.',
        'Optional props get `?`, often with a default.',
        'Type children as `ReactNode`; prefer plain functions over React.FC.',
      ],
    },
    {
      tab: 'Hooks and events',
      title: 'React hooks and events',
      plain: [
        '`useState(0)` infers number from the starting value. When the start does not show every possibility, give the type: `useState<User | null>(null)`.',
        '`useRef<HTMLInputElement>(null)` gives a ref whose `.current` is the element or null; check for null before using it.',
        'Event handlers have specific types: `React.ChangeEvent<HTMLInputElement>` for an input\'s change, `React.FormEvent<HTMLFormElement>` for a submit. Written inline in JSX, they are inferred.',
        'Typing these correctly gives you autocomplete on `event.target.value` and catches handlers attached to the wrong element.',
      ],
      comparison: {
        title: 'labelled drawers',
        text: 'useState is a drawer with a label. If you start with an empty drawer, the label must say what may go in later ("user or nothing"); otherwise everyone assumes it holds nothing forever.',
      },
      tsx: true,
      runs: false,
      code: `import { useRef, useState, type ChangeEvent } from "react";

type User = { name: string };

export function NameForm() {
  const [user, setUser] = useState<User | null>(null);
  const [count, setCount] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    setUser({ name: event.target.value });
    setCount(count + 1);
  }

  return <input ref={input} onChange={onChange} placeholder={user?.name ?? "Your name"} />;
}`,
      steps: [
        {
          line: 6,
          text: 'Starting from null, the type must say what may come later.',
          boxes: [{ name: 'user', value: 'User | null', kind: 'type' }],
        },
        {
          line: 7,
          text: 'Starting from 0 is enough to infer number.',
          boxes: [{ name: 'count', value: 'number', kind: 'type' }],
        },
        {
          line: 8,
          text: 'The ref holds the input element, or null before React attaches it.',
          boxes: [{ name: 'input', value: 'RefObject<HTMLInputElement | null>', kind: 'type' }],
        },
        {
          line: 11,
          text: 'The event type gives event.target.value as a string.',
          boxes: [{ name: 'value', value: 'string', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'useState(null) without a type',
          why: 'The state is inferred as null forever, so setting a user is an error.',
          avoid: 'import { useState } from "react";\nfunction F() {\n  const [user, setUser] = useState(null);\n  setUser({ name: "Ada" });\n}',
          avoidError: 2353,
          better: 'import { useState } from "react";\nfunction F() {\n  const [user, setUser] = useState<{ name: string } | null>(null);\n  setUser({ name: "Ada" });\n}',
        },
        {
          title: 'Using a ref without a null check',
          why: 'current is null until React attaches the element.',
          avoid: 'import { useRef } from "react";\nfunction F() {\n  const input = useRef<HTMLInputElement>(null);\n  input.current.focus();\n}',
          avoidError: 18047,
          better: 'import { useRef } from "react";\nfunction F() {\n  const input = useRef<HTMLInputElement>(null);\n  input.current?.focus();\n}',
        },
      ],
      recap: [
        'Give useState a type when the start value does not show every case.',
        'Refs start as null; check before use.',
        'Use React\'s event types, e.g. ChangeEvent<HTMLInputElement>.',
      ],
    },
    {
      tab: 'Node and Express',
      title: 'Typing an Express API',
      plain: [
        'Express handlers get `req` and `res`. Their types are generic: `Request<Params, ResBody, ReqBody, Query>` describes the URL parameters, the response body, the request body and the query string.',
        'Typing the response body (`Response<UserDto>`) means `res.json(...)` only accepts the shape you promised to clients.',
        'The request body type is a promise, not a check: Express does not validate JSON. Parse `req.body` with a schema (module 9) before trusting it.',
        'Route parameters arrive as strings; convert and check them (`Number(req.params.id)`).',
      ],
      comparison: {
        title: 'a reception desk',
        text: 'The reception desk has forms for visitors (the request) and a fixed format for replies (the response). Labelling the reply forms means nobody hands out a wrong one. But the visitor\'s form must still be checked: anyone can write anything on it.',
      },
      runs: false,
      code: `import express, { type Request, type Response } from "express";

type UserDto = { id: number; name: string };

const app = express();
app.use(express.json());

app.get("/users/:id", (req: Request<{ id: string }>, res: Response<UserDto>) => {
  const id = Number(req.params.id);
  res.json({ id, name: "Ada" });
});`,
      steps: [
        {
          line: 8,
          text: 'The URL parameter id is typed, and always a string.',
          boxes: [{ name: 'req', value: 'Request<{ id: string; }, any, any, ParsedQs, Record<string, any>>', kind: 'type' }],
        },
        {
          line: 9,
          text: 'Convert the string before using it as a number.',
          boxes: [{ name: 'id', value: 'number', kind: 'type' }],
        },
        {
          line: 10,
          text: 'res.json only accepts a UserDto, so the response shape cannot drift from what clients expect.',
          boxes: [{ name: 'res', value: 'Response<UserDto, Record<string, any>>', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Sending the wrong response shape',
          why: 'Response<UserDto> checks every res.json call.',
          avoid: 'import type { Response } from "express";\nfunction h(res: Response<{ id: number; name: string }>) {\n  res.json({ id: "1", name: "Ada" });\n}',
          avoidError: 2322,
          better: 'import type { Response } from "express";\nfunction h(res: Response<{ id: number; name: string }>) {\n  res.json({ id: 1, name: "Ada" });\n}',
        },
        {
          title: 'Trusting req.body because it has a type',
          why: 'It compiles, but Express does not check JSON: a client can send anything.',
          avoid: 'import type { Request } from "express";\nfunction h(req: Request<{}, unknown, { age: number }>) {\n  return req.body.age + 1;\n}',
          better: 'import type { Request } from "express";\nimport { z } from "zod";\nconst Body = z.object({ age: z.number() });\nfunction h(req: Request) {\n  return Body.parse(req.body).age + 1;\n}',
        },
      ],
      recap: [
        '`Request<Params, ResBody, ReqBody, Query>` and `Response<Body>` type handlers.',
        'Typed responses keep the API contract.',
        'Request bodies are unchecked: validate them.',
      ],
    },
    {
      tab: 'Testing with Jest',
      title: 'Typed tests and mocks with Jest',
      plain: [
        'With `@types/jest` (and `"types": ["jest"]` in the test tsconfig), describe, it and expect are typed: `expect(total).toBe(...)` knows what total is.',
        '`jest.fn<(id: number) => Promise<User>>()` creates a typed mock: `mockResolvedValue` only accepts a User, so mocks cannot drift from the real function.',
        'Typing mocks matters most when the real function changes: the tests stop compiling instead of passing with stale fake data.',
        'Keep test files strict too. A `// @ts-expect-error` in a test is a good way to prove that some misuse is rejected at compile time.',
      ],
      comparison: {
        title: 'a stunt double',
        text: 'A stunt double must match the actor\'s height and costume, or the scene looks wrong. A typed mock is a stunt double checked against the real function: same shape, every time.',
      },
      options: { types: ['jest'] },
      runs: false,
      code: `type User = { id: number; name: string };

function greet(user: User): string {
  return "Hi " + user.name;
}

const loadUser = jest.fn<Promise<User>, [number]>();
loadUser.mockResolvedValue({ id: 1, name: "Ada" });

describe("greet", () => {
  it("uses the name", async () => {
    const user = await loadUser(1);
    expect(greet(user)).toBe("Hi Ada");
  });
});`,
      steps: [
        {
          line: 7,
          text: 'A typed mock: it takes a number and resolves to a User.',
          boxes: [{ name: 'loadUser', value: 'Mock<Promise<User>, [number], any>', kind: 'type' }],
        },
        {
          line: 8,
          text: 'mockResolvedValue only accepts a User, so the fake data matches the real shape.',
          boxes: [],
        },
        {
          line: 12,
          text: 'The awaited mock result is a User, so greet accepts it.',
          boxes: [{ name: 'user', value: 'User', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Fake data that does not match the type',
          why: 'The typed mock rejects a User without a name.',
          avoid: 'type User = { id: number; name: string };\nconst loadUser = jest.fn<Promise<User>, [number]>();\nloadUser.mockResolvedValue({ id: 1 });',
          avoidError: 2345,
          better: 'type User = { id: number; name: string };\nconst loadUser = jest.fn<Promise<User>, [number]>();\nloadUser.mockResolvedValue({ id: 1, name: "Ada" });',
        },
        {
          title: 'Untyped mocks',
          why: 'It compiles, but an untyped jest.fn() accepts any fake data, so tests pass with shapes the real code never returns.',
          avoid: 'const loadUser = jest.fn();\nloadUser.mockResolvedValue({ nmae: "Ada" });',
          better: 'type User = { id: number; name: string };\nconst loadUser = jest.fn<Promise<User>, [number]>();\nloadUser.mockResolvedValue({ id: 1, name: "Ada" });',
        },
      ],
      recap: [
        'Load test globals with `"types": ["jest"]`.',
        'Type mocks with jest.fn<Return, Args>() so fake data matches the real shape.',
        'Keep tests strict; they should break when contracts change.',
      ],
    },
    {
      tab: 'Testing with Playwright',
      title: 'End-to-end tests with Playwright',
      plain: [
        'Playwright tests drive a real browser. Its test runner, `@playwright/test`, ships its own types: `page`, `expect` and the fixtures are all typed.',
        'Prefer locators that read like a user: `page.getByRole("button", { name: "Save" })`. Their methods and web-first assertions (`await expect(locator).toBeVisible()`) are typed and wait automatically.',
        'Custom fixtures can be typed with `test.extend<{ loggedIn: Page }>(...)`, so every test that asks for loggedIn gets a ready page.',
        'Almost every Playwright call returns a promise. A missing await is the most common bug, which is why no-floating-promises (module 11) belongs in test code too.',
      ],
      comparison: {
        title: 'a mystery shopper',
        text: 'A mystery shopper uses the shop exactly like a customer: finds the button by its label, clicks, checks the receipt. A Playwright test is a typed mystery shopper for your app.',
      },
      runs: false,
      code: `import { test, expect, type Page } from "@playwright/test";

async function addItem(page: Page, name: string): Promise<void> {
  await page.getByLabel("Item").fill(name);
  await page.getByRole("button", { name: "Add" }).click();
}

test("adds an item", async ({ page }) => {
  await page.goto("/");
  await addItem(page, "Milk");
  await expect(page.getByRole("listitem")).toHaveText(["Milk"]);
});`,
      steps: [
        {
          line: 3,
          text: 'A helper typed with Playwright\'s Page.',
          boxes: [{ name: 'addItem', value: '(page: Page, name: string) => Promise<void>', kind: 'type' }],
        },
        {
          line: 8,
          text: 'The page fixture is typed by the test runner.',
          boxes: [{ name: 'page', value: 'Page', kind: 'type' }],
        },
        {
          line: 11,
          text: 'A web-first assertion: it waits until the list shows Milk.',
          boxes: [],
        },
      ],
      mistakes: [
        {
          title: 'A wrong option name',
          why: 'Locator options are typed, so a typo is caught before the test runs.',
          avoid: 'import { test } from "@playwright/test";\ntest("t", async ({ page }) => {\n  await page.getByRole("button", { label: "Add" }).click();\n});',
          avoidError: 2353,
          better: 'import { test } from "@playwright/test";\ntest("t", async ({ page }) => {\n  await page.getByRole("button", { name: "Add" }).click();\n});',
        },
        {
          title: 'Forgetting await',
          why: 'It compiles, but the click may not have happened when the next line runs; the test is flaky. no-floating-promises catches it.',
          avoid: 'import { test } from "@playwright/test";\ntest("t", async ({ page }) => {\n  page.getByRole("button", { name: "Add" }).click();\n});',
          better: 'import { test } from "@playwright/test";\ntest("t", async ({ page }) => {\n  await page.getByRole("button", { name: "Add" }).click();\n});',
        },
      ],
      recap: [
        '@playwright/test ships its own types for page, expect and fixtures.',
        'Use role and label locators and web-first assertions.',
        'Await every call; lint for floating promises.',
      ],
    },
    {
      tab: 'APIs and performance',
      title: 'Typing API contracts, and keeping the checker fast',
      plain: [
        'An API is a contract between client and server. Write it once, as types in a shared package (or generate them from an OpenAPI schema), and import it on both sides, so a change breaks the build instead of production.',
        'A route map typed with `satisfies` keeps every route checked while its exact keys stay known: `routes["/users"].response` is precise.',
        'Big projects can make the checker slow. The usual culprits: huge unions and template literal explosions, deep conditional types, and large intersections. Prefer interfaces that extend each other over long `&` chains, and write return types on exported functions.',
        '`tsc --extendedDiagnostics` shows where time goes, and `--generateTrace` produces a trace you can open in a browser to find the slow types.',
      ],
      comparison: {
        title: 'a contract both sides sign',
        text: 'A contract signed by both parties, kept in one place, is better than two people remembering what they agreed. A shared API type is the signed contract; generated types are a lawyer copying it exactly.',
      },
      extra: [
        {
          label: 'Finding slow types',
          lang: 'shell',
          code: 'npx tsc --noEmit --extendedDiagnostics\nnpx tsc --noEmit --generateTrace trace',
        },
      ],
      code: `type UserDto = { id: number; name: string };

const routes = {
  "/users": { method: "GET", response: [] as UserDto[] },
  "/health": { method: "GET", response: { ok: true } },
} satisfies Record<string, { method: "GET" | "POST"; response: unknown }>;

type Routes = typeof routes;
type UsersResponse = Routes["/users"]["response"];

const health = routes["/health"].response.ok;`,
      steps: [
        {
          line: 3,
          text: 'satisfies checks every route has a method and a response, without losing the exact keys.',
          boxes: [{ name: 'routes', value: '{ "/users": { method: "GET"; response: UserDto[]; }; "/health": { method: "GET"; response: { ok: boolean; }; }; }', kind: 'type' }],
        },
        {
          line: 9,
          text: 'Each route\'s response type can be read off the map: the client and server share it.',
          boxes: [{ name: 'UsersResponse', value: 'UserDto[]', kind: 'type', expand: true }],
        },
        {
          line: 11,
          text: 'Precise all the way down: health is a boolean.',
          boxes: [
            { name: 'health', value: 'boolean', kind: 'type' },
            { name: 'health', value: 'true', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'A route the contract does not allow',
          why: 'satisfies rejects a method outside the contract.',
          avoid: 'const routes = {\n  "/x": { method: "PATCH", response: 1 },\n} satisfies Record<string, { method: "GET" | "POST"; response: unknown }>;',
          avoidError: 2322,
          better: 'const routes = {\n  "/x": { method: "POST", response: 1 },\n} satisfies Record<string, { method: "GET" | "POST"; response: unknown }>;',
        },
        {
          title: 'Long intersection chains',
          why: 'It compiles, but intersections are re-computed and flattened each time they are used; interfaces that extend are cached and cheaper in big codebases.',
          avoid: 'type A = { a: string };\ntype B = { b: string };\ntype C = { c: string };\ntype All = A & B & C & { d: string };',
          better: 'interface A { a: string }\ninterface B { b: string }\ninterface C { c: string }\ninterface All extends A, B, C {\n  d: string;\n}',
        },
      ],
      recap: [
        'Share API types between client and server, or generate them.',
        '`satisfies` checks a route map and keeps its exact types.',
        'Watch for huge unions and long intersections; measure with --extendedDiagnostics.',
      ],
    },
  ],
};
