import { STAT_META } from '../data/tags';
import { STAT_KEYS, type StatBlock } from '../types';
import { clamp } from '../lib/format';

interface StatBarsProps {
  base: StatBlock;
  final: StatBlock;
}

export function StatBars({ base, final }: StatBarsProps) {
  return (
    <div className="stat-bars">
      {STAT_KEYS.map((key) => {
        const delta = final[key] - base[key];
        const state = delta > 0 ? 'gain' : delta < 0 ? 'loss' : 'same';
        const label = STAT_META[key].label;
        return (
          <div
            className="stat-row"
            key={key}
            aria-label={`${label}：裸枪 ${base[key]}，改装后 ${final[key]}`}
          >
            <span className="stat-name">{label}</span>
            <div className="stat-track" aria-hidden="true">
              <span className="stat-base-marker" style={{ left: `${clamp(base[key])}%` }} />
              <span
                className={`stat-fill ${state}`}
                style={{ width: `${clamp(final[key])}%` }}
              />
            </div>
            <span className="stat-numbers" aria-hidden="true">
              <b>{final[key]}</b>
              {delta !== 0 && (
                <em className={state}>
                  {delta > 0 ? '+' : ''}
                  {delta}
                </em>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
