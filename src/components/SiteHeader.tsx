// The one header on every page (owner, 2026-12-02; docs/new-mockups "Practice continue, backup,
// filters"): logo + StepViz (goes to Home), then Practice, Examples, Learn TypeScript, How it works and Sign in. The
// current page's link is purple and bold with a 3 px underline and aria-current="page". Phones: the
// links move into a ⋮ menu (the same menu pattern as the step view's top bar), so nothing overflows.
// The step views keep their own top bar (the spec's Screen 2 / 3 / 4 bar).
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Icon } from './Icon';
import { ComingSoonButton } from './ComingSoon';
import { PHONE_QUERY, useMediaQuery } from '../hooks/useMediaQuery';
import './SiteHeader.css';

export type SitePage = 'home' | 'practice' | 'learn-typescript' | 'how-it-works';

// Examples is a part of Home (the example chips), not a page: from another page the link opens
// Home and Home scrolls to the chips once.
let examplesPending = false;

/** True once, when Home was opened from the Examples link on another page. */
export function takeExamplesRequest(): boolean {
  const pending = examplesPending;
  examplesPending = false;
  return pending;
}

interface Props {
  current: SitePage;
  /** Home: scroll to the example chips (on other pages the link opens Home first). */
  onExamples?: () => void;
}

export function SiteHeader({ current, onExamples }: Props) {
  const phone = useMediaQuery(PHONE_QUERY);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!phone) setOpen(false);
  }, [phone]);

  const here = (page: SitePage) => (page === current ? { 'aria-current': 'page' as const } : {});
  const examples = (e: MouseEvent) => {
    setOpen(false);
    if (onExamples) {
      e.preventDefault();
      onExamples();
    } else {
      examplesPending = true;
    }
  };

  const links = (
    <>
      <a className="site-nav__link" href="#/practice" {...here('practice')} onClick={() => setOpen(false)}>
        Practice
      </a>
      <a className="site-nav__link" href="#/" onClick={examples}>
        Examples
      </a>
      {/* Learn TypeScript (owner, 2026-12-04; docs/new-mockups/1-landing.png): a NEW badge beside it. */}
      <a className="site-nav__link" href="#/learn/typescript" {...here('learn-typescript')} onClick={() => setOpen(false)}>
        Learn TypeScript
        <span className="site-nav__badge" aria-hidden="true">
          NEW
        </span>
        <span className="visually-hidden"> (new)</span>
      </a>
      <a className="site-nav__link" href="#/how-it-works" {...here('how-it-works')} onClick={() => setOpen(false)}>
        How it works
      </a>
      <ComingSoonButton className="site-nav__signin" align="end">
        Sign in
      </ComingSoonButton>
    </>
  );

  return (
    <header className="site-header">
      <a className="site-logo" href="#/" aria-label="StepViz home" {...(current === 'home' ? { 'aria-current': 'page' as const } : {})}>
        <Icon name="logo" size={24} className="site-logo__mark" />
        <span className="site-logo__name">StepViz</span>
      </a>
      {phone ? (
        <div className="site-menu" ref={menuRef}>
          <button
            ref={buttonRef}
            type="button"
            className="site-menu__button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name="more" size={22} />
          </button>
          {open && (
            <nav className="site-menu__panel site-nav" id="site-menu" aria-label="Main">
              {links}
            </nav>
          )}
        </div>
      ) : (
        <nav className="site-nav" aria-label="Main">
          {links}
        </nav>
      )}
    </header>
  );
}
