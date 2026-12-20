import { ArrowRight, CircleCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProgressRing } from '../ui';

function headline(score) {
  if (score >= 90) return 'Your legacy is well protected';
  if (score >= 60) return 'You’re getting there';
  if (score >= 30) return 'A good start: keep going';
  return 'Let’s build your vault';
}

/** The Legacy Readiness Score: LegacyVault's signature widget. */
export function ReadinessCard({ readiness }) {
  const { score, suggestions, checks } = readiness;
  const completed = checks.filter((c) => c.done).length;

  return (
    <div className="card relative overflow-hidden p-6">
      <div className="absolute -top-20 -right-20 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <ProgressRing value={score} />
        <div className="flex-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-emerald-600 uppercase">
            <Sparkles className="h-3.5 w-3.5" /> Legacy Readiness
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">{headline(score)}</h2>
          <p className="mt-1 text-sm text-muted">
            {completed} of {checks.length} checks complete
          </p>

          {suggestions.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {suggestions.slice(0, 3).map((s) => (
                <li key={s.key}>
                  <Link
                    to={s.link}
                    className="group flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm text-ink transition hover:border-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5"
                  >
                    {s.text}
                    <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5 group-hover:text-emerald-600" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 flex items-center gap-2 text-sm font-medium text-emerald-600">
              <CircleCheck className="h-4 w-4" /> Everything is in place. Review it every few months.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
