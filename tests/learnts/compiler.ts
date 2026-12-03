// The real TypeScript compiler (5.9.3), for checking Learn TypeScript content: every snippet compiles
// (or fails with the error the content says), and every type a lesson or question claims is the type
// the compiler reports. Strict settings, the ES2023 library and the DOM (fetch, Response...).
import ts from 'typescript';

const OPTIONS: ts.CompilerOptions = {
  strict: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'],
  types: [],
  noEmit: true,
  skipLibCheck: true,
  moduleDetection: ts.ModuleDetectionKind.Force,
};

const FILE = '/main.ts';
/** The library files (lib.dom.d.ts is big) are read and parsed once, then shared by every compile. */
const libCache = new Map<string, ts.SourceFile | undefined>();

export interface Compiled {
  program: ts.Program;
  checker: ts.TypeChecker;
  source: ts.SourceFile;
  /** errors as "line N: TS1234 message" */
  errors: string[];
}

export function compile(code: string, options: ts.CompilerOptions = {}): Compiled {
  const opts = { ...OPTIONS, ...options };
  const host = ts.createCompilerHost(opts);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (name, lang, onError, create) => {
    if (name === FILE) return ts.createSourceFile(FILE, code, lang, true);
    if (!libCache.has(name)) libCache.set(name, getSourceFile(name, lang, onError, create));
    return libCache.get(name);
  };
  const fileExists = host.fileExists.bind(host);
  host.fileExists = (name) => name === FILE || fileExists(name);
  const readFile = host.readFile.bind(host);
  host.readFile = (name) => (name === FILE ? code : readFile(name));
  const program = ts.createProgram([FILE], opts, host);
  const source = program.getSourceFile(FILE)!;
  const errors = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
    .filter((d) => d.category === ts.DiagnosticCategory.Error)
    .map((d) => {
      const line = d.start !== undefined ? source.getLineAndCharacterOfPosition(d.start).line + 1 : 0;
      return `line ${line}: TS${d.code} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`;
    });
  return { program, checker: program.getTypeChecker(), source, errors };
}

/** Every node in the file. */
function nodes(source: ts.SourceFile): ts.Node[] {
  const out: ts.Node[] = [];
  const visit = (n: ts.Node) => {
    out.push(n);
    n.forEachChild(visit);
  };
  source.forEachChild(visit);
  return out;
}

const lineOf = (c: Compiled, n: ts.Node) => c.source.getLineAndCharacterOfPosition(n.getStart(c.source)).line + 1;

/** The type of a name where it is declared (or first used) on a line, as the compiler writes it. */
export function typeOf(c: Compiled, name: string, line?: number): string {
  const id = nodes(c.source).find((n) => ts.isIdentifier(n) && n.text === name && (line === undefined || lineOf(c, n) === line));
  if (!id) throw new Error(`No ${name}${line ? ` on line ${line}` : ''}`);
  return c.checker.typeToString(c.checker.getTypeAtLocation(id), undefined, ts.TypeFormatFlags.NoTruncation);
}

/** The parameter types of the call on a line, as instantiated there (shows what a type parameter became). */
export function callParams(c: Compiled, line: number): string[] {
  const call = nodes(c.source).find((n): n is ts.CallExpression => ts.isCallExpression(n) && lineOf(c, n) === line);
  if (!call) throw new Error(`No call on line ${line}`);
  const sig = c.checker.getResolvedSignature(call)!;
  return sig.getParameters().map((p) => c.checker.typeToString(c.checker.getTypeOfSymbolAtLocation(p, call)));
}
