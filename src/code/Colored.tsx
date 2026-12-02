// Read-only colored code (the step view and the worked answers).
import type { Token } from './highlight';

/** A line's colored runs (plain names keep the code text color). */
export function colored(tokens: Token[] | undefined) {
  return (tokens ?? []).map((t, k) => (t.cls ? <span key={k} className={t.cls}>{t.text}</span> : t.text));
}
