// The Ollama setup guide's facts (Node): OS detection, the commands built from the real site address, the four
// connection results, and the stored AI choices.
import { test, expect } from '@playwright/test';
import { checkOllama, detectOs, isLocalOrigin, originCommands, osOrder, pullCommand, hasModel } from '../src/ai/setup';
import { parseAiSettings, DEFAULT_AI_SETTINGS } from '../src/ai/settings';

test('OS detection picks the student\'s computer from the browser', () => {
  expect(detectOs('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)')).toBe('macos');
  expect(detectOs('macOS', '')).toBe('macos');
  expect(detectOs('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
  expect(detectOs('Windows', '')).toBe('windows');
  expect(detectOs('Linux x86_64', 'Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
  expect(detectOs('', 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)')).toBe('linux');
  // phones are not computers; the guide falls back to macOS (phones get a note instead of the guide)
  expect(detectOs('iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)')).toBe('macos');
  // the platform wins over the user-agent text (which browsers and tools may change)
  expect(detectOs('MacIntel', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('macos');
  expect(detectOs('', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
  expect(osOrder('linux')).toEqual(['linux', 'macos', 'windows']);
});

test('step 3 commands use the real site address, per OS; localhost needs no step 3', () => {
  const origin = 'https://example.github.io';
  expect(originCommands('macos', origin).command).toBe('launchctl setenv OLLAMA_ORIGINS "https://example.github.io"');
  expect(originCommands('windows', origin).command).toBe('setx OLLAMA_ORIGINS "https://example.github.io"');
  const linux = originCommands('linux', origin).command;
  expect(linux).toContain('/etc/systemd/system/ollama.service.d/override.conf');
  expect(linux).toContain('Environment="OLLAMA_ORIGINS=https://example.github.io"');
  expect(linux).toContain('sudo systemctl daemon-reload && sudo systemctl restart ollama');
  for (const os of ['macos', 'windows', 'linux'] as const) expect(originCommands(os, 'https://other.site').command).toContain('https://other.site');
  expect(isLocalOrigin('http://localhost:5173')).toBe(true);
  expect(isLocalOrigin('http://127.0.0.1:4317')).toBe(true);
  expect(isLocalOrigin('https://sanjayspear.github.io')).toBe(false);
  expect(pullCommand('qwen2.5-coder:7b')).toBe('ollama pull qwen2.5-coder:7b');
});

test('the linux command is a valid shell line that writes the override file', () => {
  const cmd = originCommands('linux', 'https://a.b').command.split('\n')[1];
  // printf turns \n into new lines: [Service] and the Environment line
  expect(cmd).toBe(`printf '[Service]\\nEnvironment="OLLAMA_ORIGINS=https://a.b"\\n' | sudo tee /etc/systemd/system/ollama.service.d/override.conf`);
});

/** A stand-in fetch: what Ollama (or nothing) answers for cors and no-cors requests. */
function fakeFetch(behaviour: 'connected' | 'no-model' | 'blocked' | 'not-running') {
  return async (_url: string | URL | Request, init?: RequestInit) => {
    const noCors = init?.mode === 'no-cors';
    if (behaviour === 'not-running') throw new TypeError('Failed to fetch');
    if (behaviour === 'blocked') {
      if (noCors) return new Response(null, { status: 200 });
      throw new TypeError('Failed to fetch (CORS)');
    }
    const models = behaviour === 'connected' ? [{ name: 'llama3.2:3b-instruct-q4_K_M', model: 'llama3.2:3b-instruct-q4_K_M' }] : [{ name: 'mistral:7b' }];
    return new Response(JSON.stringify({ models }), { status: 200 });
  };
}

test('each connection check result', async () => {
  const real = globalThis.fetch;
  try {
    globalThis.fetch = fakeFetch('connected') as typeof fetch;
    expect(await checkOllama('llama3.2:3b')).toEqual({ kind: 'connected', models: ['llama3.2:3b-instruct-q4_K_M'] });
    globalThis.fetch = fakeFetch('no-model') as typeof fetch;
    expect(await checkOllama('llama3.2:3b')).toEqual({ kind: 'no-model', models: ['mistral:7b'] });
    globalThis.fetch = fakeFetch('blocked') as typeof fetch;
    expect(await checkOllama('llama3.2:3b')).toEqual({ kind: 'blocked' });
    globalThis.fetch = fakeFetch('not-running') as typeof fetch;
    expect(await checkOllama('llama3.2:3b')).toEqual({ kind: 'not-running' });
  } finally {
    globalThis.fetch = real;
  }
  expect(hasModel(['qwen2.5-coder:7b'], 'llama3.2:3b')).toBe(false);
});

test('stored AI choices: defaults, any installed model name, and broken data fall back safely', () => {
  expect(parseAiSettings(null)).toEqual(DEFAULT_AI_SETTINGS);
  expect(DEFAULT_AI_SETTINGS).toEqual({ enabled: false, dismissed: false, model: 'llama3.2:3b', codeModel: 'qwen2.5-coder:7b' });
  expect(parseAiSettings('{ broken')).toEqual(DEFAULT_AI_SETTINGS);
  // any model installed in Ollama may be chosen (AI settings lists them); malformed names fall back
  expect(parseAiSettings(JSON.stringify({ enabled: 'yes', dismissed: true, model: 'mistral:7b' }))).toEqual({ enabled: false, dismissed: true, model: 'mistral:7b', codeModel: 'qwen2.5-coder:7b' });
  expect(parseAiSettings(JSON.stringify({ enabled: true, model: 'rm -rf /', codeModel: 42 }))).toEqual({ enabled: true, dismissed: false, model: 'llama3.2:3b', codeModel: 'qwen2.5-coder:7b' });
  expect(parseAiSettings(JSON.stringify({ enabled: true, model: 'qwen2.5-coder:7b', codeModel: 'deepseek-coder:6.7b' }))).toEqual({ enabled: true, dismissed: false, model: 'qwen2.5-coder:7b', codeModel: 'deepseek-coder:6.7b' });
});
