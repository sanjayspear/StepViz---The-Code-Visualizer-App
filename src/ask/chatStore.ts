// The Ask conversations (owner, 2026-12-07): kept in memory only, never in storage (answers can hold the
// student's code). One conversation for Home and the step view ('main'), so it carries over when the student
// presses Visualize and comes back with Edit code; one per Practice question. A page refresh starts afresh;
// Clear empties one. Changing the code never clears it.
import { useSyncExternalStore } from 'react';

export interface Chat<Card> {
  cards: Card[];
  /** the code as it was when the last question was sent (for "Code updated") */
  sentCode: string | null;
}

const chats = new Map<string, Chat<unknown>>();
const listeners = new Set<() => void>();
const EMPTY: Chat<never> = { cards: [], sentCode: null };

export function getChat<Card>(key: string): Chat<Card> {
  return (chats.get(key) as Chat<Card> | undefined) ?? EMPTY;
}

export function setChat<Card>(key: string, change: (c: Chat<Card>) => Chat<Card>) {
  chats.set(key, change(getChat<Card>(key)) as Chat<unknown>);
  for (const l of listeners) l();
}

export function clearChat(key: string) {
  chats.delete(key);
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useChat<Card>(key: string): Chat<Card> {
  return useSyncExternalStore(subscribe, () => getChat<Card>(key));
}
