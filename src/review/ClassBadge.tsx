import type { MoveClass } from './classify';
import { CLASS_INFO } from './classify';

/** Round category badge (T, ★, ✓, ?!, ?, ??, □). */
export function ClassBadge({ cls, size = 24 }: { cls: MoveClass; size?: number }) {
  const info = CLASS_INFO[cls];
  return (
    <span
      className="class-badge"
      title={info.label}
      aria-label={info.label}
      role="img"
      style={{
        minWidth: size,
        height: size,
        fontSize: Math.round(size * 0.5),
        background: info.color,
        color: info.ink,
      }}
    >
      {info.symbol}
    </span>
  );
}
