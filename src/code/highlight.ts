// Syntax colors, VS Code style (owner, 2026-12-02), the same everywhere code is shown: the editable
// editor (CodeMirror), the step view and the Practice worked answers (read-only, tokenised here with
// the same language parsers). Each kind of token gets a CSS class (tok-keyword, tok-string...); the
// colors are in src/styles/code.css and pass WCAG AA on the code panel and on the running-line color.
import { tagHighlighter, tags as t, highlightTree } from '@lezer/highlight';
import type { LanguageSupport } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { javascript } from '@codemirror/lang-javascript';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import type { CodeLanguage } from '../examples';

/** Token kinds, one color each. */
export type TokenKind = 'keyword' | 'string' | 'number' | 'comment' | 'function' | 'type' | 'operator' | 'punctuation' | 'property';

/** Lezer tags -> CSS class. More specific tags come first (tagHighlighter takes the first match). */
export const codeHighlighter = tagHighlighter([
  { tag: [t.comment, t.lineComment, t.blockComment, t.docComment], class: 'tok-comment' },
  { tag: [t.string, t.special(t.string), t.character, t.regexp, t.escape], class: 'tok-string' },
  { tag: [t.number, t.integer, t.float], class: 'tok-number' },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.function(t.propertyName), t.macroName], class: 'tok-function' },
  { tag: [t.typeName, t.className, t.definition(t.typeName), t.definition(t.className), t.namespace, t.standard(t.typeName)], class: 'tok-type' },
  {
    tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword, t.modifier, t.self, t.bool, t.null, t.atom, t.processingInstruction],
    class: 'tok-keyword',
  },
  { tag: [t.operator, t.arithmeticOperator, t.logicOperator, t.bitwiseOperator, t.compareOperator, t.updateOperator, t.definitionOperator, t.typeOperator, t.controlOperator, t.derefOperator], class: 'tok-operator' },
  { tag: [t.propertyName, t.attributeName], class: 'tok-property' },
  { tag: [t.punctuation, t.separator, t.bracket, t.paren, t.squareBracket, t.brace, t.angleBracket], class: 'tok-punctuation' },
]);

const SUPPORT = new Map<CodeLanguage, LanguageSupport>();

/** The CodeMirror language support for a language (indentation rules and the parser). */
export function languageSupport(lang: CodeLanguage): LanguageSupport {
  let s = SUPPORT.get(lang);
  if (!s) {
    s =
      lang === 'javascript' ? javascript()
      : lang === 'typescript' ? javascript({ typescript: true })
      : lang === 'java' ? java()
      : lang === 'cpp' || lang === 'c' ? cpp()
      : python();
    SUPPORT.set(lang, s);
  }
  return s;
}

/** A run of text on one line, with its token class ('' for plain text such as variable names). */
export interface Token {
  text: string;
  cls: string;
}

/**
 * The code cut into lines of colored runs, for read-only code (the step view, worked answers).
 * Lines are the source's own lines, so line N here is line N in the explanations.
 */
export function highlightLines(code: string, lang: CodeLanguage): Token[][] {
  const classes: string[] = new Array(code.length).fill('');
  try {
    const tree = languageSupport(lang).language.parser.parse(code);
    highlightTree(tree, codeHighlighter, (from, to, cls) => {
      for (let i = from; i < to; i++) classes[i] = cls;
    });
  } catch {
    // Unparsable code still shows, uncolored.
  }
  const lines: Token[][] = [[]];
  let i = 0;
  while (i < code.length) {
    if (code[i] === '\n') {
      lines.push([]);
      i++;
      continue;
    }
    let j = i + 1;
    while (j < code.length && code[j] !== '\n' && classes[j] === classes[i]) j++;
    lines[lines.length - 1].push({ text: code.slice(i, j), cls: classes[i] });
    i = j;
  }
  return lines;
}
