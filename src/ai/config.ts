// AI explanations (owner, 2026-12-06: "bring AI to main, opt-in"): a model run by Ollama on the student's own
// computer. StepViz talks only to Ollama on this computer (localhost; the site's network policy allows nothing
// else), the AI only ever sees facts from the exact trace, and the built-in explanations stay the default.

/** Ollama's local address (its default port). */
export const OLLAMA_URL = 'http://localhost:11434';

export interface AiModel {
  id: string;
  label: string;
  note: string;
}

/** The models the setup guide offers. The first is the default. */
export const AI_MODELS: AiModel[] = [
  { id: 'llama3.2:3b', label: 'Llama 3.2 3B', note: 'Recommended: small and fast (about 2 GB).' },
  { id: 'qwen2.5-coder:7b', label: 'Qwen2.5 Coder 7B', note: 'Explains code better, but needs more memory (about 5 GB download, 8 GB of RAM or more).' },
];
export const DEFAULT_MODEL = AI_MODELS[0].id;
/** Recommended for "write a program to ..." (used when installed). */
export const DEFAULT_CODE_MODEL = AI_MODELS[1].id;

/** How long one check for Ollama may take. */
export const AI_CHECK_TIMEOUT_MS = 4_000;
/** While the setup guide is open, check again this often. */
export const AI_RECHECK_MS = 3_000;
/** One explanation may take at most this long (slower computers take longer). */
export const AI_TIMEOUT_MS = 60_000;
/** Explain the current step and prepare this many after it. */
export const AI_PREFETCH = 2;
