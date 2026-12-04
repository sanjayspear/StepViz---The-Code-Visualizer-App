// A progress bar with its numbers for assistive technology. At 0 it shows no fill at all (not a dot).
export function ProgressBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="learn-bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      {pct > 0 && <div className="learn-bar__fill" style={{ width: `${pct}%` }} />}
    </div>
  );
}
