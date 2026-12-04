// Module 6: Utility types. Content only; checked by tests/learnts-content.spec.ts.
import type { ModuleLessons } from '../types';

export const UTILITY_TYPES: ModuleLessons = {
  slug: 'utility-types',
  interview:
    'Expect questions on `Omit` versus `Pick`, why `Partial` is shallow, and deriving types with `ReturnType` and `Awaited`. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Partial and Required',
      title: 'Partial, Required and Readonly',
      plain: [
        'Utility types are built into TypeScript. They take a type and give back a changed copy, so you never maintain two versions of the same shape by hand.',
        '`Partial<T>` makes every property optional: perfect for an update where callers send only what changed. `Required<T>` does the opposite and removes every `?`.',
        '`Readonly<T>` marks every property readonly, for values that must not be changed after they are made.',
        'All three are shallow: they change the top-level properties only, not objects nested inside.',
      ],
      comparison: {
        title: 'a change-of-address form',
        text: 'A change-of-address form has the same boxes as the sign-up form, but you only fill in the ones that changed. Partial is that form, made from the original, never written twice.',
      },
      code: `type Post = { title: string; body: string; tags?: string[] };

type Draft = Partial<Post>;
type Complete = Required<Post>;
type Frozen = Readonly<Post>;

function update(post: Post, changes: Draft): Post {
  return { ...post, ...changes };
}

const post: Post = { title: "Hi", body: "First" };
const edited = update(post, { title: "Hello" });`,
      steps: [
        {
          line: 3,
          text: 'Partial: every property becomes optional.',
          boxes: [{ name: 'Draft', value: '{ title?: string; body?: string; tags?: string[]; }', kind: 'type', shape: true }],
        },
        {
          line: 4,
          text: 'Required: every `?` is removed, even on tags.',
          boxes: [{ name: 'Complete', value: '{ title: string; body: string; tags: string[]; }', kind: 'type', shape: true }],
        },
        {
          line: 5,
          text: 'Readonly: no property can be reassigned.',
          boxes: [{ name: 'Frozen', value: '{ readonly title: string; readonly body: string; readonly tags?: string[]; }', kind: 'type', shape: true }],
        },
        {
          line: 12,
          text: 'The update sends only the title; the body is kept from the original.',
          boxes: [{ name: 'edited', value: '{title: "Hello", body: "First"}', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Writing the update type by hand',
          why: 'It compiles, but the two types drift apart as soon as Post gets a new field.',
          avoid: 'type Post = { title: string; body: string };\ntype Draft = { title?: string; body?: string };',
          better: 'type Post = { title: string; body: string };\ntype Draft = Partial<Post>;',
        },
        {
          title: 'Expecting Readonly to be deep',
          why: 'Readonly protects the top level only: the array inside can still be changed.',
          avoid: 'type Post = { tags: string[] };\ndeclare const p: Readonly<Post>;\np.tags.push("x");',
          better: 'type Post = { tags: readonly string[] };\ndeclare const p: Readonly<Post>;\nconst more = [...p.tags, "x"];',
        },
      ],
      recap: [
        '`Partial<T>` makes every property optional; `Required<T>` makes every one required.',
        '`Readonly<T>` makes every property readonly.',
        'All three are shallow.',
      ],
    },
    {
      tab: 'Pick and Omit',
      title: 'Pick and Omit',
      plain: [
        '`Pick<T, Keys>` builds a type with only the listed properties. `Omit<T, Keys>` builds one with everything except the listed properties.',
        'They are how you make smaller views of a big type: a user summary without the password, or the fields a form may edit.',
        'Pick checks its keys: asking for a property that does not exist is an error. Omit does not: misspell a key and nothing is removed, silently.',
        'So prefer Pick when you know the few fields you want, and be careful with Omit spelling.',
      ],
      comparison: {
        title: 'packing for a trip',
        text: 'Pick is packing from a list: only what is written goes in. Omit is emptying the whole wardrobe into the case except the winter coat. If you misspell "coat", it goes in anyway.',
      },
      code: `type User = { id: number; name: string; email: string; password: string };

type Summary = Pick<User, "id" | "name">;
type PublicUser = Omit<User, "password">;

const ada: User = { id: 1, name: "Ada", email: "a@b.c", password: "x" };
const card: Summary = { id: ada.id, name: ada.name };`,
      steps: [
        {
          line: 3,
          text: 'Pick keeps only id and name.',
          boxes: [{ name: 'Summary', value: '{ id: number; name: string; }', kind: 'type', shape: true }],
        },
        {
          line: 4,
          text: 'Omit keeps everything except password.',
          boxes: [{ name: 'PublicUser', value: '{ id: number; name: string; email: string; }', kind: 'type', shape: true }],
        },
        {
          line: 7,
          text: 'A Summary needs exactly id and name; extra fields like email would be rejected here.',
          boxes: [{ name: 'card', value: '{id: 1, name: "Ada"}', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Picking a key that does not exist',
          why: 'Pick checks its keys, so a typo is caught.',
          avoid: 'type S = Pick<User, "nmae">;',
          avoidError: 2344,
          better: 'type S = Pick<User, "name">;',
          context: 'type User = { id: number; name: string };',
        },
        {
          title: 'A typo in Omit',
          why: 'Omit does not check its keys: "pasword" removes nothing, and the password stays in the "public" type.',
          avoid: 'type PublicUser = Omit<User, "pasword">;\nconst u: PublicUser = { name: "Ada", password: "x" };',
          better: 'type PublicUser = Omit<User, "password">;\nconst u: PublicUser = { name: "Ada" };',
          context: 'type User = { name: string; password: string };',
        },
      ],
      recap: [
        '`Pick<T, K>` keeps the listed keys; `Omit<T, K>` removes them.',
        'Pick checks its keys; Omit does not, so watch the spelling.',
      ],
    },
    {
      tab: 'Record',
      title: 'Record for lookup tables',
      plain: [
        '`Record<Keys, Value>` builds an object type with the given keys, each holding Value.',
        'With a union of literal keys it is a complete lookup table: every key must be present. Add a key to the union and every table that misses it becomes an error.',
        'Combined with keyof or a union you already have, it keeps a table in sync with the type it describes.',
        'For open-ended keys, `Record<string, V>` works like an index signature (module 2).',
      ],
      comparison: {
        title: 'a timetable',
        text: 'A school timetable has a row for every weekday. A new day added to the week means a new row everywhere, or the timetable is incomplete. Record with a union of keys is that timetable.',
      },
      code: `type Status = "draft" | "live" | "archived";

const labels: Record<Status, string> = {
  draft: "Draft",
  live: "Published",
  archived: "Archived",
};

function label(s: Status): string {
  return labels[s];
}

const shown = label("live");`,
      steps: [
        {
          line: 3,
          text: 'A table with exactly one entry per Status.',
          boxes: [{ name: 'labels', value: 'Record<Status, string>', kind: 'type' }],
        },
        {
          line: 10,
          text: 'Every Status has an entry, so looking one up always gives a string.',
          boxes: [{ name: 's', value: 'Status', kind: 'type' }],
        },
        {
          line: 13,
          text: 'The "live" row.',
          boxes: [{ name: 'shown', value: '"Published"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Missing a key',
          why: 'Record over a union requires every key, so a forgotten status is caught.',
          avoid: 'const labels: Record<Status, string> = { draft: "Draft", live: "Published" };',
          avoidError: 2741,
          better: 'const labels: Record<Status, string> = { draft: "Draft", live: "Published", archived: "Archived" };',
          context: 'type Status = "draft" | "live" | "archived";',
        },
        {
          title: 'Typing the table with string keys',
          why: 'It compiles, but `Record<string, string>` cannot notice a missing status.',
          avoid: 'const labels: Record<string, string> = { draft: "Draft" };',
          better: 'const labels: Record<Status, string> = { draft: "Draft", live: "Published", archived: "Archived" };',
          context: 'type Status = "draft" | "live" | "archived";',
        },
      ],
      recap: [
        '`Record<K, V>` is an object with keys K, each holding V.',
        'With a union of keys, every key is required.',
        'Use it for lookup tables that must cover every case.',
      ],
    },
    {
      tab: 'Exclude and Extract',
      title: 'Exclude, Extract and NonNullable',
      plain: [
        'These three work on unions. `Exclude<U, X>` removes the members of U that fit X. `Extract<U, X>` keeps only those.',
        '`NonNullable<T>` removes null and undefined.',
        'They let you derive smaller unions from bigger ones, so a list of allowed values stays tied to the full list.',
        'Under the hood they are conditional types applied to each member of a union, which module 7 explains.',
      ],
      comparison: {
        title: 'sorting a fruit bowl',
        text: 'Exclude is taking the bananas out of the bowl; Extract is taking only the bananas out; NonNullable is removing the empty wrappers.',
      },
      code: `type Event = "click" | "scroll" | "keydown" | "keyup";

type KeyEvent = Extract<Event, "keydown" | "keyup">;
type OtherEvent = Exclude<Event, KeyEvent>;
type MaybeName = string | null | undefined;
type Name = NonNullable<MaybeName>;

const e: KeyEvent = "keyup";`,
      steps: [
        {
          line: 3,
          text: 'Extract keeps only the members that fit.',
          boxes: [{ name: 'KeyEvent', value: '"keydown" | "keyup"', kind: 'type', expand: true }],
        },
        {
          line: 4,
          text: 'Exclude removes them, leaving the rest.',
          boxes: [{ name: 'OtherEvent', value: '"click" | "scroll"', kind: 'type', expand: true }],
        },
        {
          line: 6,
          text: 'NonNullable drops null and undefined.',
          boxes: [{ name: 'Name', value: 'string', kind: 'type', expand: true }],
        },
        {
          line: 8,
          text: 'Only key events fit a KeyEvent.',
          boxes: [{ name: 'e', value: '"keyup"', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Assigning a removed member',
          why: '"click" was excluded, so it is not a KeyEvent.',
          avoid: 'const e: KeyEvent = "click";',
          avoidError: 2322,
          better: 'const e: KeyEvent = "keydown";',
          context: 'type KeyEvent = Extract<"click" | "keydown", "keydown">;',
        },
        {
          title: 'Listing the smaller union by hand',
          why: 'It compiles, but a new key event added to Event is missed here.',
          avoid: 'type Event = "click" | "keydown" | "keyup" | "keypress";\ntype KeyEvent = "keydown" | "keyup";',
          better: 'type Event = "click" | "keydown" | "keyup" | "keypress";\ntype KeyEvent = Extract<Event, `key${string}`>;',
        },
      ],
      recap: [
        '`Exclude<U, X>` removes members; `Extract<U, X>` keeps them.',
        '`NonNullable<T>` removes null and undefined.',
        'Derive smaller unions instead of listing them again.',
      ],
    },
    {
      tab: 'ReturnType and Parameters',
      title: 'ReturnType, Parameters and Awaited',
      plain: [
        'These read types from functions. `ReturnType<typeof f>` is what f returns; `Parameters<typeof f>` is a tuple of its parameter types.',
        '`Awaited<T>` unwraps a Promise (even nested ones): `Awaited<Promise<User>>` is User. For an async function, `Awaited<ReturnType<typeof load>>` is the value you get after await.',
        'They are useful when a library gives you a function but not a named type for what it returns.',
        'Remember `typeof`: these utilities take a function type, so you write `ReturnType<typeof createUser>`, not `ReturnType<createUser>`.',
      ],
      comparison: {
        title: 'reading the label on a machine',
        text: 'Instead of guessing what a machine makes, you read its label: "in: coins, out: tickets". ReturnType and Parameters read that label off a function.',
      },
      code: `function createUser(name: string, age: number) {
  return { name, age, createdAt: 0 };
}

async function loadUser(id: number) {
  return { id, name: "Ada" };
}

type NewUser = ReturnType<typeof createUser>;
type Args = Parameters<typeof createUser>;
type Loaded = Awaited<ReturnType<typeof loadUser>>;

const args: Args = ["Ada", 36];
const u: NewUser = createUser(...args);`,
      steps: [
        {
          line: 9,
          text: 'ReturnType reads what createUser returns.',
          boxes: [{ name: 'NewUser', value: '{ name: string; age: number; createdAt: number; }', kind: 'type', expand: true }],
        },
        {
          line: 10,
          text: 'Parameters gives a tuple of the parameter types, names included.',
          boxes: [{ name: 'Args', value: '[name: string, age: number]', kind: 'type', expand: true }],
        },
        {
          line: 11,
          text: 'loadUser returns a Promise; Awaited unwraps it to the value await gives you.',
          boxes: [{ name: 'Loaded', value: '{ id: number; name: string; }', kind: 'type', expand: true }],
        },
        {
          line: 14,
          text: 'The tuple can be spread straight into the call.',
          boxes: [{ name: 'u', value: '{name: "Ada", age: 36, createdAt: 0}', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'Passing the function instead of its type',
          why: 'ReturnType needs a type; createUser is a value. Write typeof createUser.',
          avoid: 'type NewUser = ReturnType<createUser>;',
          avoidError: 2749,
          better: 'type NewUser = ReturnType<typeof createUser>;',
          context: 'declare function createUser(name: string): { name: string };',
        },
        {
          title: 'Forgetting Awaited on an async function',
          why: 'ReturnType of an async function is a Promise; using it as the value is an error.',
          avoid: 'type Loaded = ReturnType<typeof loadUser>;\ndeclare const u: Loaded;\nconst n = u.name;',
          avoidError: 2339,
          better: 'type Loaded = Awaited<ReturnType<typeof loadUser>>;\ndeclare const u: Loaded;\nconst n = u.name;',
          context: 'declare function loadUser(id: number): Promise<{ name: string }>;',
        },
      ],
      recap: [
        '`ReturnType<typeof f>` and `Parameters<typeof f>` read a function\'s types.',
        '`Awaited<T>` unwraps promises.',
        'Use them when a library gives you a function but no named type.',
      ],
    },
    {
      tab: 'InstanceType',
      title: 'InstanceType, and combining utilities',
      plain: [
        '`InstanceType<typeof SomeClass>` is the type of the objects the class makes. It is handy in factories that receive a class and create an object of it.',
        'Utilities combine: `Partial<Pick<User, "name" | "email">>` is "maybe a name, maybe an email". `Readonly<Record<Status, string>>` is a fixed lookup table.',
        'Read combinations from the inside out, like nested function calls.',
        'If a combination gets hard to read, give each part a name with its own type alias.',
      ],
      comparison: {
        title: 'kitchen tools',
        text: 'A peeler, a knife and a grater each do one job; a recipe uses them in order. Utility types are the tools, and combining them is the recipe: read it from the first step to the last.',
      },
      code: `class Logger {
  lines: string[] = [];
  log(text: string): void {
    this.lines.push(text);
  }
}

function make<C extends new () => object>(cls: C): InstanceType<C> {
  return new cls() as InstanceType<C>;
}

type User = { id: number; name: string; email: string };
type Patch = Partial<Pick<User, "name" | "email">>;

const logger = make(Logger);
logger.log("ready");
const patch: Patch = { email: "a@b.c" };`,
      steps: [
        {
          line: 15,
          text: 'make receives the class itself; InstanceType turns it into the type of its objects, so logger is a Logger.',
          boxes: [
            { name: 'logger', value: 'Logger', kind: 'type' },
            { name: 'C', value: 'typeof Logger', kind: 'type-arg' },
          ],
        },
        {
          line: 13,
          text: 'Read from the inside out: Pick name and email, then make both optional.',
          boxes: [{ name: 'Patch', value: '{ name?: string; email?: string; }', kind: 'type', shape: true }],
        },
        {
          line: 16,
          text: 'logger has Logger\'s methods.',
          boxes: [{ name: 'logger', value: 'Logger {lines: ["ready"]}', kind: 'value' }],
        },
        {
          line: 17,
          text: 'Only the email is set; name may be left out.',
          boxes: [{ name: 'patch', value: '{email: "a@b.c"}', kind: 'value' }],
        },
      ],
      mistakes: [
        {
          title: 'InstanceType on an object instead of a class',
          why: 'InstanceType needs a class (a constructor type); an object type has no constructor.',
          avoid: 'type L = InstanceType<Logger>;',
          avoidError: 2344,
          better: 'type L = InstanceType<typeof Logger>;',
          context: 'declare class Logger {\n  log(text: string): void;\n}',
        },
        {
          title: 'One unreadable line',
          why: 'It compiles, but nobody can review it. Name the parts.',
          avoid: 'type X = Readonly<Partial<Omit<Pick<User, "id" | "name" | "email">, "id">>>;',
          better: 'type Editable = Omit<User, "id">;\ntype Patch = Partial<Editable>;\ntype FrozenPatch = Readonly<Patch>;',
          context: 'type User = { id: number; name: string; email: string };',
        },
      ],
      recap: [
        '`InstanceType<typeof C>` is the type of C\'s objects.',
        'Utilities combine; read them from the inside out.',
        'Name the parts when a combination gets long.',
      ],
    },
  ],
};
