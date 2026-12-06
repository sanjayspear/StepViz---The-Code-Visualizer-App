// The Ollama setup guide's facts (pure, so they can be tested): which computer the student is on, the exact
// commands for it (built from the real site address, never a fixed one), and what a connection check found.
import { AI_CHECK_TIMEOUT_MS, OLLAMA_URL } from './config';

export type Os = 'macos' | 'windows' | 'linux';
export const OS_LABEL: Record<Os, string> = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };

function osIn(text: string): Os | null {
  if (/Win/i.test(text)) return 'windows';
  if (/Mac/i.test(text) && !/iPhone|iPad/i.test(text)) return 'macos';
  if (/Linux|X11|CrOS/i.test(text) && !/Android/i.test(text)) return 'linux';
  return null;
}

/**
 * The student's computer, from the browser: the platform first (navigator.userAgentData.platform or
 * navigator.platform), the user-agent text only if that says nothing. Unknown systems get macOS.
 */
export function detectOs(platform: string, userAgent: string): Os {
  return osIn(platform) ?? osIn(userAgent) ?? 'macos';
}

export function browserOs(): Os {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  return detectOs(nav.userAgentData?.platform || nav.platform || '', nav.userAgent || '');
}

/** The OS tabs, the student's own first. */
export const osOrder = (mine: Os): Os[] => [mine, ...(['macos', 'windows', 'linux'] as Os[]).filter((o) => o !== mine)];

export const DOWNLOAD_URL = 'https://ollama.com/download';
export const LINUX_INSTALL = 'curl -fsSL https://ollama.com/install.sh | sh';
export const pullCommand = (model: string) => `ollama pull ${model}`;

/** Running on this computer for development: Ollama already allows localhost, so step 3 is not needed. */
export function isLocalOrigin(origin: string): boolean {
  try {
    const host = new URL(origin).hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host.endsWith('.localhost');
  } catch {
    return false;
  }
}

/** Step 3: let Ollama answer this site. `origin` is window.location.origin. */
export function originCommands(os: Os, origin: string): { command: string; after: string } {
  if (os === 'macos') return { command: `launchctl setenv OLLAMA_ORIGINS "${origin}"`, after: 'Then quit the Ollama app (menu bar icon → Quit Ollama) and open it again.' };
  if (os === 'windows') return { command: `setx OLLAMA_ORIGINS "${origin}"`, after: 'Run it in Command Prompt or PowerShell. Then quit Ollama from the system tray and open it again.' };
  return {
    command: [
      'sudo mkdir -p /etc/systemd/system/ollama.service.d',
      `printf '[Service]\\nEnvironment="OLLAMA_ORIGINS=${origin}"\\n' | sudo tee /etc/systemd/system/ollama.service.d/override.conf`,
      'sudo systemctl daemon-reload && sudo systemctl restart ollama',
    ].join('\n'),
    after: 'This adds a systemd override for the ollama service with the setting, then restarts it.',
  };
}

export type CheckResult =
  | { kind: 'connected'; models: string[] }
  | { kind: 'no-model'; models: string[] }
  | { kind: 'not-running' }
  | { kind: 'blocked' };

/** "llama3.2:3b" also matches "llama3.2:3b-instruct-q4_K_M" and the like. */
export const hasModel = (names: string[], model: string) => names.some((n) => n === model || n.startsWith(`${model}-`));

async function within(url: string, init: RequestInit, ms: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Asks Ollama for its models (GET /api/tags). A readable answer is "connected" or "no-model". If it cannot be
 * read, a no-cors request tells the two failures apart: Ollama answers but does not allow this site (blocked,
 * step 3), or nothing answers at all (not running, or the browser keeps the site from the local network).
 */
export async function checkOllama(model: string, base = OLLAMA_URL, ms = AI_CHECK_TIMEOUT_MS): Promise<CheckResult> {
  try {
    const res = await within(`${base}/api/tags`, {}, ms);
    if (!res.ok) return { kind: 'blocked' };
    const data = (await res.json()) as { models?: { name?: string; model?: string }[] };
    const names = [...new Set((data.models ?? []).map((m) => m.name || m.model || '').filter(Boolean))];
    return hasModel(names, model) ? { kind: 'connected', models: names } : { kind: 'no-model', models: names };
  } catch {
    try {
      await within(`${base}/api/tags`, { mode: 'no-cors' }, ms);
      return { kind: 'blocked' };
    } catch {
      return { kind: 'not-running' };
    }
  }
}
