import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { CATEGORY_META } from '../data/weapons';
import { STAT_META } from '../data/tags';
import type { StatKey } from '../types';
import type { WeaponRecommendation } from '../lib/recommend';
import { formatNumber } from '../lib/format';

interface WeaponCardProps {
  recommendation: WeaponRecommendation;
  focusStats: StatKey[];
}

export function WeaponCard({ recommendation, focusStats }: WeaponCardProps) {
  const { weapon, fitScore } = recommendation;
  const meta = CATEGORY_META[weapon.category];

  return (
    <a
      className="weapon-card"
      href={`#/weapon/${weapon.id}`}
      aria-label={`查看 ${weapon.name} 的三档改枪方案，画像契合 ${Math.round(fitScore)}`}
    >
      <span className="weapon-watermark" aria-hidden="true">
        {meta.code}
      </span>
      <div className="weapon-card-top">
        <span className="weapon-category">
          <b>{meta.code}</b>
          {meta.label}
        </span>
        <span className="weapon-fit" title="按你的标签加权后的属性均分">
          契合 <b>{Math.round(fitScore)}</b>
        </span>
      </div>

      <div className="weapon-title-row">
        <h3>{weapon.name}</h3>
        <ArrowUpRight size={20} strokeWidth={1.8} aria-hidden="true" />
      </div>
      <p className="weapon-tagline">{weapon.tagline}</p>
      <p className="weapon-role">{weapon.role}</p>

      <div className="weapon-mini-stats">
        {focusStats.map((key) => (
          <div className="mini-stat" key={key}>
            <span>{STAT_META[key].label}</span>
            <div className="mini-track" aria-hidden="true">
              <span style={{ width: `${weapon.base[key]}%` }} />
            </div>
            <b>{weapon.base[key]}</b>
          </div>
        ))}
      </div>

      <div className="weapon-card-foot">
        <span>
          裸枪 <b>{formatNumber(weapon.baseCost)}</b> 哈夫币
        </span>
        <span className="weapon-card-link">
          查看三档方案
          <ChevronRight size={15} aria-hidden="true" />
        </span>
      </div>
    </a>
  );
}
