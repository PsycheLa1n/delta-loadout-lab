import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../src/data/questions';
import { WEAPONS } from '../src/data/weapons';
import { analyzeAnswers } from '../src/lib/profile';
import {
  clearBuildCache,
  generateBuilds,
  rankWeaponsForProfile,
} from '../src/lib/recommend';
import { STAT_KEYS } from '../src/types';

const allOf = (optionIndex: number): number[] =>
  Array.from({ length: QUESTIONS.length }, () => optionIndex);
const patterns = [allOf(0), allOf(1), allOf(2), allOf(3)];
const tagSets = patterns.map((answers) => analyzeAnswers(answers).tags);

const attachmentKey = (plan: ReturnType<typeof generateBuilds>[number]): string =>
  plan.slots.map((slot) => slot.attachment?.id ?? '-').join('|');

describe('three-tier build generator', () => {
  it('generates three distinct plans for every weapon and sample profile', () => {
    for (const tags of tagSets) {
      for (const weapon of WEAPONS) {
        const plans = generateBuilds(weapon, tags);
        expect(plans).toHaveLength(3);
        expect(plans.map((plan) => plan.id)).toEqual(['performance', 'balanced', 'budget']);
        expect(plans.map((plan) => plan.title)).toEqual([
          '满配 · 本命向',
          '均衡 · 万金油',
          '省钱 · 性价比',
        ]);

        const keys = plans.map(attachmentKey);
        expect(new Set(keys).size).toBe(3);

        for (const plan of plans) {
          expect(plan.pros.length).toBeGreaterThan(0);
          expect(plan.cons.length).toBeGreaterThan(0);
          expect(plan.reason.length).toBeGreaterThan(10);
          expect(plan.tradeoff.length).toBeGreaterThan(6);
          expect(plan.fitScore).toBeGreaterThanOrEqual(0);
          expect(plan.fitScore).toBeLessThanOrEqual(100);
          expect(plan.valueScore).toBeGreaterThanOrEqual(0);
          expect(plan.valueScore).toBeLessThanOrEqual(100);
          for (const key of STAT_KEYS) {
            expect(plan.finalStats[key]).toBeGreaterThanOrEqual(0);
            expect(plan.finalStats[key]).toBeLessThanOrEqual(100);
            expect(plan.finalStats[key] - weapon.base[key]).toBe(plan.deltas[key]);
          }
          for (const { slot, attachment } of plan.slots) {
            if (!attachment) continue;
            expect(attachment.slot).toBe(slot);
            if (attachment.categories) {
              expect(attachment.categories).toContain(weapon.category);
            }
          }
        }

        const [performance, balanced, budget] = plans;
        expect(performance.fitScore).toBeGreaterThanOrEqual(balanced.fitScore);
        expect(performance.fitScore).toBeGreaterThanOrEqual(budget.fitScore);
        expect(balanced.fitScore).toBeGreaterThanOrEqual(budget.fitScore);
        expect(performance.attachmentCost).toBeGreaterThan(balanced.attachmentCost);
        expect(balanced.attachmentCost).toBeGreaterThan(budget.attachmentCost);
        expect(budget.attachmentCost).toBeLessThanOrEqual(performance.attachmentCost * 0.38 + 1e-9);
        expect(balanced.attachmentCost).toBeLessThanOrEqual(performance.attachmentCost * 0.68 + 1e-9);
        expect(budget.cons.some((point) => point.startsWith('比满配少：'))).toBe(true);
        expect(budget.tradeoff).toContain('省下');
        expect(performance.cons.some((point) => point.startsWith('比省钱方案贵'))).toBe(true);
      }
    }
  });

  it('makes the budget plan visibly trade range for cost on a range-focused M4A1 profile', () => {
    const tags = analyzeAnswers(allOf(2)).tags;
    const m4a1 = WEAPONS.find((weapon) => weapon.id === 'm4a1');
    expect(m4a1).toBeDefined();
    const plans = generateBuilds(m4a1!, ['sniper', 'midrange']);
    const [performance, balanced, budget] = plans;

    expect(performance.attachmentCost).toBeGreaterThan(budget.attachmentCost);
    expect(performance.slots.find((slot) => slot.slot === 'barrel')?.attachment?.name).toBe('长枪管');
    expect(budget.tradeoff).toContain('比满配少');
    expect(budget.cons.join(' ')).toContain('射程');
    expect(budget.totalCost).toBeLessThan(performance.totalCost);
    expect(balanced.costSaving).toBeGreaterThan(0);
    expect(tags.length).toBeGreaterThan(0);
  });

  it('respects weapon-specific attachment categories', () => {
    const smg = WEAPONS.find((weapon) => weapon.category === 'smg');
    expect(smg).toBeDefined();
    for (const plan of generateBuilds(smg!, ['sniper'])) {
      const barrel = plan.slots.find((slot) => slot.slot === 'barrel')?.attachment;
      const optic = plan.slots.find((slot) => slot.slot === 'optic')?.attachment;
      if (barrel) expect(barrel.name).toBe('短枪管');
      expect(optic?.name).not.toBe('6 倍镜');
    }
  });

  it('returns fresh results after clearing the cache and ranks weapons for a profile', () => {
    clearBuildCache();
    const tags = ['sniper', 'midrange'] as const;
    const ranking = rankWeaponsForProfile(WEAPONS, [...tags]);
    expect(ranking).toHaveLength(WEAPONS.length);
    expect(ranking.map((item) => item.weapon.id)).toEqual(
      [...ranking]
        .sort(
          (left, right) =>
            right.fitScore - left.fitScore ||
            left.weapon.baseCost - right.weapon.baseCost ||
            left.weapon.name.localeCompare(right.weapon.name),
        )
        .map((item) => item.weapon.id),
    );
    expect(ranking[0].weapon.category === 'dmr' || ranking[0].weapon.category === 'sniper' || ranking[0].weapon.category === 'rifle' || ranking[0].weapon.category === 'lmg').toBe(true);
  });
});
