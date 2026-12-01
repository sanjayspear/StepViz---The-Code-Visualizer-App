// "Share link" (spec section 8). Phones open their own share menu (Messages, WhatsApp, mail...);
// everywhere else, and when there is no share menu, the link is copied and a small note says so.
// If copying is not allowed, the link is put in the address bar instead, to copy from there.
import { useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';
import './ComingSoon.css';

const NOTE_MS = 2500;

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  /** Builds the link when the button is pressed (it holds the step being looked at). */
  makeUrl: () => Promise<string>;
  /** The program's title, for the phone's share menu. */
  shareTitle: string;
  /** Use the phone's share menu when there is one. */
  useShareMenu: boolean;
  align?: 'start' | 'center' | 'end';
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers, or the page is not allowed to write to the clipboard.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }
}

export function ShareButton({ makeUrl, shareTitle, useShareMenu, align = 'center', children, ...rest }: Props) {
  const [note, setNote] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const show = (text: string) => {
    setNote(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNote(''), NOTE_MS);
  };

  const onClick = async () => {
    const url = await makeUrl();
    if (useShareMenu && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `StepViz: ${shareTitle}`, url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return; // closed without sharing
      }
    }
    if (await copy(url)) {
      show('Link copied');
    } else {
      window.history.replaceState(null, '', url);
      show('Copy the link from the address bar');
    }
  };

  return (
    <span className="coming-soon">
      <button type="button" {...rest} onClick={() => void onClick()}>
        {children}
      </button>
      <span className={`coming-soon__note coming-soon__note--${align}`} role="status" aria-live="polite">
        {note}
      </span>
    </span>
  );
}
