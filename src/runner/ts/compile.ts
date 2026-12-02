// TypeScript (owner, 2026-12-02: "check types like tsc"). The real TypeScript compiler checks the
// program with tsc --init's settings (strict); a type mistake stays on Home with its line, in plain
// words for the common ones. Then ts-blank-space replaces every type with spaces, so the JavaScript
// that runs has each line and column where the student wrote it, and the JavaScript tracer's steps
// point at the right TypeScript lines. Pure TypeScript: runs in the TypeScript worker and in Node tests.
import ts from 'typescript';
import { blankSourceFile } from 'ts-blank-space';

/** lib.*.d.ts file name -> its text (the ES2023 library, no DOM). */
export type TsLibFiles = Record<string, string>;

export type TsCompileResult = { ok: true; js: string } | { ok: false; error: { line: number; message: string } };

const FILE = 'main.ts';
const GLOBALS = 'stepviz-globals.d.ts';
// What the locked-down worker gives a program: console and nothing of the browser page.
const GLOBALS_TEXT = `interface Console {
  log(...data: any[]): void;
  info(...data: any[]): void;
  warn(...data: any[]): void;
  error(...data: any[]): void;
  debug(...data: any[]): void;
  table(data: any): void;
}
declare var console: Console;
`;

const OPTIONS: ts.CompilerOptions = {
  strict: true,
  target: ts.ScriptTarget.ES2022,
  lib: ['lib.es2023.d.ts'],
  types: [],
  noEmit: true,
  moduleDetection: ts.ModuleDetectionKind.Force,
  module: ts.ModuleKind.ESNext,
  useDefineForClassFields: true,
  skipLibCheck: true,
};

let libSourceFiles: Map<string, ts.SourceFile> | null = null;

function libFile(libs: TsLibFiles, name: string): ts.SourceFile | undefined {
  libSourceFiles ??= new Map();
  let sf = libSourceFiles.get(name);
  if (!sf && libs[name] !== undefined) {
    sf = ts.createSourceFile(name, libs[name], ts.ScriptTarget.ES2022, true);
    libSourceFiles.set(name, sf);
  }
  return sf;
}

const lineOf = (sf: ts.SourceFile, pos: number) => sf.getLineAndCharacterOfPosition(pos).line + 1;

/** The kind of value a type is, for a beginner: "number", "text (string)", "list of numbers"... */
function typeWord(t: string): string {
  return t.replace(/^"(.*)"$/, 'string').replace(/^-?\d+(\.\d+)?$/, 'number').replace(/^(true|false)$/, 'boolean');
}

/** Plain words for the mistakes beginners make most; TypeScript's own message for the rest. */
function plainMessage(d: ts.Diagnostic, sf: ts.SourceFile): string {
  const text = ts.flattenDiagnosticMessageText(d.messageText, '\n').split('\n')[0];
  const at = d.start !== undefined ? findNode(sf, d.start) : undefined;
  const name = at && ts.isIdentifier(at) ? at.text : undefined;
  let m: RegExpMatchArray | null;
  switch (d.code) {
    case 2322: {
      // Type 'string' is not assignable to type 'number'.
      m = text.match(/^Type '(.+)' is not assignable to type '(.+)'\.$/);
      const decl = at && (ts.isVariableDeclaration(at.parent) || ts.isBinaryExpression(at.parent) || ts.isPropertyAssignment(at.parent)) ? at : undefined;
      if (m && name && decl) {
        const value = valueText(decl.parent);
        return `${name} is a ${typeWord(m[2])} box, so it can't hold ${value ?? `a ${typeWord(m[1])}`}.`;
      }
      if (m && at && (ts.isReturnStatement(at) || ts.isReturnStatement(at.parent))) return `This function promises to give back a ${typeWord(m[2])}, but this gives back a ${typeWord(m[1])}.`;
      break;
    }
    case 2345:
      m = text.match(/^Argument of type '(.+)' is not assignable to parameter of type '(.+)'\.$/);
      if (m) return `This value is a ${typeWord(m[1])}, but the function expects a ${typeWord(m[2])} here.`;
      break;
    case 2304:
    case 2552:
      m = text.match(/^Cannot find name '(.+?)'/);
      if (m) return `${m[1]} is used but never declared.`;
      break;
    case 2454:
      m = text.match(/^Variable '(.+)' is used before being assigned\.$/);
      if (m) return `${m[1]} is used before it was given a value.`;
      break;
    case 2448:
    case 2474:
      m = text.match(/^Block-scoped variable '(.+)' used before its declaration\.$/);
      if (m) return `${m[1]} is used before the line that makes it.`;
      break;
    case 7006:
    case 7031:
      m = text.match(/'(.+?)' implicitly has an 'any' type/);
      if (m) return `TypeScript needs to know what kind of value ${m[1]} is: write its type after the name, like ${m[1]}: number or ${m[1]}: string.`;
      break;
    case 2588:
      m = text.match(/^Cannot assign to '(.+)' because it is a constant\.$/);
      if (m) return `${m[1]} is a const, so it can't be given a new value (use let if it changes).`;
      break;
    case 2554:
      m = text.match(/^Expected (\d+) arguments?, but got (\d+)\.$/);
      if (m) return `This function takes ${m[1]} value${m[1] === '1' ? '' : 's'}, not ${m[2]}.`;
      break;
    case 2339:
      m = text.match(/^Property '(.+)' does not exist on type '(.+)'\.$/);
      if (m) {
        const t = typeWord(m[2]);
        return `${/^(number|string|boolean|bigint|symbol)$/.test(t) ? `A ${t}` : t} has nothing called ${m[1]}.`;
      }
      break;
    case 2531:
    case 2532:
    case 18047:
    case 18048:
      m = text.match(/^'(.+)' is possibly '(null|undefined)'\.$/);
      if (m) return `${m[1]} might be ${m[2]} here: check it first, like if (${m[1]} !== ${m[2]}).`;
      break;
    case 7034:
    case 7005:
      m = text.match(/^Variable '(.+?)' implicitly has (?:an )?type '(.+?)'/);
      if (m) return `TypeScript can't tell what ${m[1]} holds: write its type, like ${m[2] === 'any[]' ? `const ${m[1]}: number[] = []` : `let ${m[1]}: number`}.`;
      break;
    case 2366:
      return 'This function promises to give back a value, but some ways through it end without return.';
  }
  return `TypeScript says: ${text}`;
}

/** The value text on the right of = (short only), for "x is a number box, so it can't hold "hi"." */
function valueText(node: ts.Node): string | undefined {
  const init = ts.isVariableDeclaration(node) ? node.initializer : ts.isBinaryExpression(node) ? node.right : ts.isPropertyAssignment(node) ? node.initializer : undefined;
  const t = init?.getText().trim();
  return t && t.length <= 20 ? t : undefined;
}

function findNode(sf: ts.SourceFile, pos: number): ts.Node | undefined {
  let found: ts.Node | undefined;
  const visit = (n: ts.Node) => {
    if (pos >= n.getStart(sf) && pos < n.getEnd()) {
      found = n;
      n.forEachChild(visit);
    }
  };
  sf.forEachChild(visit);
  return found;
}

/** What ts-blank-space can't turn into JavaScript by blanking (features that need code of their own), with a tip. */
function unsupported(n: ts.Node): [string, string] {
  if (ts.isEnumDeclaration(n)) return ['enums', ' Use an object or string values instead.'];
  if (ts.isModuleDeclaration(n)) return ['namespaces', ''];
  const modifier = [ts.SyntaxKind.PublicKeyword, ts.SyntaxKind.PrivateKeyword, ts.SyntaxKind.ProtectedKeyword, ts.SyntaxKind.ReadonlyKeyword, ts.SyntaxKind.OverrideKeyword];
  if (ts.isParameter(n) || modifier.includes(n.kind)) return ['constructor parameters with public or private', ' Write the field in the class and set it in the constructor.'];
  if (ts.isTypeAssertionExpression(n)) return ['casts written <Type>x', ' Write x as Type instead.'];
  if (ts.isImportEqualsDeclaration(n)) return ['import = require(...)', ''];
  return ['this TypeScript feature', ''];
}

/** Type-check the program; give back the JavaScript to run, or the first problem. */
export function compileTs(source: string, libs: TsLibFiles): TsCompileResult {
  const sf = ts.createSourceFile(FILE, source, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TS);
  const globals = ts.createSourceFile(GLOBALS, GLOBALS_TEXT, ts.ScriptTarget.ES2022, true);
  const host: ts.CompilerHost = {
    getSourceFile: (name) => (name === FILE ? sf : name === GLOBALS ? globals : libFile(libs, name.split('/').pop()!)),
    getDefaultLibFileName: () => 'lib.es2023.d.ts',
    getDefaultLibLocation: () => '',
    writeFile: () => {},
    getCurrentDirectory: () => '',
    getDirectories: () => [],
    fileExists: (name) => name === FILE || name === GLOBALS || libs[name.split('/').pop()!] !== undefined,
    readFile: (name) => (name === FILE ? source : libs[name.split('/').pop()!]),
    getCanonicalFileName: (name) => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
  };
  const program = ts.createProgram({ rootNames: [FILE, GLOBALS], options: OPTIONS, host });
  const diagnostics = [...program.getSyntacticDiagnostics(sf), ...program.getSemanticDiagnostics(sf)];
  const first = diagnostics.filter((d) => d.category === ts.DiagnosticCategory.Error).sort((a, b) => (a.start ?? 0) - (b.start ?? 0))[0];
  if (first) {
    const line = first.start !== undefined ? lineOf(sf, first.start) : 1;
    return { ok: false, error: { line, message: `Line ${line}: ${plainMessage(first, sf)}` } };
  }

  let problem: ts.Node | undefined;
  const js = blankSourceFile(sf, (n) => {
    problem ??= n;
  });
  if (problem) {
    const line = lineOf(sf, problem.getStart(sf));
    const [feature, tip] = unsupported(problem);
    return { ok: false, error: { line, message: `Line ${line}: StepViz can't run ${feature} in TypeScript yet.${tip}` } };
  }
  return { ok: true, js };
}
