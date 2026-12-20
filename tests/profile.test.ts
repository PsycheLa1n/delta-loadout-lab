import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../src/data/questions';
import { TAG_DEFINITIONS } from '../src/data/tags';
import {
  analyzeAnswers,
  combineTagWeights,
  createProfile,
  getCostSensitivity,
  isTagId,
  preferredPlanId,
  rankWeightedStats,
  updateProfileTags,
  validateAnswerIndexes,
} from '../src/lib/profile';
import { DIMENSION_KEYS, STAT_KEYS, type TagId } from '../src/types';

const allOf = (optionIndex: number): number[] =>
  Array.from({ length: QUESTIONS.length }, () => optionIndex);

describe('questionnaire analysis', () => {
  it('rejects incomplete or invalid answer sets', () => {
    const incomplete = allOf(0);
    incomplete[3] = null as unknown as number;
    expect(validateAnswerIndexes(incomplete)).toBe(false);
    expect(() => analyzeAnswers(incomplete)).toThrow();

    const outOfRange = allOf(0);
    outOfRange[0] = 99;
    expect(validateAnswerIndexes(outOfRange)).toBe(false);
  });

  it('gives every option at least one tag and every tag valid weights', () => {
    for (const question of QUESTIONS) {
      expect(question.options.length).toBeGreaterThanOrEqual(3);
      for (const option of question.options) {
        expect(Object.keys(option.tags).length).toBeGreaterThan(0);
        for (const tagId of Object.keys(option.tags)) {
          expect(isTagId(tagId)).toBe(true);
        }
      }
    }

    for (const tag of TAG_DEFINITIONS) {
      const sum = STAT_KEYS.reduce((total, key) => total + (tag.weights[key] ?? 0), 0);
      expect(sum).toBeCloseTo(1, 5);
      expect(tag.costSensitivity).toBeGreaterThanOrEqual(0);
      expect(tag.costSensitivity).toBeLessThanOrEqual(1);
    }
  });

  it('analyzes all-A answers as an aggressive close-range profile', () => {
    const result = analyzeAnswers(allOf(0));
    expect(result.tags).toContain('entry');
    expect(result.tags).toContain('cqb');
    expect(result.tags).toContain('budget');
    expect(result.tags.length).toBeLessThanOrEqual(4);
    expect(result.tags.length).toBeGreaterThanOrEqual(2);
    expect(result.suggestedTags).toEqual(result.tags);
    expect(result.summary).toContain('跳拉突破');
    expect(result.dims.attack).toBeGreaterThan(65);
    for (const key of DIMENSION_KEYS) {
      expect(result.dims[key]).toBeGreaterThanOrEqual(0);
      expect(result.dims[key]).toBeLessThanOrEqual(100);
    }
    for (const key of Object.keys(result.tagScores) as TagId[]) {
      expect(result.tagScores[key]).toBeGreaterThanOrEqual(0);
    }
  });

  it('produces valid profiles for every answer pattern', () => {
    const patterns = [allOf(0), allOf(1), allOf(2), allOf(3), QUESTIONS.map((_, index) => index % 4)];
    for (const answers of patterns) {
      const result = analyzeAnswers(answers);
      expect(result.tags.length).toBeGreaterThanOrEqual(2);
      expect(result.tags.length).toBeLessThanOrEqual(4);
      expect(new Set(result.tags).size).toBe(result.tags.length);
      expect(result.summary.length).toBeGreaterThan(10);
    }
  });

  it('keeps the budget tag when the user says they save whenever possible', () => {
    const answers = allOf(2);
    const budgetIndex = QUESTIONS.findIndex((question) => question.id === 'budget');
    answers[budgetIndex] = 0;
    const result = analyzeAnswers(answers);
    expect(result.tags).toContain('budget');
  });
});

describe('profile and tag helpers', () => {
  it('creates and updates a profile without mutating the original', () => {
    const profile = createProfile(allOf(0), '2026-01-01T00:00:00.000Z');
    expect(profile.version).toBe(1);
    expect(profile.tags[0]).toBe('entry');
    expect(profile.createdAt).toBe('2026-01-01T00:00:00.000Z');

    const updated = updateProfileTags(profile, ['anchor', 'budget']);
    expect(updated.tags).toEqual(['anchor', 'budget']);
    expect(updated.updatedAt).not.toBe(profile.updatedAt);
    expect(profile.tags[0]).toBe('entry');
  });

  it('deduplicates tags and enforces 1-4 tags', () => {
    const profile = createProfile(allOf(0));
    expect(updateProfileTags(profile, ['anchor', 'anchor', 'budget']).tags).toEqual(['anchor', 'budget']);
    expect(() => updateProfileTags(profile, [])).toThrow();
    expect(() => updateProfileTags(profile, ['anchor', 'entry', 'cqb', 'sniper', 'budget'])).toThrow();
  });

  it('normalizes combined weights and sorts them by weight', () => {
    const weights = combineTagWeights(['sniper', 'flank']);
    expect(STAT_KEYS.reduce((total, key) => total + weights[key], 0)).toBeCloseTo(1, 6);
    const ranked = rankWeightedStats(['sniper', 'flank']);
    expect(ranked[0].weight).toBeGreaterThanOrEqual(ranked[ranked.length - 1].weight);
    expect(ranked.map((item) => item.label)).toContain('射程');
    expect(getCostSensitivity(['budget'])).toBe(1);
    expect(getCostSensitivity(['anchor'])).toBeLessThan(0.2);
  });

  it('uses budget sensitivity to suggest which tier to look at first', () => {
    expect(preferredPlanId(['budget'])).toBe('budget');
    expect(preferredPlanId(['anchor'])).toBe('performance');
    expect(preferredPlanId(['flex'])).toBe('balanced');
  });
});
