import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { CATEGORY_META } from '../data/weapons';
import { SLOT_META, TAG_BY_ID } from '../data/tags';
import type { BuildPlan, Profile, Weapon } from '../types';
import { combineTagWeights, preferredPlanId, rankWeightedStats } from '../lib/profile';
import { generateBuilds } from '../lib/recommend';
import { copyText } from '../lib/clipboard';
import { formatCost, formatNumber } from '../lib/format';
import { PlanCard } from '../components/PlanCard';
import { TagIcon } from '../components/TagIcon';

interface WeaponDetailPageProps {
  weapon: Weapon;
  profile: Profile;
}

export function WeaponDetailPage({ weapon, profile }: WeaponDetailPageProps) {
  const meta = CATEGORY_META[weapon.category];
  const builds = useMemo(() => generateBuilds(weapon, profile.tags), [weapon, profile.tags]);
  const focus = useMemo(
    () => rankWeightedStats(profile.tags).slice(0, 4),
    [profile.tags],
  );
  const weights = useMemo(() => combineTagWeights(profile.tags), [profile.tags]);
  const preferredPlan = builds.find((plan) => plan.id === preferredPlanId(profile.tags)) ?? builds[1];
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current !== null) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2800);
  };

  const handleCopy = async (plan: BuildPlan) => {
    const lines = [
      `【${weapon.name}】${plan.title}（${plan.badge}）`,
      `整枪造价：${formatNumber(plan.totalCost)} 哈夫币（配件 ${formatNumber(plan.attachmentCost)}）`,
      `打法契合：${plan.fitScore.toFixed(1)} / 性价比指数：${plan.valueScore}`,
      `适合标签：${profile.tags.map((tagId) => TAG_BY_ID[tagId].label).join(' / ')}`,
      '配件：',
      ...plan.slots.map(
        ({ slot, attachment }) =>
          `- ${SLOT_META[slot].label}：${attachment?.name ?? '不安装'}`,
      ),
      `优点：${plan.pros.join('；')}`,
      `缺点：${plan.cons.join('；')}`,
      `取舍：${plan.tradeoff}`,
    ];
    const copied = await copyText(lines.join('\n'));
    showToast(
      copied ? `已复制「${weapon.name} · ${plan.title}」` : '复制失败，请手动记录方案',
    );
  };

  const fitDelta = builds[0].fitScore - builds[0].baseFitScore;

  return (
    <main className="weapon-detail page-width">
      <a className="back-link" href="#/weapons">
        <ArrowLeft size={16} aria-hidden="true" />
        返回枪械库
      </a>

      <section className="weapon-hero">
        <div className="weapon-hero-copy">
          <div className="weapon-hero-kicker">
            <span className="weapon-code">{meta.code}</span>
            <span>{meta.label}</span>
          </div>
          <h1>{weapon.name}</h1>
          <p className="weapon-hero-tagline">{weapon.tagline}</p>
          <div className="weapon-hero-meta">
            <span>定位：{weapon.role}</span>
            <span>裸枪参考价：{formatCost(weapon.baseCost)}</span>
          </div>
          <div className="weapon-adapted-tags" aria-label="当前适配的画像标签">
            {profile.tags.map((tagId) => (
              <span className="tag-chip" key={tagId}>
                <TagIcon tagId={tagId} size={14} />
                {TAG_BY_ID[tagId].label}
              </span>
            ))}
          </div>
        </div>

        <aside className="weapon-fit-panel panel" aria-label="当前画像与拟合信息">
          <div className="weapon-fit-score">
            <div>
              <span>画像契合</span>
              <small>满配方案 · 按你的标签加权</small>
            </div>
            <strong>{builds[0].fitScore.toFixed(1)}</strong>
          </div>
          <p className="weapon-fit-delta">
            比裸枪 <b>{fitDelta >= 0 ? '+' : ''}{fitDelta.toFixed(1)}</b>
          </p>
          <div className="weapon-focus">
            <span>当前优先属性</span>
            <ul>
              {focus.map((item) => (
                <li key={item.key}>
                  <span>{item.label}</span>
                  <b>{Math.round(weights[item.key] * 100)}%</b>
                </li>
              ))}
            </ul>
          </div>
          <a className="inline-link" href="#/profile">
            调整标签
            <ChevronRight size={15} aria-hidden="true" />
          </a>
        </aside>
      </section>

      <section className="tradeoff-intro">
        <div className="tradeoff-copy">
          <span className="eyebrow">PERFORMANCE ≠ VALUE</span>
          <h2>高性能和高性价比，通常不能同时拥有。</h2>
          <p>
            同一把 {weapon.name}，下面三套方案用“配件预算帽”切出三个档位。属性变化相对裸枪，
            方案之间少了什么、省了多少，都会直接标在卡片上。
          </p>
        </div>
        <div className="tradeoff-scale" aria-hidden="true">
          <div className="scale-labels">
            <span>满配 · 性能优先</span>
            <span>省钱 · 性价比</span>
          </div>
          <div className="scale-line">
            <span />
            <span />
            <span />
          </div>
          <div className="scale-foot">
            <span>价格更高</span>
            <span>属性让步更多</span>
          </div>
        </div>
      </section>

      <p className="plan-suggestion">
        <span>按你的预算习惯</span>
        建议先看 <b>方案 {String(preferredPlan.index).padStart(2, '0')} · {preferredPlan.title}</b>
        ，另外两档保留给你比较代价。
      </p>

      <div className="plan-grid">
        {builds.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            weapon={weapon}
            onCopy={(selectedPlan) => {
              void handleCopy(selectedPlan);
            }}
          />
        ))}
      </div>

      <section className="method-panel panel">
        <div className="panel-head">
          <div>
            <span className="eyebrow">HOW IT WORKS</span>
            <h2>这三套方案是怎么算出来的？</h2>
          </div>
        </div>
        <div className="method-steps">
          <article>
            <b>01</b>
            <h3>标签变成权重</h3>
            <p>把「{profile.tags.map((tagId) => TAG_BY_ID[tagId].label).join('」「')}」的属性偏好平均后归一化，得到你的改枪权重。</p>
          </article>
          <article>
            <b>02</b>
            <h3>遍历所有配件组合</h3>
            <p>对每个槽位枚举可用配件与“不安装”，过滤掉枪械不支持的选项，再逐一计算最终属性。</p>
          </article>
          <article>
            <b>03</b>
            <h3>用价格帽切出三档</h3>
            <p>满配追求标签契合；均衡与省钱方案把配件预算分别压到满配的 68% 和 38%，再选其中契合度最高的组合。</p>
          </article>
        </div>
        <p className="microcopy">
          本项目的枪械、配件数值与价格为社区示意数据，不是官方实时数值；请以游戏内当前版本为准。
          方案是理论计算，建议进靶场验证后再带入对局。
        </p>
      </section>

      <div className={`toast${toast ? ' is-visible' : ''}`} role="status" aria-live="polite">
        {toast}
      </div>
    </main>
  );
}
