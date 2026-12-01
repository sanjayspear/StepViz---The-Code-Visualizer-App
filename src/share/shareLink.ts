// Share links (spec section 8: "share links (code packed into the URL)"). Nothing is stored: the
// program, its typed input and the step being looked at travel inside the link, after the #, which
// browsers never send to the website. Opening the link runs the program again in the receiver's
// browser (same locked-down workers) and opens it at that step.
//
//   #/share?lang=python&step=12&code=z...&input=z...
//
// code and input are packed: "z" + deflate-raw + base64url when CompressionStream is there and
// that is shorter, otherwise "u" + plain UTF-8 + base64url.
import type { CodeLanguage } from '../examples';

export interface SharedRun {
  language: CodeLanguage;
  code: string;
  /** The text typed into the input box ('' when the program reads no input). */
  input: string;
  /** The step being looked at, counted from 1. */
  step: number;
}

/** The packed form of a share link, before its code and input are unpacked. */
export interface ShareRoute {
  language: CodeLanguage;
  step: number;
  code: string;
  input: string;
}

const LANGUAGES: CodeLanguage[] = ['python', 'javascript', 'typescript', 'java', 'cpp', 'c'];

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) throw new Error('not base64url');
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

async function through(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export async function pack(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const plain = 'u' + toBase64Url(bytes);
  if (typeof CompressionStream !== 'function') return plain;
  const zipped = 'z' + toBase64Url(await through(bytes, new CompressionStream('deflate-raw')));
  return zipped.length < plain.length ? zipped : plain;
}

export async function unpack(packed: string): Promise<string> {
  const body = fromBase64Url(packed.slice(1));
  if (packed[0] === 'u') return new TextDecoder('utf-8', { fatal: true }).decode(body);
  if (packed[0] === 'z') return new TextDecoder('utf-8', { fatal: true }).decode(await through(body, new DecompressionStream('deflate-raw')));
  throw new Error('unknown packing');
}

/** The # part of a share link. */
export async function shareHash(run: SharedRun): Promise<string> {
  const p = new URLSearchParams({ lang: run.language, step: String(run.step), code: await pack(run.code) });
  if (run.input !== '') p.set('input', await pack(run.input));
  return `#/share?${p.toString()}`;
}

/** The whole link, on this site. */
export async function shareUrl(run: SharedRun): Promise<string> {
  return `${window.location.origin}${window.location.pathname}${await shareHash(run)}`;
}

/** null: not a share link; 'broken': a share link that has lost a part. */
export function parseShareHash(hash: string): ShareRoute | 'broken' | null {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  if (path !== '/share') return null;
  const p = new URLSearchParams(query);
  const language = p.get('lang') as CodeLanguage;
  const step = Number(p.get('step'));
  const code = p.get('code');
  if (!LANGUAGES.includes(language) || !Number.isInteger(step) || step < 1 || !code) return 'broken';
  return { language, step, code, input: p.get('input') ?? '' };
}

/** Unpacks a share link's code and input; throws when the link is damaged. */
export async function openShare(route: ShareRoute): Promise<SharedRun> {
  return {
    language: route.language,
    step: route.step,
    code: await unpack(route.code),
    input: route.input ? await unpack(route.input) : '',
  };
}

export const SHARE_BROKEN_MESSAGE = 'This share link is not complete, so the program can\'t be shown. Ask for the link again.';
