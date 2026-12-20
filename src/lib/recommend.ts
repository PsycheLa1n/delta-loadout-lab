import { getAttachmentsForSlot } from '../data/attachments';
import { STAT_META } from '../data/tags';
import {
  SLOT_IDS,
  STAT_KEYS,
  type Attachment,
  type BuildPlan,
  type BuildSlot,
  type PlanId,
  type StatBlock,
  type StatKey,
  type TagId,
  type Weapon,
} from '../types';
import { clamp, formatNumber } from './format';
import { combineTagWeights, rankWeightedStats } from './profile';

interface PlanMeta {
  index: number;
  title: string;
  badge: string;
  tagline: string;
}

const PLAN_META: Record<PlanId, PlanMeta> = {
  performance: {
    index: 1,
    title: '满配 · 本命向',
    badge: '性能优先',
    tagline: '把你最在意的属性拉到最高',
  },
  balanced: {
    index: 2,
    title: '均衡 · 万金油',
    badge: '综合推荐',
    tagline: '保住关键手感，预算也还能接受',
  },
  budget: {
    index: 3,
    title: '省钱 · 性价比',
    badge: '性价比',
    tagline: '只留下最划算的几件，其余能省就省',
  },
};

export const PLAN_ORDER: PlanId[] = ['performance', 'balanced', 'budget'];

interface Combo {
  key: string;
  slots: BuildSlot[];
  attachmentCost: number;
  totalCost: number;
  finalStats: StatBlock;
  fitScore: number;
}

const buildCache = new Map<string, BuildPlan[]>();

export function clearBuildCache(): void {
  buildCache.clear();
}

function emptyTotals(): StatBlock {
  return Object.fromEntries(STAT_KEYS.map((key) => [key, 0])) as StatBlock;
}

/**
 * 枚举每个槽位的“配件 / 不装”组合。
 * 当前数据量约 1 万种组合/枪，前端一次算完即可。
 */
function enumerateCombos(weapon: Weapon, weights: StatBlock): Combo[] {
  const options = SLOT_IDS.map((slot): Array<Attachment | null> => [
    null,
    ...getAttachmentsForSlot(slot, weapon.category),
  ]);
  const chosen: Array<Attachment | null> = Array.from({ length: SLOT_IDS.length }, () => null);
  const effectTotals = emptyTotals();
  const combos: Combo[] = [];

  const walk = (slotIndex: number, attachmentCost: number) => {
    if (slotIndex === SLOT_IDS.length) {
      const finalStats = Object.fromEntries(
        STAT_KEYS.map((key) => [key, clamp(weapon.base[key] + effectTotals[key])]),
      ) as StatBlock;
      const fit = STAT_KEYS.reduce((sum, key) => sum + finalStats[key] * weights[key], 0);
      combos.push({
        key: chosen.map((attachment) => attachment?.id ?? '-').join('|'),
        slots: SLOT_IDS.map((slot, index) => ({ slot, attachment: chosen[index] })),
        attachmentCost,
        totalCost: weapon.baseCost + attachmentCost,
        finalStats,
        fitScore: Math.round(fit * 10) / 10,
      });
      return;
    }

    for (const attachment of options[slotIndex]) {
      chosen[slotIndex] = attachment;
      if (!attachment) {
        walk(slotIndex + 1, attachmentCost);
        continue;
      }
      for (const key of STAT_KEYS) {
        effectTotals[key] += attachment.effects[key] ?? 0;
      }
      walk(slotIndex + 1, attachmentCost + attachment.price);
      for (const key of STAT_KEYS) {
        effectTotals[key] -= attachment.effects[key] ?? 0;
      }
    }
    chosen[slotIndex] = null;
  };

  walk(0, 0);
  return combos;
}

function pickBest(
  combos: Combo[],
  predicate: (combo: Combo) => boolean,
): Combo | undefined {
  let best: Combo | undefined;
  for (const combo of combos) {
    if (!predicate(combo)) continue;
    if (
      !best ||
      combo.fitScore > best.fitScore ||
      (combo.fitScore === best.fitScore && combo.attachmentCost < best.attachmentCost)
    ) {
      best = combo;
    }
  }
  return best;
}

function statChangeText(key: StatKey, delta: number): string {
  const sign = delta > 0 ? '+' : '';
  return `${STAT_META[key].label} ${sign}${delta}`;
}

function sortByWeightedMagnitude(
  entries: Array<{ key: StatKey; amount: number }>,
  weights: StatBlock,
): Array<{ key: StatKey; amount: number }> {
  return entries.sort(
    (left, right) =>
      Math.abs(right.amount) * (0.65 + weights[right.key]) -
        Math.abs(left.amount) * (0.65 + weights[left.key]) ||
      STAT_KEYS.indexOf(left.key) - STAT_KEYS.indexOf(right.key),
  );
}

function getGains(finalStats: StatBlock, baseStats: StatBlock, weights: StatBlock) {
  const changes = STAT_KEYS.map((key) => ({
    key,
    amount: finalStats[key] - baseStats[key],
  })).filter((entry) => entry.amount > 0);
  return sortByWeightedMagnitude(changes, weights);
}

function getLosses(finalStats: StatBlock, baseStats: StatBlock, weights: StatBlock) {
  const changes = STAT_KEYS.map((key) => ({
    key,
    amount: finalStats[key] - baseStats[key],
  })).filter((entry) => entry.amount < 0);
  return sortByWeightedMagnitude(changes, weights);
}

function getGaps(perfStats: StatBlock, finalStats: StatBlock, weights: StatBlock) {
  const changes = STAT_KEYS.map((key) => ({
    key,
    amount: perfStats[key] - finalStats[key],
  })).filter((entry) => entry.amount > 0);
  return sortByWeightedMagnitude(changes, weights);
}

function makeReason(planId: PlanId, focus: string): string {
  if (planId === 'performance') {
    return `你的标签让「${focus}」排在最前，因此优先提升这些属性，并把预算拉到最高。`;
  }
  if (planId === 'balanced') {
    return `你的标签让「${focus}」排在最前；均衡方案优先保住它们，再砍掉预算里最不划算的部分。`;
  }
  return `你的标签让「${focus}」排在最前；省钱方案只保留最划算的配件，接受部分属性让步。`;
}

function buildPlan(
  planId: PlanId,
  combo: Combo,
  perfCombo: Combo,
  budgetCombo: Combo,
  weapon: Weapon,
  weights: StatBlock,
  baseFitScore: number,
  valueScore: number,
): BuildPlan {
  const meta = PLAN_META[planId];
  const gains = getGains(combo.finalStats, weapon.base, weights);
  const losses = getLosses(combo.finalStats, weapon.base, weights);
  const gaps = getGaps(perfCombo.finalStats, combo.finalStats, weights);
  const gainTexts = gains.map((entry) => statChangeText(entry.key, entry.amount));
  const lossTexts = losses.map((entry) => statChangeText(entry.key, entry.amount));
  const gapTexts = gaps.map((entry) => `${STAT_META[entry.key].label} -${entry.amount}`);
  const costSaving = perfCombo.totalCost - combo.totalCost;
  const costSavingPercent =
    perfCombo.totalCost > 0 ? Math.round((costSaving / perfCombo.totalCost) * 100) : 0;

  const pros: string[] = [];
  const cons: string[] = [];

  if (planId === 'performance') {
    pros.push(...gainTexts.slice(0, 3));
    if (pros.length === 0) pros.push('属性上限最高');
    cons.push(...lossTexts.slice(0, 2));
    if (perfCombo.totalCost > budgetCombo.totalCost) {
      cons.push(`比省钱方案贵 ${formatNumber(perfCombo.totalCost - budgetCombo.totalCost)} 哈夫币`);
    }
    if (cons.length === 0) cons.push('预算最高');
  } else {
    pros.push(...gainTexts.slice(0, 2));
    if (costSaving > 0) {
      pros.push(`比满配省 ${formatNumber(costSaving)} 哈夫币（-${costSavingPercent}%）`);
    }
    if (pros.length === 0) pros.push('价格更低');

    cons.push(...lossTexts.slice(0, planId === 'budget' ? 2 : 1));
    if (gapTexts.length > 0) {
      cons.push(`比满配少：${gapTexts.slice(0, 2).join('、')}`);
    }
    if (combo.attachmentCost === 0) {
      cons.push('没有安装配件，仅靠裸枪属性');
    }
    if (cons.length === 0) cons.push('单项上限不如满配');
    if (cons.length > 3) cons.length = 3;
  }

  if (pros.length > 3) pros.length = 3;

  let tradeoff: string;
  if (planId === 'performance') {
    const gainPart =
      gainTexts.length > 0 ? `主要收益是${gainTexts.slice(0, 2).join('、')}` : '属性上限最高';
    const lossPart = lossTexts.length > 0 ? `，代价是${lossTexts.slice(0, 2).join('、')}` : '';
    const costPart =
      perfCombo.totalCost > budgetCombo.totalCost
        ? `；比省钱方案贵 ${formatNumber(perfCombo.totalCost - budgetCombo.totalCost)} 哈夫币`
        : '';
    tradeoff = `${gainPart}${lossPart}${costPart}。`;
  } else {
    const gapPart =
      gapTexts.length > 0
        ? `比满配少：${gapTexts.slice(0, 2).join('、')}`
        : lossTexts.length > 0
          ? `相对裸枪：${lossTexts.slice(0, 2).join('、')}`
          : '单项属性上限略低';
    tradeoff =
      costSaving > 0
        ? `省下 ${formatNumber(costSaving)} 哈夫币（${costSavingPercent}%），${gapPart}。`
        : `${gapPart}。`;
  }

  const deltas = Object.fromEntries(
    STAT_KEYS.map((key) => [key, combo.finalStats[key] - weapon.base[key]]),
  ) as StatBlock;

  return {
    id: planId,
    index: meta.index,
    title: meta.title,
    badge: meta.badge,
    tagline: meta.tagline,
    slots: combo.slots,
    attachmentCost: combo.attachmentCost,
    totalCost: combo.totalCost,
    finalStats: combo.finalStats,
    deltas,
    fitScore: combo.fitScore,
    baseFitScore,
    valueScore,
    pros,
    cons,
    reason: '',
    tradeoff,
    costSaving,
    costSavingPercent,
  };
}

/**
 * 生成三档方案：
 * - performance：在所有配件组合里，按标签权重选契合度最高的；
 * - balanced：配件预算不超过满配的 68%，尽量保留贴合度；
 * - budget：配件预算不超过满配的 38%，只留下最划算的配件。
 *
 * 这三档是“价格帽”而不是简单的“性能分 - 价格分”。这样用户能明确看到
 * 便宜的方案究竟牺牲了哪些属性，也能保证方案之间真的有价差。
 */
export function generateBuilds(weapon: Weapon, tags: TagId[]): BuildPlan[] {
  const cacheKey = `${weapon.id}|${[...tags].sort().join(',')}`;
  const cached = buildCache.get(cacheKey);
  if (cached) return cached;

  const weights = combineTagWeights(tags);
  const combos = enumerateCombos(weapon, weights);
  const perf = pickBest(combos, () => true);
  if (!perf) throw new Error(`无法为 ${weapon.name} 生成配件组合。`);

  const referenceCost =
    perf.attachmentCost > 0
      ? perf.attachmentCost
      : Math.max(...combos.map((combo) => combo.attachmentCost));
  const budgetCap = referenceCost * 0.38;
  const balancedCap = referenceCost * 0.68;

  const budget =
    pickBest(combos, (combo) => combo.attachmentCost > 0 && combo.attachmentCost <= budgetCap) ??
    pickBest(combos, (combo) => combo.attachmentCost <= budgetCap && combo.key !== perf.key) ??
    pickBest(combos, (combo) => combo.key !== perf.key) ??
    perf;

  const balanced =
    pickBest(
      combos,
      (combo) =>
        combo.key !== perf.key &&
        combo.key !== budget.key &&
        combo.attachmentCost > budget.attachmentCost &&
        combo.attachmentCost <= balancedCap &&
        combo.attachmentCost < perf.attachmentCost,
    ) ??
    pickBest(
      combos,
      (combo) =>
        combo.key !== perf.key &&
        combo.key !== budget.key &&
        combo.attachmentCost <= balancedCap,
    ) ??
    pickBest(
      combos,
      (combo) => combo.key !== perf.key && combo.key !== budget.key,
    ) ??
    budget;

  const selected: Record<PlanId, Combo> = { performance: perf, balanced, budget };
  const valueRaw = PLAN_ORDER.map(
    (planId) => selected[planId].fitScore / (selected[planId].totalCost / 10000),
  );
  const maxValue = Math.max(...valueRaw, 0.0001);
  const baseFit = Math.round(
    STAT_KEYS.reduce((sum, key) => sum + weapon.base[key] * weights[key], 0) * 10,
  ) / 10;
  const focus = rankWeightedStats(tags)
    .slice(0, 3)
    .map((entry) => entry.label)
    .join('、');

  const plans = PLAN_ORDER.map((planId, index) => {
    const plan = buildPlan(
      planId,
      selected[planId],
      perf,
      budget,
      weapon,
      weights,
      baseFit,
      Math.round((valueRaw[index] / maxValue) * 100),
    );
    plan.reason = makeReason(planId, focus);
    return plan;
  });

  buildCache.set(cacheKey, plans);
  return plans;
}

export interface WeaponRecommendation {
  weapon: Weapon;
  plans: BuildPlan[];
  fitScore: number;
  baseFitScore: number;
}

export function rankWeaponsForProfile(weapons: Weapon[], tags: TagId[]): WeaponRecommendation[] {
  return weapons
    .map((weapon) => {
      const plans = generateBuilds(weapon, tags);
      return {
        weapon,
        plans,
        fitScore: plans[0].fitScore,
        baseFitScore: plans[0].baseFitScore,
      };
    })
    .sort(
      (left, right) =>
        right.fitScore - left.fitScore ||
        left.weapon.baseCost - right.weapon.baseCost ||
        left.weapon.name.localeCompare(right.weapon.name),
    );
}
