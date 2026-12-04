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

const ROOT = `${process.cwd()}/tests/learnts/virtual`;
/** The library files (lib.dom.d.ts is big) are read and parsed once, then shared by every compile. */
const libCache = new Map<string, ts.SourceFile | undefined>();

export interface Compiled {
  program: ts.Program;
  checker: ts.TypeChecker;
  source: ts.SourceFile;
  /** errors as "line N: TS1234 message" */
  errors: string[];
}

/** Extra options in tsconfig.json form ("jsx": "react-jsx", "lib": ["ES2023"], "types": ["jest"]...). */
function fromJson(options: Record<string, unknown>): ts.CompilerOptions {
  const { options: out, errors } = ts.convertCompilerOptionsFromJson(options, '/');
  if (errors.length) throw new Error(`Bad compiler options ${JSON.stringify(options)}: ${errors.map((e) => ts.flattenDiagnosticMessageText(e.messageText, ' ')).join('; ')}`);
  return out;
}

export interface CompileAs {
  /** a .tsx file (React) */
  tsx?: boolean;
  /** a .d.ts declaration file */
  dts?: boolean;
}

export function compile(code: string, options: Record<string, unknown> = {}, as: CompileAs = {}): Compiled {
  const opts = { ...OPTIONS, ...fromJson(options) };
  if (as.tsx && opts.jsx === undefined) opts.jsx = ts.JsxEmit.ReactJSX;
  // Inside the project, so imports of packages (zod, express, react) find node_modules.
  const FILE = `${ROOT}/${as.dts ? 'main.d.ts' : as.tsx ? 'main.tsx' : 'main.ts'}`;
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
  // Declaration-file errors (declaration / isolatedDeclarations) are their own group.
  const declaration = opts.declaration || opts.isolatedDeclarations ? program.getDeclarationDiagnostics(source) : [];
  const errors = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source), ...declaration]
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
/** An object type's resolved properties, the way the compiler writes an object type: { a?: string; readonly b: number; } */
function shapeOf(c: Compiled, type: ts.Type): string {
  const flags = ts.TypeFormatFlags.NoTruncation;
  const getCheckFlags = (ts as unknown as { getCheckFlags?: (s: ts.Symbol) => number }).getCheckFlags;
  const READONLY = 8; // ts.CheckFlags.Readonly
  const parts = c.checker.getPropertiesOfType(type).map((p) => {
    const optional = (p.flags & ts.SymbolFlags.Optional) !== 0;
    const fromModifier = p.declarations?.some((d) => ts.canHaveModifiers(d) && ts.getModifiers(d)?.some((m) => m.kind === ts.SyntaxKind.ReadonlyKeyword));
    const readonly = fromModifier || (getCheckFlags ? (getCheckFlags(p) & READONLY) !== 0 : false);
    let t = c.checker.typeToString(c.checker.getTypeOfSymbol(p), undefined, flags);
    if (optional) t = t.replace(/ \| undefined$/, '');
    return `${readonly ? 'readonly ' : ''}${p.name}${optional ? '?' : ''}: ${t};`;
  });
  return parts.length ? `{ ${parts.join(' ')} }` : '{}';
}

export function typeOf(c: Compiled, name: string, line?: number, expand = false, shape = false): string {
  const id = nodes(c.source).find((n) => ts.isIdentifier(n) && n.text === name && (line === undefined || lineOf(c, n) === line));
  if (!id) throw new Error(`No ${name}${line ? ` on line ${line}` : ''}`);
  // expand: print a type alias's definition (as the alias declaration itself), not its name.
  const type = c.checker.getTypeAtLocation(id);
  if (shape) return shapeOf(c, type);
  const flags = ts.TypeFormatFlags.NoTruncation | (expand ? ts.TypeFormatFlags.InTypeAlias : 0);
  return c.checker.typeToString(type, undefined, flags);
}

/** The parameter types of the call on a line, as instantiated there (shows what a type parameter became). */
export function callParams(c: Compiled, line: number): string[] {
  return Object.values(callInfo(c, line).params);
}

/** The first generic call (or new) on a line: its type arguments and its instantiated parameters, by name. */
export function callInfo(c: Compiled, line: number): { typeArgs: Record<string, string>; params: Record<string, string> } {
  const calls = nodes(c.source).filter((n): n is ts.CallExpression | ts.NewExpression => (ts.isCallExpression(n) || ts.isNewExpression(n)) && lineOf(c, n) === line);
  if (!calls.length) throw new Error(`No call on line ${line}`);
  const pick =
    calls.find((call) => {
      const decl = c.checker.getResolvedSignature(call)?.declaration;
      return !!decl && !ts.isJSDocSignature(decl) && !!decl.typeParameters?.length;
    }) ?? calls[0];
  const sig = c.checker.getResolvedSignature(pick)!;
  const params: Record<string, string> = {};
  for (const p of sig.getParameters()) params[p.name] = c.checker.typeToString(c.checker.getTypeOfSymbolAtLocation(p, pick), undefined, ts.TypeFormatFlags.NoTruncation);
  const typeArgs: Record<string, string> = {};
  const decl = sig.declaration;
  const names = decl && !ts.isJSDocSignature(decl) ? (decl.typeParameters ?? []).map((t) => t.name.text) : [];
  const args = c.checker.getTypeArgumentsForResolvedSignature(sig) ?? [];
  names.forEach((name, i) => {
    if (args[i]) typeArgs[name] = c.checker.typeToString(args[i], undefined, ts.TypeFormatFlags.NoTruncation);
  });
  // new on a generic class without its own constructor: read the made object's type arguments.
  if (!names.length && ts.isNewExpression(pick)) {
    const made = c.checker.getTypeAtLocation(pick) as ts.TypeReference;
    const cls = made.symbol?.declarations?.find((d): d is ts.ClassLikeDeclaration => ts.isClassLike(d));
    const targs = (made.objectFlags ?? 0) & ts.ObjectFlags.Reference ? c.checker.getTypeArguments(made) : [];
    (cls?.typeParameters ?? []).forEach((tp, i) => {
      if (targs[i]) typeArgs[tp.name.text] = c.checker.typeToString(targs[i], undefined, ts.TypeFormatFlags.NoTruncation);
    });
  }
  return { typeArgs, params };
}
