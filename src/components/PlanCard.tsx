import { useState } from 'react';
import { ChevronDown, Copy, Info, Target, TrendingDown, TrendingUp } from 'lucide-react';
import { SLOT_META } from '../data/tags';
import type { BuildPlan, Weapon } from '../types';
import { clamp, formatNumber } from '../lib/format';
import { StatBars } from './StatBars';

interface PlanCardProps {
  plan: BuildPlan;
  weapon: Weapon;
  onCopy: (plan: BuildPlan) => void;
}

function scoreText(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function ScoreLine({
  label,
  value,
  hint,
}: {
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="score-line" title={hint}>
      <div className="score-line-head">
        <span>{label}</span>
        <b>{scoreText(value)}</b>
      </div>
      <div className="score-track" aria-hidden="true">
        <span style={{ width: `${clamp(value)}%` }} />
      </div>
    </div>
  );
}

export function PlanCard({ plan, weapon, onCopy }: PlanCardProps) {
  const [expanded, setExpanded] = useState(false);
  const installedCount = plan.slots.filter((slot) => slot.attachment).length;
  const statsId = `plan-stats-${plan.id}`;

  return (
    <article className={`plan-card plan-${plan.id}`}>
      <div className="plan-head">
        <div>
          <span className="plan-index">方案 {String(plan.index).padStart(2, '0')}</span>
          <h3>{plan.title}</h3>
        </div>
        <span className={`plan-badge badge-${plan.id}`}>{plan.badge}</span>
      </div>
      <p className="plan-tagline">{plan.tagline}</p>

      <div className="plan-price-row">
        <div className="plan-price">
          <span>整枪造价</span>
          <strong>
            {formatNumber(plan.totalCost)}
            <small>哈夫币</small>
          </strong>
          <em>配件合计 {formatNumber(plan.attachmentCost)}</em>
        </div>
        {plan.costSaving > 0 && (
          <span className="plan-saving">
            省 <b>{plan.costSavingPercent}%</b>
          </span>
        )}
      </div>

      <div className="plan-scores">
        <ScoreLine
          label="打法契合"
          value={plan.fitScore}
          hint={`按你的标签加权后的属性均分；裸枪为 ${scoreText(plan.baseFitScore)}`}
        />
        <ScoreLine
          label="性价比指数"
          value={plan.valueScore}
          hint="只在这三套方案内部做相对比较，不是绝对性价比"
        />
      </div>

      <p className="plan-tradeoff">
        <Info size={16} strokeWidth={1.8} aria-hidden="true" />
        <span>{plan.tradeoff}</span>
      </p>

      <div className="pros-cons">
        <div className="point-block pros">
          <h4>
            <TrendingUp size={15} strokeWidth={2} aria-hidden="true" />
            优点
          </h4>
          <ul>
            {plan.pros.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <div className="point-block cons">
          <h4>
            <TrendingDown size={15} strokeWidth={2} aria-hidden="true" />
            缺点
          </h4>
          <ul>
            {plan.cons.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </div>

      <p className="plan-reason">
        <Target size={15} strokeWidth={1.8} aria-hidden="true" />
        <span>{plan.reason}</span>
      </p>

      <div className="plan-slots">
        <div className="plan-slots-head">
          <h4>配件清单</h4>
          <span>{installedCount} / 7 槽位已装</span>
        </div>
        <ul>
          {plan.slots.map(({ slot, attachment }) => (
            <li key={slot} className={attachment ? undefined : 'empty'}>
              <span className="slot-label">{SLOT_META[slot].label}</span>
              <span className="slot-value">{attachment?.name ?? '不安装'}</span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        className="detail-toggle"
        aria-expanded={expanded}
        aria-controls={statsId}
        onClick={() => setExpanded((value) => !value)}
      >
        <span>{expanded ? '收起完整属性' : '查看完整属性'}</span>
        <ChevronDown
          size={17}
          aria-hidden="true"
          className={expanded ? 'chevron open' : 'chevron'}
        />
      </button>

      {expanded && (
        <div id={statsId} className="plan-stats">
          <StatBars base={weapon.base} final={plan.finalStats} />
          <p className="microcopy">
            横条为改装后数值，竖线为裸枪位置；属性变化相对裸枪，最终以游戏内为准。
          </p>
        </div>
      )}

      <div className="plan-actions">
        <button type="button" className="btn btn-ghost btn-small" onClick={() => onCopy(plan)}>
          <Copy size={15} aria-hidden="true" />
          复制方案
        </button>
      </div>
    </article>
  );
}
