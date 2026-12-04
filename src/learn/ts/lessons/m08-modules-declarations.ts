// Module 8: Modules and declarations. Content only; checked by tests/learnts-content.spec.ts.
// These examples import real packages (express, zod), so they are type-checked but not run.
import type { ModuleLessons } from '../types';

export const MODULES_DECLARATIONS: ModuleLessons = {
  slug: 'modules-and-declarations',
  interview:
    'Expect questions on `import type`, ESM versus CommonJS interop, declaration merging and module augmentation. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'ESM and CommonJS',
      title: 'ES modules and CommonJS',
      plain: [
        'A module is a file that shares some of its names with other files. JavaScript has two module systems. ES modules (ESM) use `import` and `export`. CommonJS (older Node code) uses `require()` and `module.exports`.',
        'TypeScript writes ESM syntax in both cases. The `module` setting decides what it outputs, and `moduleResolution` decides how it finds files and packages.',
        'For Node projects, `"module": "NodeNext"` follows Node\'s real rules: a package.json with `"type": "module"` makes .js files ESM; otherwise they are CommonJS. For bundlers (Vite, webpack), `"moduleResolution": "bundler"` matches how they look up imports.',
        'Mixing the two is where trouble starts: a CommonJS package has no named ESM exports of its own, so tools need interop settings such as esModuleInterop.',
      ],
      comparison: {
        title: 'two plug standards',
        text: 'ESM and CommonJS are like two plug shapes for the same electricity. Most devices now ship with the new plug, older ones need an adapter (interop), and your settings say which socket you have.',
      },
      extra: [
        {
          label: 'tsconfig.json for a Node project',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "target": "ES2022",
    "strict": true
  }
}`,
        },
        {
          label: 'package.json: this package is ES modules',
          lang: 'json',
          code: `{
  "name": "my-app",
  "type": "module"
}`,
        },
      ],
      runs: false,
      code: `import { z } from "zod";

export const PORT = 3000;

export const Config = z.object({ host: z.string(), port: z.number() });

export function address(host: string): string {
  return host + ":" + PORT;
}`,
      steps: [
        {
          line: 1,
          text: 'A named import from an ES module package: z is what zod exports under that name.',
          boxes: [],
        },
        {
          line: 3,
          text: '`export` makes PORT available to other files. A const keeps its literal type.',
          boxes: [{ name: 'PORT', value: '3000', kind: 'type' }],
        },
        {
          line: 7,
          text: 'Exported functions are what other modules import: `import { address } from "./server.js"`.',
          boxes: [{ name: 'address', value: '(host: string) => string', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Importing a name the module does not export',
          why: 'The compiler knows each module\'s exports, so a wrong name is caught.',
          avoid: 'import { zz } from "zod";',
          avoidError: 2614,
          better: 'import { z } from "zod";',
        },
        {
          title: 'Mixing require into ES module code',
          why: 'In an ES module there is no require (it fails at run time in Node ESM); without Node\'s types the compiler does not even know the name.',
          avoid: 'const zod = require("zod");',
          avoidError: 2591,
          better: 'import { z } from "zod";',
        },
      ],
      recap: [
        'ESM uses import / export; CommonJS uses require / module.exports.',
        '`module` and `moduleResolution` tell TypeScript which rules to follow.',
        'Use NodeNext for Node and bundler for Vite or webpack.',
      ],
    },
    {
      tab: 'import type',
      title: 'import type and verbatimModuleSyntax',
      plain: [
        '`import type { Request } from "express"` imports only a type. It is removed completely from the JavaScript output, so it can never load code or create a circular import at run time.',
        'With `verbatimModuleSyntax` on, TypeScript keeps every normal import as written and removes only type imports. A name used only as a type must then be imported with `import type` (or `import { type Name }`).',
        'This makes the output predictable for every tool: esbuild, SWC and Babel compile one file at a time and cannot look up whether a name is a type.',
        'You can mix both in one line: `import { Router, type Request } from "express"`.',
      ],
      comparison: {
        title: 'a photo of a chair',
        text: 'A type is a photo of the chair; a value is the chair. When you move house (run the code), you pack only the chairs. `import type` labels the photo, so the movers never try to carry it.',
      },
      options: { verbatimModuleSyntax: true },
      runs: false,
      code: `import { Router, type Request, type Response } from "express";

const router = Router();

function health(req: Request, res: Response): void {
  res.json({ ok: true, path: req.path });
}

router.get("/health", health);`,
      steps: [
        {
          line: 1,
          text: 'Router is a value (a function that runs). Request and Response are only types, marked with `type`, so they vanish from the output.',
          boxes: [{ name: 'Router', value: '(options?: RouterOptions | undefined) => Router', kind: 'type' }],
        },
        {
          line: 3,
          text: 'router is a real object made at run time.',
          boxes: [{ name: 'router', value: 'Router', kind: 'type' }],
        },
        {
          line: 5,
          text: 'The type imports are used only in type positions, which is exactly what `type` promises.',
          boxes: [
            { name: 'req', value: 'Request<ParamsDictionary, any, any, ParsedQs, Record<string, any>>', kind: 'type' },
          ],
        },
      ],
      mistakes: [
        {
          title: 'Importing a type as a value',
          why: 'With verbatimModuleSyntax, an import used only as a type must say so.',
          avoid: 'import { Request } from "express";\nfunction f(req: Request) {\n  return req.path;\n}',
          avoidError: 1484,
          better: 'import type { Request } from "express";\nfunction f(req: Request) {\n  return req.path;\n}',
        },
        {
          title: 'Using a type-only import as a value',
          why: 'A type import does not exist at run time, so it cannot be called.',
          avoid: 'import type { Router } from "express";\nconst r = Router();',
          avoidError: 1361,
          better: 'import { Router } from "express";\nconst r = Router();',
        },
      ],
      recap: [
        '`import type` imports types only and disappears from the output.',
        'verbatimModuleSyntax requires type-only imports to be marked.',
        'Single-file compilers rely on that marking.',
      ],
    },
    {
      tab: '.d.ts files',
      title: 'Declaration files (.d.ts)',
      plain: [
        'A declaration file (.d.ts) has types but no code. It describes code that exists somewhere else: a JavaScript library, a global the page provides, or your own compiled package.',
        '`declare` says "this exists, trust me": `declare function formatMoney(cents: number): string;` describes a function without writing its body.',
        'TypeScript writes .d.ts files for your own library when `declaration` is on, so users of your package get types.',
        'Declarations are promises, not checks. If the real code does something else, the types are wrong and nothing warns you, so keep them close to the code they describe.',
      ],
      comparison: {
        title: 'a restaurant menu',
        text: 'A menu describes every dish without any food on it. The kitchen (the JavaScript) makes the real thing. If the menu says "soup" and the kitchen sends salad, the menu was wrong, and the menu cannot know.',
      },
      extra: [
        {
          label: 'money.d.ts: types for a plain JavaScript file money.js',
          lang: 'dts',
          code: `export declare function formatMoney(cents: number, currency?: string): string;
export declare const DEFAULT_CURRENCY: "EUR" | "USD";`,
        },
      ],
      runs: false,
      code: `declare const APP_VERSION: string;
declare function formatMoney(cents: number, currency?: string): string;

const price = formatMoney(1999, "EUR");
const footer = "v" + APP_VERSION;`,
      steps: [
        {
          line: 1,
          text: 'A global provided by the build tool. declare describes it; nothing is created here.',
          boxes: [{ name: 'APP_VERSION', value: 'string', kind: 'type' }],
        },
        {
          line: 2,
          text: 'A function written elsewhere, described by its signature only.',
          boxes: [{ name: 'formatMoney', value: '(cents: number, currency?: string | undefined) => string', kind: 'type' }],
        },
        {
          line: 4,
          text: 'Calls are checked against the declaration.',
          boxes: [{ name: 'price', value: 'string', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Writing code in a declaration',
          why: 'Declarations describe; they cannot have bodies.',
          avoid: 'declare function formatMoney(cents: number): string {\n  return String(cents);\n}',
          avoidError: 1183,
          better: 'declare function formatMoney(cents: number): string;',
        },
        {
          title: 'Declaring any to silence a missing type',
          why: 'It compiles, but every use of the library is now unchecked.',
          avoid: 'declare const lib: any;\nlib.formatMony(5);',
          better: 'declare const lib: { formatMoney(cents: number): string };\nlib.formatMoney(5);',
        },
      ],
      recap: [
        '.d.ts files hold types only, describing code that exists elsewhere.',
        '`declare` states that something exists without creating it.',
        'Declarations are trusted, not checked against the real code.',
      ],
    },
    {
      tab: '@types',
      title: 'Types for packages: @types',
      plain: [
        'Many packages ship their own .d.ts files (zod does). For packages written in plain JavaScript, the community publishes types separately on DefinitelyTyped, installed as `@types/<package>`: for example `npm install --save-dev @types/express`.',
        'TypeScript finds them automatically in node_modules/@types. The `types` compiler option can limit which global @types packages are loaded (useful for test globals like jest).',
        '@types versions should match the package version; a mismatch means types for features that do not exist, or missing types for ones that do.',
        'Check the package page: a "TS" badge on npm means it has its own types, and a DT badge means @types exists.',
      ],
      comparison: {
        title: 'a translated manual',
        text: 'Some products come with a manual in your language; for others, a volunteer group writes one you buy separately. @types is the volunteer manual: very useful, but check it is for your model.',
      },
      extra: [
        {
          label: 'In a terminal',
          lang: 'shell',
          code: 'npm install express\nnpm install --save-dev @types/express',
        },
      ],
      runs: false,
      code: `import express from "express";

const app = express();

app.get("/hello", (req, res) => {
  res.send("Hello " + req.query.name);
});

app.listen(3000);`,
      steps: [
        {
          line: 1,
          text: 'express is plain JavaScript; its types come from @types/express, found automatically.',
          boxes: [{ name: 'express', value: 'typeof e', kind: 'type' }],
        },
        {
          line: 3,
          text: 'The types describe what express() returns.',
          boxes: [{ name: 'app', value: 'Express', kind: 'type' }],
        },
        {
          line: 6,
          text: 'req and res got their types from app.get\'s signature: no annotations needed.',
          boxes: [{ name: 'res', value: 'Response<any, Record<string, any>, number>', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Calling something the types say does not exist',
          why: 'The types know express\'s API, so a typo is caught.',
          avoid: 'import express from "express";\nconst app = express();\napp.lisen(3000);',
          avoidError: 2551,
          better: 'import express from "express";\nconst app = express();\napp.listen(3000);',
        },
        {
          title: 'Typing callbacks as any',
          why: 'It compiles, but it throws away the @types information.',
          avoid: 'import express from "express";\nconst app = express();\napp.get("/", (req: any, res: any) => res.sendd("x"));',
          better: 'import express from "express";\nconst app = express();\napp.get("/", (req, res) => res.send("x"));',
        },
      ],
      recap: [
        'Packages ship their own types or have `@types/<name>`.',
        'TypeScript finds @types packages automatically.',
        'Keep @types versions in line with the package.',
      ],
    },
    {
      tab: 'Merging and augmentation',
      title: 'Declaration merging and augmentation',
      plain: [
        'Interfaces with the same name merge into one. This is called declaration merging, and libraries rely on it so you can add to their types.',
        'Global augmentation adds to global types from inside a module: `declare global { interface Window { appVersion: string } }`.',
        'Module augmentation adds to a package\'s types: `declare module "express-serve-static-core" { interface Request { user?: User } }` gives every Express request a typed user property after your auth middleware sets it.',
        'Augmentation changes types only. Your code must still set the value at run time, and the type is visible across the whole program, so keep augmentations in one well-named file.',
      ],
      comparison: {
        title: 'an extension on a house',
        text: 'You cannot rebuild the library\'s house, but you can apply to add a room. After that, the official plan shows the new room for everyone. Augmentation is the approved extension.',
      },
      runs: false,
      code: `import type { Request } from "express";

declare global {
  interface Window {
    appVersion: string;
  }
}

declare module "express-serve-static-core" {
  interface Request {
    user?: { id: string };
  }
}

function userId(req: Request): string {
  return req.user?.id ?? "anonymous";
}

const version = window.appVersion;`,
      steps: [
        {
          line: 4,
          text: 'Window merges with the browser\'s own Window interface: appVersion is added.',
          boxes: [{ name: 'appVersion', value: 'string', kind: 'type', at: 5 }],
        },
        {
          line: 10,
          text: 'Express keeps Request in the express-serve-static-core module; augmenting it adds user to every request.',
          boxes: [{ name: 'user', value: '{ id: string; } | undefined', kind: 'type', at: 11 }],
        },
        {
          line: 16,
          text: 'req.user now type-checks. It is optional, because only routes after the auth middleware have it.',
          boxes: [{ name: 'user', value: '{ id: string; } | undefined', kind: 'type' }],
        },
        {
          line: 19,
          text: 'The global augmentation makes window.appVersion known.',
          boxes: [{ name: 'version', value: 'string', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Using a property no one declared',
          why: 'Without the augmentation, Request has no user.',
          avoid: 'import type { Request } from "express";\nconst id = (req: Request) => req.user;',
          avoidError: 2339,
          better: 'import type { Request } from "express";\ndeclare module "express-serve-static-core" {\n  interface Request {\n    user?: { id: string };\n  }\n}\nconst id = (req: Request) => req.user;',
        },
        {
          title: 'declare global in a script file',
          why: 'declare global is only allowed in a module (a file with import or export); a plain script file has no "global" to augment from.',
          avoid: 'declare global {\n  interface Window {\n    appVersion: string;\n  }\n}',
          avoidError: 2669,
          options: { moduleDetection: 'legacy' },
          better: 'export {};\ndeclare global {\n  interface Window {\n    appVersion: string;\n  }\n}',
        },
      ],
      recap: [
        'Interfaces with the same name merge.',
        '`declare global` adds to global types; `declare module "pkg"` adds to a package\'s types.',
        'Augmentation is types only: set the value at run time too.',
      ],
    },
    {
      tab: 'Resolution and paths',
      title: 'Module resolution and path aliases',
      plain: [
        'Module resolution is how TypeScript turns `"zod"` or `"./utils"` into a file. For packages it reads package.json, including its "exports" and "types" fields, under node_modules.',
        'Path aliases shorten deep relative imports: with `"paths": { "@app/*": ["./src/*"] }`, `import { db } from "@app/db"` finds src/db.ts.',
        'paths only teaches the type checker. The tool that runs or bundles your code needs the same alias (Vite\'s resolve.alias, or Node subpath imports), or the import fails at run time.',
        'When an import cannot be found, `tsc --traceResolution` prints every place TypeScript looked.',
      ],
      comparison: {
        title: 'a postal address',
        text: 'Resolution is the post office reading an address and finding the house. A path alias is a P.O. box number: short and handy, but only if every post office (the checker and the bundler) knows where that box is.',
      },
      extra: [
        {
          label: 'tsconfig.json with a path alias',
          lang: 'json',
          code: `{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler",
    "paths": {
      "@app/*": ["./src/*"]
    },
    "strict": true
  }
}`,
        },
        {
          label: 'Finding out why an import fails',
          lang: 'shell',
          code: 'npx tsc --traceResolution | grep "@app/db"',
        },
      ],
      runs: false,
      code: `import { z } from "zod";

const Email = z.string().email();
type Email = z.infer<typeof Email>;

const result = Email.safeParse("ada@example.com");`,
      steps: [
        {
          line: 1,
          text: '"zod" is found in node_modules; its package.json "exports" and "types" tell TypeScript which file holds the types.',
          boxes: [],
        },
        {
          line: 4,
          text: 'The resolved types are complete enough to infer a type from a schema (module 9 covers zod).',
          boxes: [{ name: 'Email', value: 'string', kind: 'type', expand: true }],
        },
        {
          line: 6,
          text: 'Every call is checked against the types that resolution found.',
          boxes: [{ name: 'result', value: 'ZodSafeParseResult<string>', kind: 'type' }],
        },
      ],
      mistakes: [
        {
          title: 'Importing a package that is not installed',
          why: 'Resolution finds nothing, so the import is an error.',
          avoid: 'import { format } from "date-fns-not-installed";',
          avoidError: 2307,
          better: 'import { z } from "zod";',
        },
        {
          title: 'Using a package\'s type without importing it',
          why: 'Types from a package are only visible through an import; resolution never puts them in scope by themselves.',
          avoid: 'const schema: ZodString = undefined!;',
          avoidError: 2552,
          better: 'import type { ZodString } from "zod";\nconst schema: ZodString = undefined!;',
        },
      ],
      recap: [
        'Resolution maps import names to files, using package.json "exports" and "types".',
        '`paths` adds aliases for the checker; the runtime or bundler needs them too.',
        '`--traceResolution` shows where TypeScript looked.',
      ],
    },
  ],
};
