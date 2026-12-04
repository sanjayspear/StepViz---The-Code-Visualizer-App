// Module 9: Async, errors, validation. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const ASYNC_ERRORS: ModuleLessons = {
  slug: 'async-errors-validation',
  interview:
    'Expect questions on typing promises, `unknown` in catch, and validating data at the boundary with a schema. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Promises',
      title: 'Typing promises and async functions',
      plain: [
        'A Promise is a value that arrives later. Its type says what it will hold: `Promise<User>` will give a User.',
        'An `async` function always returns a Promise. If its body returns a User, its type is `Promise<User>`, whether or not you write that.',
        '`await` unwraps a promise inside an async function: `await loadUser(1)` is a User.',
        'Write the return type of exported async functions (`Promise<User>`), so a change in the body cannot change your API silently.',
      ],
      comparison: {
        title: 'an order number at a food stall',
        text: 'You pay and get an order number: not food yet, but a promise of food. Promise<Burger> is the order number for a burger; await is waiting at the counter until it arrives.',
      },
      runs: false,
      code: `type User = { id: number; name: string };

async function loadUser(id: number): Promise<User> {
  return { id, name: "Ada" };
}

async function greeting(id: number) {
  const user = await loadUser(id);
  return "Hi " + user.name;
}

const pending = loadUser(1);
const text = greeting(1);`,
      steps: [
        {
          line: 3,
          text: 'The body returns a User, so the async function returns a Promise of one.',
          boxes: [{ name: 'loadUser', value: '(id: number) => Promise<User>', kind: 'type' }],
        },
        {
          line: 8,
          text: 'await unwraps the promise: user is a plain User.',
          boxes: [{ name: 'user', value: 'User', kind: 'type' }],
        },
        {
          line: 12,
          text: 'Without await, you hold the promise itself, not the user.',
          boxes: [{ name: 'pending', value: 'Promise<User>', kind: 'type' }],
        },
        {
          line: 13,
          text: 'greeting has no written return type: TypeScript infers Promise<string> from its body.',
          boxes: [{ name: 'text', value: 'Promise<string>', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Using a promise as if it were the value',
          why: 'Without await, user is a Promise, which has no name.',
          avoid: 'async function show() {\n  const user = loadUser(1);\n  return user.name;\n}',
          avoidError: 2339,
          better: 'async function show() {\n  const user = await loadUser(1);\n  return user.name;\n}',
          context: 'declare function loadUser(id: number): Promise<{ name: string }>;',
        },
        {
          title: 'Promising the wrong type',
          why: 'The return type says Promise<User>, but the body returns a string.',
          avoid: 'async function loadUser(): Promise<{ name: string }> {\n  return "Ada";\n}',
          avoidError: 2322,
          better: 'async function loadUser(): Promise<{ name: string }> {\n  return { name: "Ada" };\n}',
        },
      ],
      recap: [
        '`Promise<T>` will give a T later.',
        'async functions always return a Promise.',
        '`await` unwraps a promise to its value.',
      ],
    },
    {
      tab: 'Promise.all',
      title: 'Running promises together',
      plain: [
        '`Promise.all([a, b])` waits for several promises at once and gives back their results in order. TypeScript types the result as a tuple: `[User, Order[]]`, each position with its own type.',
        'If one promise rejects, Promise.all rejects. `Promise.allSettled` waits for all of them and tells you, for each, whether it succeeded: `{ status: "fulfilled", value }` or `{ status: "rejected", reason }`.',
        'Awaiting one by one makes requests wait for each other; Promise.all lets independent requests run at the same time.',
        'The settled results are a discriminated union on status, so checking status narrows to value or reason.',
      ],
      comparison: {
        title: 'ordering at several counters',
        text: 'At a food court you can queue at the burger stand, then at the drinks stand, or ask a friend to queue at one while you queue at the other. Promise.all is queuing at both counters at once.',
      },
      runs: false,
      code: `declare function loadUser(id: number): Promise<{ name: string }>;
declare function loadOrders(id: number): Promise<number[]>;

async function dashboard(id: number) {
  const [user, orders] = await Promise.all([loadUser(id), loadOrders(id)]);
  const results = await Promise.allSettled([loadUser(id)]);
  const first = results[0];
  const name = first.status === "fulfilled" ? first.value.name : "unknown";
  return user.name + ": " + orders.length + " orders, " + name;
}`,
      steps: [
        {
          line: 5,
          text: 'Both requests run at once. The result is a tuple, so user and orders each keep their own type.',
          boxes: [
            { name: 'user', value: '{ name: string; }', kind: 'type' },
            { name: 'orders', value: 'number[]', kind: 'type' },
          ],
        },
        {
          line: 7,
          text: 'allSettled gives a result for each promise, fulfilled or rejected.',
          boxes: [{ name: 'first', value: 'PromiseSettledResult<{ name: string; }>', kind: 'type' }],
        },
        {
          line: 8,
          text: 'Checking status narrows the union: only a fulfilled result has value.',
          boxes: [{ name: 'name', value: 'string', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Reading value without checking status',
          why: 'A rejected result has a reason, not a value, so the union must be narrowed first.',
          avoid: 'async function f() {\n  const [r] = await Promise.allSettled([loadUser(1)]);\n  return r.value.name;\n}',
          avoidError: 2339,
          better: 'async function f() {\n  const [r] = await Promise.allSettled([loadUser(1)]);\n  return r.status === "fulfilled" ? r.value.name : "unknown";\n}',
          context: 'declare function loadUser(id: number): Promise<{ name: string }>;',
        },
        {
          title: 'Awaiting independent requests one by one',
          why: 'It compiles, but the second request waits for the first for no reason.',
          avoid: 'async function f() {\n  const user = await loadUser(1);\n  const orders = await loadOrders(1);\n  return [user, orders] as const;\n}',
          better: 'async function f() {\n  return Promise.all([loadUser(1), loadOrders(1)]);\n}',
          context: 'declare function loadUser(id: number): Promise<{ name: string }>;\ndeclare function loadOrders(id: number): Promise<number[]>;',
        },
      ],
      recap: [
        '`Promise.all` runs promises together and types the results as a tuple.',
        '`Promise.allSettled` reports each result; narrow on status.',
        'Run independent requests together.',
      ],
    },
    {
      tab: 'unknown in catch',
      title: 'Errors are unknown',
      plain: [
        'In JavaScript, anything can be thrown: an Error, a string, a number, even undefined. So with strict mode (`useUnknownInCatchVariables`), the variable in `catch (err)` has the type `unknown`.',
        'You must narrow it before use. `err instanceof Error` gives you message and stack; anything else can be turned into text with String(err).',
        'A small helper, `messageOf(err: unknown): string`, keeps every catch block short and safe.',
        'Never annotate `catch (err: Error)`: TypeScript does not allow it, because it could not check that promise.',
      ],
      comparison: {
        title: 'a lost-and-found box',
        text: 'Anything can end up in the lost-and-found box: a phone, a glove, a note. Before you hand something back, you look at what it is. A caught error is that box: check what it is first.',
      },
      code: `function messageOf(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

function save(): void {
  throw new Error("Disk full");
}

let message = "";
try {
  save();
} catch (err) {
  message = messageOf(err);
}`,
      steps: [
        {
          line: 1,
          text: 'The helper takes unknown, because that is what a catch gives you.',
          boxes: [{ name: 'messageOf', value: '(err: unknown) => string', kind: 'type' }],
        },
        {
          line: 3,
          text: 'After instanceof, err is an Error, so message is available.',
          boxes: [{ name: 'err', value: 'Error', kind: 'type' }],
        },
        {
          line: 15,
          text: 'In the catch, err is unknown under strict mode: the compiler cannot know what save threw.',
          boxes: [{ name: 'err', value: 'unknown', kind: 'type' }],
        },
        {
          line: 16,
          text: 'save threw an Error, so messageOf returns its message.',
          boxes: [
            { name: 'message', value: 'string', kind: 'type' },
            { name: 'message', value: '"Disk full"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Using err.message without a check',
          why: 'err is unknown, so reading message is an error until you narrow it.',
          avoid: 'try {\n  JSON.parse("x");\n} catch (err) {\n  console.log(err.message);\n}',
          avoidError: 18046,
          better: 'try {\n  JSON.parse("x");\n} catch (err) {\n  console.log(err instanceof Error ? err.message : String(err));\n}',
        },
        {
          title: 'Annotating the catch variable',
          why: 'Only unknown or any are allowed, because nothing guarantees an Error was thrown.',
          avoid: 'try {\n  JSON.parse("x");\n} catch (err: Error) {\n  console.log(err.message);\n}',
          avoidError: 1196,
          better: 'try {\n  JSON.parse("x");\n} catch (err: unknown) {\n  console.log(String(err));\n}',
        },
      ],
      recap: [
        'With strict mode, caught errors are `unknown`.',
        'Narrow with `instanceof Error` before reading message.',
        'A messageOf helper keeps catch blocks short.',
      ],
    },
    {
      tab: 'Result types',
      title: 'Result types instead of throwing',
      plain: [
        'A thrown error does not appear in a function\'s type: callers cannot see that it might fail. A Result type makes failure part of the return type: `{ ok: true; value: T } | { ok: false; error: E }`.',
        'Callers must check ok before they can reach value, so failure handling cannot be forgotten.',
        'This is a discriminated union (module 3), with ok as the tag.',
        'Use it for expected failures (invalid input, not found). Keep throwing for bugs and truly exceptional cases.',
      ],
      comparison: {
        title: 'a parcel with a delivery slip',
        text: 'Instead of a courier who sometimes just never comes (a throw), every delivery comes with a slip: "delivered" with the parcel, or "failed" with the reason. You read the slip before you open anything.',
      },
      code: `type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function parseAge(text: string): Result<number> {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 0) {
    return { ok: false, error: "Not an age: " + text };
  }
  return { ok: true, value: n };
}

const good = parseAge("36");
const bad = parseAge("abc");
const shown = bad.ok ? String(bad.value) : bad.error;`,
      steps: [
        {
          line: 3,
          text: 'The type tells every caller this can fail.',
          boxes: [{ name: 'parseAge', value: '(text: string) => Result<number>', kind: 'type' }],
        },
        {
          line: 11,
          text: 'A valid age gives ok: true and the value.',
          boxes: [{ name: 'good', value: '{ok: true, value: 36}', kind: 'value' }],
        },
        {
          line: 12,
          text: 'An invalid one gives ok: false and a reason; nothing is thrown.',
          boxes: [{ name: 'bad', value: '{ok: false, error: "Not an age: abc"}', kind: 'value' }],
        },
        {
          line: 13,
          text: 'Checking ok narrows the union: value only exists on success.',
          boxes: [
            { name: 'shown', value: 'string', kind: 'type' },
            { name: 'shown', value: '"Not an age: abc"', kind: 'value' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Reading value before checking ok',
          why: 'value only exists on the success member.',
          avoid: 'const age = parseAge("x").value;',
          avoidError: 2339,
          better: 'const r = parseAge("x");\nconst age = r.ok ? r.value : 0;',
          context: 'type Result<T> = { ok: true; value: T } | { ok: false; error: string };\ndeclare function parseAge(text: string): Result<number>;',
        },
        {
          title: 'Throwing for an expected failure',
          why: 'It compiles, but nothing in the type warns callers that bad input throws.',
          avoid: 'function parseAge(text: string): number {\n  const n = Number(text);\n  if (Number.isNaN(n)) throw new Error("bad");\n  return n;\n}',
          better: 'type Result<T> = { ok: true; value: T } | { ok: false; error: string };\nfunction parseAge(text: string): Result<number> {\n  const n = Number(text);\n  return Number.isNaN(n) ? { ok: false, error: "bad" } : { ok: true, value: n };\n}',
        },
      ],
      recap: [
        'A Result type puts failure in the return type.',
        'Callers must check ok before reading value.',
        'Use it for expected failures; throw for bugs.',
      ],
    },
    {
      tab: 'Validation with Zod',
      title: 'Runtime validation with Zod',
      plain: [
        'Types disappear at run time, so they cannot check data from a server, a form or a file. A schema library such as Zod checks it while the program runs.',
        'You describe the shape once as a schema, `z.object({ name: z.string(), age: z.number() })`, and get the type from it with `z.infer<typeof User>`. One source of truth: the check and the type can never disagree.',
        '`User.parse(data)` returns the checked value or throws a detailed error. `User.safeParse(data)` never throws: it returns `{ success: true, data }` or `{ success: false, error }`.',
        'Validate at the boundary, where data enters your program. Inside, everything is already typed and trusted.',
      ],
      comparison: {
        title: 'airport security',
        text: 'Security checks every bag once, at the entrance. Inside the terminal nobody checks again, because everything inside has passed. A schema is security at the edge of your program.',
      },
      runs: false,
      code: `import { z } from "zod";

const User = z.object({
  name: z.string(),
  age: z.number().int().min(0),
});
type User = z.infer<typeof User>;

const input: unknown = JSON.parse('{"name": "Ada", "age": 36}');
const result = User.safeParse(input);
const name = result.success ? result.data.name : "invalid";`,
      steps: [
        {
          line: 7,
          text: 'The type comes from the schema: describe once, get both the check and the type.',
          boxes: [{ name: 'User', value: '{ name: string; age: number; }', kind: 'type', expand: true, at: 7 }],
        },
        {
          line: 9,
          text: 'Data from outside starts as unknown.',
          boxes: [{ name: 'input', value: 'unknown', kind: 'type' }],
        },
        {
          line: 11,
          text: 'safeParse returns success or failure; on success, data is a checked User.',
          boxes: [{ name: 'name', value: 'string', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Reading data without checking success',
          why: 'On failure there is no data, so the union must be narrowed first.',
          avoid: 'import { z } from "zod";\nconst User = z.object({ name: z.string() });\nconst name = User.safeParse({}).data.name;',
          avoidError: 2532,
          better: 'import { z } from "zod";\nconst User = z.object({ name: z.string() });\nconst r = User.safeParse({});\nconst name = r.success ? r.data.name : "invalid";',
        },
        {
          title: 'Writing the type and the schema separately',
          why: 'It compiles, but the two drift apart: here the type says age, the schema forgot it.',
          avoid: 'import { z } from "zod";\ntype User = { name: string; age: number };\nconst UserSchema = z.object({ name: z.string() });',
          better: 'import { z } from "zod";\nconst User = z.object({ name: z.string(), age: z.number() });\ntype User = z.infer<typeof User>;',
        },
      ],
      recap: [
        'Types do not exist at run time; schemas do.',
        '`z.infer<typeof Schema>` derives the type from the schema.',
        'parse throws; safeParse returns success or failure.',
      ],
    },
    {
      tab: 'At the boundary',
      title: 'Validating API responses',
      plain: [
        '`await res.json()` returns `any` (in the DOM types it is `Promise<any>`). Writing `as User` after it is a promise nobody checks: if the server sends something else, your program crashes far away from the cause.',
        'Instead, treat the body as unknown and parse it with the schema right there. A bad response fails at the line that fetched it, with a clear error.',
        'Wrap this in one function per endpoint, `fetchUser(id): Promise<User>`, and the rest of the app only ever sees checked data.',
        'This is the senior answer to "the types said it was there, but it crashed in production".',
      ],
      comparison: {
        title: 'checking a delivery at the door',
        text: 'When a delivery arrives you check the order at the door, not when you open the box a week later in the kitchen. A schema at the fetch is checking at the door.',
      },
      runs: false,
      code: `import { z } from "zod";

const User = z.object({ name: z.string(), address: z.object({ city: z.string() }) });
type User = z.infer<typeof User>;

async function fetchUser(id: number): Promise<User> {
  const res = await fetch("/api/users/" + id);
  const body: unknown = await res.json();
  return User.parse(body);
}

async function city(id: number): Promise<string> {
  const user = await fetchUser(id);
  return user.address.city;
}`,
      steps: [
        {
          line: 8,
          text: 'The body is kept as unknown, not trusted.',
          boxes: [{ name: 'body', value: 'unknown', kind: 'type' }],
        },
        {
          line: 9,
          text: 'parse checks it against the schema and returns a User, or throws right here with the reason.',
          boxes: [{ name: 'fetchUser', value: '(id: number) => Promise<{ name: string; address: { city: string; }; }>', kind: 'type', at: 6 }],
        },
        {
          line: 14,
          text: 'Everywhere else, address is guaranteed: it was checked at the boundary.',
          boxes: [{ name: 'user', value: '{ name: string; address: { city: string; }; }', kind: 'type', at: 13 }],
        },
      ],
      mistakes: [
        {
          title: 'Asserting the response type',
          why: 'It compiles, but `as` checks nothing; a missing address crashes later.',
          avoid: 'type User = { address: { city: string } };\nasync function f() {\n  const res = await fetch("/api/user");\n  const user = (await res.json()) as User;\n  return user.address.city;\n}',
          better: 'import { z } from "zod";\nconst User = z.object({ address: z.object({ city: z.string() }) });\nasync function f() {\n  const res = await fetch("/api/user");\n  const user = User.parse(await res.json());\n  return user.address.city;\n}',
        },
        {
          title: 'Using the parsed body as unknown',
          why: 'If you keep it unknown, you must still check it before use.',
          avoid: 'async function f() {\n  const res = await fetch("/api/user");\n  const body: unknown = await res.json();\n  return body.name;\n}',
          avoidError: 18046,
          better: 'import { z } from "zod";\nasync function f() {\n  const res = await fetch("/api/user");\n  const body: unknown = await res.json();\n  return z.object({ name: z.string() }).parse(body).name;\n}',
        },
      ],
      recap: [
        '`res.json()` is any: never trust it with `as`.',
        'Parse responses with a schema where they arrive.',
        'One checked fetch function per endpoint.',
      ],
    },
  ],
};
