const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** Share of the monthly budget already spent, as a ring (SVG). */
export function BudgetRing({ spentEur, budgetEur }: { spentEur: number; budgetEur: number }) {
  const percent = budgetEur > 0 ? (spentEur / budgetEur) * 100 : 0;
  const shown = Math.round(percent);
  const dash = (Math.min(100, Math.max(0, percent)) / 100) * CIRCUMFERENCE;
  const over = percent >= 100;
  return (
    <svg
      width="112"
      height="112"
      viewBox="0 0 112 112"
      role="img"
      aria-label={`Budget mensuel utilisé : ${shown} %`}
    >
      <circle cx="56" cy="56" r={RADIUS} fill="none" stroke="var(--border)" strokeWidth="12" />
      {dash > 0 && (
        <circle
          cx="56"
          cy="56"
          r={RADIUS}
          fill="none"
          stroke={over ? 'var(--cls-blunder)' : 'var(--accent)'}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash.toFixed(1)} ${CIRCUMFERENCE.toFixed(1)}`}
          transform="rotate(-90 56 56)"
        />
      )}
      <text x="56" y="54" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="800">
        {shown} %
      </text>
      <text x="56" y="72" textAnchor="middle" fill="#bababa" fontSize="11" fontWeight="600">
        du budget
      </text>
    </svg>
  );
}
