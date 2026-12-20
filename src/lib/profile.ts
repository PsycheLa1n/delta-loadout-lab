import { QUESTIONS } from '../data/questions';
import { DIMENSION_META, STAT_META, TAG_BY_ID, TAG_DEFINITIONS } from '../data/tags';
import {
  DIMENSION_KEYS,
  STAT_KEYS,
  type AnalysisResult,
  type DimensionKey,
  type PlanId,
  type Profile,
  type StatBlock,
  type StatKey,
  type TagId,
} from '../types';

const TAG_ORDER = TAG_DEFINITIONS.map((tag) => tag.id);

export function isTagId(value: unknown): value is TagId {
  return typeof value === 'string' && value in TAG_BY_ID;
}

export function validateAnswerIndexes(
  answers: Array<number | null>,
  questions = QUESTIONS,
): answers is number[] {
  return (
    answers.length === questions.length &&
    answers.every(
      (answer, index) =>
        typeof answer === 'number' &&
        Number.isInteger(answer) &&
        answer >= 0 &&
        answer < questions[index].options.length,
    )
  );
}

/**
 * 问卷分析完全在本地完成：
 * 1. 每题选项同时给若干打法标签加分；
 * 2. 同时累加六维风格（用于雷达图展示）；
 * 3. 取分数最高的 3 个标签，若用户选了“能省则省”但预算标签没进前三，则补到第 4 个。
 */
export function analyzeAnswers(
  answers: Array<number | null>,
  questions = QUESTIONS,
): AnalysisResult {
  if (!validateAnswerIndexes(answers, questions)) {
    throw new Error('问卷尚未完成，或存在无效答案。');
  }

  const tagScores = Object.fromEntries(TAG_ORDER.map((id) => [id, 0])) as Record<TagId, number>;
  const dimScores = Object.fromEntries(DIMENSION_KEYS.map((key) => [key, 0])) as Record<DimensionKey, number>;
  const dimMax = Object.fromEntries(DIMENSION_KEYS.map((key) => [key, 0])) as Record<DimensionKey, number>;

  questions.forEach((question, questionIndex) => {
    const option = question.options[answers[questionIndex]];
    for (const tagId of TAG_ORDER) {
      tagScores[tagId] += option.tags[tagId] ?? 0;
    }
    for (const key of DIMENSION_KEYS) {
      dimScores[key] += option.dims[key] ?? 0;
      dimMax[key] += Math.max(...question.options.map((candidate) => candidate.dims[key] ?? 0));
    }
  });

  const dims = Object.fromEntries(
    DIMENSION_KEYS.map((key) => [
      key,
      dimMax[key] > 0 ? Math.round((dimScores[key] / dimMax[key]) * 100) : 0,
    ]),
  ) as Record<DimensionKey, number>;

  const rankedTags = TAG_ORDER.filter((tagId) => tagScores[tagId] > 0).sort(
    (left, right) => tagScores[right] - tagScores[left] || TAG_ORDER.indexOf(left) - TAG_ORDER.indexOf(right),
  );
  const suggestedTags = rankedTags.slice(0, 3);
  const budgetQuestionIndex = questions.findIndex((question) => question.id === 'budget');
  const budgetAnswer = budgetQuestionIndex >= 0 ? answers[budgetQuestionIndex] : undefined;
  if (budgetAnswer === 0 && !suggestedTags.includes('budget') && suggestedTags.length < 4) {
    suggestedTags.push('budget');
  }
  if (suggestedTags.length === 0) {
    suggestedTags.push('flex');
  }

  const strongestDims = [...DIMENSION_KEYS]
    .sort((left, right) => dims[right] - dims[left])
    .slice(0, 2)
    .map((key) => DIMENSION_META[key].label);
  const primaryLabels = suggestedTags.slice(0, 2).map((tagId) => TAG_BY_ID[tagId].label);
  const summary = `你的打法以「${primaryLabels[0]}」为主${
    primaryLabels[1] ? `，兼有「${primaryLabels[1]}」倾向` : ''
  }。在“${strongestDims[0]}”和“${strongestDims[1]}”两个维度上最突出。`;

  return {
    tags: suggestedTags.slice(0, 4),
    suggestedTags: suggestedTags.slice(0, 4),
    dims,
    tagScores,
    summary,
  };
}

export function createProfile(
  answers: Array<number | null>,
  now = new Date().toISOString(),
): Profile {
  const analysis = analyzeAnswers(answers);
  return {
    version: 1,
    answers: answers as number[],
    suggestedTags: analysis.suggestedTags,
    tags: analysis.tags,
    dims: analysis.dims,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateProfileTags(profile: Profile, tags: TagId[]): Profile {
  const unique = [...new Set(tags)].filter(isTagId);
  if (unique.length === 0) {
    throw new Error('至少保留一个作战标签。');
  }
  if (unique.length > 4) {
    throw new Error('最多选择 4 个作战标签。');
  }
  return {
    ...profile,
    tags: unique,
    updatedAt: new Date().toISOString(),
  };
}

/** 把所选标签的属性权重求平均并归一化，返回每个属性的权重（总和为 1）。 */
export function combineTagWeights(tags: TagId[]): StatBlock {
  const selected = tags.length > 0 ? tags.filter(isTagId) : (['flex'] as TagId[]);
  const raw = Object.fromEntries(STAT_KEYS.map((key) => [key, 0])) as StatBlock;
  for (const tagId of selected) {
    const weights = TAG_BY_ID[tagId].weights;
    for (const key of STAT_KEYS) {
      raw[key] += weights[key] ?? 0;
    }
  }
  const total = STAT_KEYS.reduce((sum, key) => sum + raw[key], 0);
  if (total <= 0) {
    return Object.fromEntries(STAT_KEYS.map((key) => [key, 1 / STAT_KEYS.length])) as StatBlock;
  }
  return Object.fromEntries(
    STAT_KEYS.map((key) => [key, raw[key] / total]),
  ) as StatBlock;
}

export function getCostSensitivity(tags: TagId[]): number {
  const selected = tags.length > 0 ? tags.filter(isTagId) : (['flex'] as TagId[]);
  return selected.reduce((sum, tagId) => sum + TAG_BY_ID[tagId].costSensitivity, 0) / selected.length;
}

/**
 * 预算敏感度只决定“建议先看哪一档”，不会偷偷删掉另外两档。
 * 用户永远能看到满配、均衡、省钱三套方案，并自行比较代价。
 */
export function preferredPlanId(tags: TagId[]): PlanId {
  const sensitivity = getCostSensitivity(tags);
  if (sensitivity >= 0.45) return 'budget';
  if (sensitivity <= 0.18) return 'performance';
  return 'balanced';
}

export function rankWeightedStats(tags: TagId[]): Array<{ key: StatKey; label: string; weight: number }> {
  const weights = combineTagWeights(tags);
  return STAT_KEYS.map((key) => ({
    key,
    label: STAT_META[key].label,
    weight: weights[key],
  })).sort((left, right) => right.weight - left.weight || STAT_KEYS.indexOf(left.key) - STAT_KEYS.indexOf(right.key));
}

export function describeTags(tags: TagId[]): string {
  return tags.map((tagId) => `「${TAG_BY_ID[tagId].label}」`).join('');
}
