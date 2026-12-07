// The editor's file tools (owner, 2026-12-07): copy to the clipboard, save to a file the student
// picks, open a file. All in the browser: nothing is sent anywhere or kept by StepViz.
import type { CodeLanguage } from '../examples';

export const EXTENSION: Record<CodeLanguage, string> = {
  python: '.py',
  javascript: '.js',
  typescript: '.ts',
  java: '.java',
  cpp: '.cpp',
  c: '.c',
};

const BY_EXTENSION: Record<string, CodeLanguage> = {
  py: 'python',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  ts: 'typescript',
  mts: 'typescript',
  java: 'java',
  cpp: 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  c: 'c',
  h: 'c',
};

/** Accepted in the open dialog. */
export const OPEN_EXTENSIONS = ['.py', '.js', '.mjs', '.cjs', '.ts', '.mts', '.java', '.cpp', '.cc', '.cxx', '.hpp', '.c', '.h', '.txt'];

/** The biggest file Open loads (a code editor slows down long before this). */
export const MAX_OPEN_BYTES = 1_000_000;

export function languageFromFileName(name: string): CodeLanguage | null {
  const m = /\.([A-Za-z0-9]+)$/.exec(name);
  return m ? (BY_EXTENSION[m[1].toLowerCase()] ?? null) : null;
}

export const suggestedFileName = (language: CodeLanguage) => `program${EXTENSION[language]}`;

/** Copies text: the Clipboard API, else the old execCommand('copy') through a hidden text area. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    const focused = document.activeElement as HTMLElement | null;
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    focused?.focus();
    return ok;
  }
}

// The File System Access API (Chrome, Edge); not in every TypeScript library yet.
interface WritableLike {
  write(data: string | Blob): Promise<void>;
  close(): Promise<void>;
}
interface SaveHandleLike {
  createWritable(): Promise<WritableLike>;
}
interface OpenHandleLike {
  getFile(): Promise<File>;
}
type PickerTypes = { description: string; accept: Record<string, string[]> }[];
interface PickerWindow {
  showSaveFilePicker?: (o: { suggestedName: string; types?: PickerTypes }) => Promise<SaveHandleLike>;
  showOpenFilePicker?: (o: { multiple?: boolean; types?: PickerTypes; excludeAcceptAllOption?: boolean }) => Promise<OpenHandleLike[]>;
}
const pickers = () => window as unknown as PickerWindow;

const isAbort = (e: unknown) => e instanceof DOMException && e.name === 'AbortError';

/**
 * Saves the code as UTF-8 text: the browser's own save dialog where there is one (any folder, any
 * name), else a download with the suggested name. 'cancelled' when the student closed the dialog.
 */
export async function saveText(text: string, language: CodeLanguage): Promise<'saved' | 'cancelled'> {
  const name = suggestedFileName(language);
  const picker = pickers().showSaveFilePicker;
  if (picker) {
    let handle: SaveHandleLike;
    try {
      handle = await picker({ suggestedName: name, types: [{ description: 'Code file', accept: { 'text/plain': [EXTENSION[language]] } }] });
    } catch (e) {
      if (isAbort(e)) return 'cancelled';
      throw e;
    }
    const out = await handle.createWritable();
    await out.write(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    await out.close();
    return 'saved';
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'saved';
}

/** Lets the student pick one file: the browser's open dialog, else a hidden file input. null = cancelled. */
export async function pickFile(): Promise<File | null> {
  const picker = pickers().showOpenFilePicker;
  if (picker) {
    try {
      const [handle] = await picker({ multiple: false, types: [{ description: 'Code file', accept: { 'text/plain': OPEN_EXTENSIONS } }] });
      return handle ? await handle.getFile() : null;
    } catch (e) {
      if (isAbort(e)) return null;
      throw e;
    }
  }
  return new Promise<File | null>((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = OPEN_EXTENSIONS.join(',');
    input.style.display = 'none';
    let done = false;
    const finish = (f: File | null) => {
      if (done) return;
      done = true;
      input.remove();
      resolve(f);
    };
    input.addEventListener('change', () => finish(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => finish(null));
    document.body.appendChild(input);
    input.click();
  });
}
