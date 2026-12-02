// "What you will see": a small working preview of the Factorial example (owner, 2026-12-02;
// docs/new-mockups "Home live preview"). Five steps from the real trace (src/examples/
// factorialPreview.ts), with Back / Next; nothing runs and nothing loads. The code follows the code
// areas' light / dark choice (.code-area) and shows like the editor (colors, numbers, no ligatures).
import { useMemo, useRef, useState } from 'react';
import { PREVIEW_SOURCE, PREVIEW_STEPS } from '../../examples/factorialPreview';
import { highlightLines } from '../../code/highlight';
import { colored } from '../../code/Colored';
import { Icon } from '../../components/Icon';

export function LivePreview() {
  const [at, setAt] = useState(0);
  const lines = useMemo(() => highlightLines(PREVIEW_SOURCE.replace(/\n+$/, ''), 'python'), []);
  const back = useRef<HTMLButtonElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const step = PREVIEW_STEPS[at];
  const last = PREVIEW_STEPS.length - 1;

  // A disabled button can't keep the focus: hand it to the other one.
  const go = (to: number) => {
    setAt(to);
    if (to === 0) next.current?.focus();
    if (to === last) back.current?.focus();
  };

  return (
    <div className="preview" data-testid="live-preview">
      <div className="preview__head">
        <span>Factorial · Python</span>
        <span className="preview__count">
          Step {at + 1} of {PREVIEW_STEPS.length}
        </span>
      </div>

      <pre className="preview__code code-area" aria-label="Factorial example in Python">
        <code>
          {lines.map((tokens, i) => (
            <span key={i} className={`preview__row${i + 1 === step.line ? ' preview__row--active' : ''}`} aria-current={i + 1 === step.line ? 'step' : undefined}>
              <span className="code-row__num" aria-hidden="true">
                {i + 1}
              </span>
              {colored(tokens)}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>

      <div className="preview__state">
        <div>
          <h3 className="preview__label">Variables</h3>
          <ul className="preview__boxes">
            {step.vars.map(([name, value]) => (
              <li key={name} className="preview__box">
                {name} = {value}
              </li>
            ))}
            {step.returns && <li className="preview__box preview__box--returns">{step.returns}</li>}
          </ul>
        </div>
        <div>
          <h3 className="preview__label">Call stack</h3>
          <ol className="preview__stack">
            {step.stack.map((name, i) => {
              const top = i === step.stack.length - 1;
              return (
                <li key={`${name}-${i}`} className={`preview__chip${top ? ' preview__chip--top' : ''}`}>
                  {name}
                  {top && <span className="visually-hidden"> (top of the stack, running now)</span>}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {step.output && (
        <p className="preview__output">
          <span className="preview__label">Output</span> <code>{step.output.trim()}</code>
        </p>
      )}

      <div className="preview__explain" aria-live="polite" aria-atomic="true" data-testid="preview-explain">
        <span className="visually-hidden">
          Step {at + 1} of {PREVIEW_STEPS.length}, line {step.line}.{' '}
        </span>
        <p>
          <strong>What is happening:</strong> {step.what}
        </p>
        {step.life && (
          <p className="preview__life">
            <strong>In real life:</strong> {step.life}
          </p>
        )}
      </div>

      <div className="preview__controls">
        <button ref={back} type="button" className="preview__btn" aria-label="Back: previous step of the preview" disabled={at === 0} onClick={() => go(at - 1)}>
          <Icon name="arrow-left" size={18} /> Back
        </button>
        <button
          ref={next}
          type="button"
          className="preview__btn preview__btn--primary"
          aria-label="Next: next step of the preview"
          disabled={at === last}
          onClick={() => go(at + 1)}
        >
          Next <Icon name="arrow-right" size={18} />
        </button>
      </div>
    </div>
  );
}
