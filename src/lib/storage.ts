import { QUESTIONS } from '../data/questions';
import { DIMENSION_KEYS, type DimensionKey, type Profile, type TagId } from '../types';
import { isTagId } from './profile';

const PROFILE_STORAGE_KEY = 'delta-loadout-lab:profile:v1';
const QUIZ_DRAFT_KEY = 'delta-loadout-lab:quiz-draft:v1';

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseTags(value: unknown): TagId[] | null {
  if (!Array.isArray(value)) return null;
  const tags = value.filter(isTagId);
  if (tags.length !== value.length || tags.length === 0 || tags.length > 4) return null;
  if (new Set(tags).size !== tags.length) return null;
  return tags;
}

function isValidProfile(value: unknown): value is Profile {
  if (!isRecord(value) || value.version !== 1) return false;
  if (!Array.isArray(value.answers) || value.answers.length !== QUESTIONS.length) return false;
  const answersAreValid = value.answers.every(
    (answer, index) =>
      typeof answer === 'number' &&
      Number.isInteger(answer) &&
      answer >= 0 &&
      answer < QUESTIONS[index].options.length,
  );
  if (!answersAreValid) return false;
  if (!parseTags(value.tags) || !parseTags(value.suggestedTags)) return false;
  const dims = value.dims;
  if (!isRecord(dims)) return false;
  const dimsAreValid = DIMENSION_KEYS.every(
    (key) => typeof dims[key] === 'number' && Number.isFinite(dims[key]),
  );
  return (
    dimsAreValid &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function loadProfile(): Profile | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidProfile(parsed)) return null;
    return {
      ...parsed,
      tags: parsed.tags.filter(isTagId),
      suggestedTags: parsed.suggestedTags.filter(isTagId),
      dims: parsed.dims as Record<DimensionKey, number>,
    };
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // 本地存储不可用（隐私模式/配额）时，应用仍可在当前会话内使用。
  }
}

export function clearProfile(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(PROFILE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadQuizDraft(): Array<number | null> | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(QUIZ_DRAFT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== QUESTIONS.length) return null;
    const draft = parsed.map((answer, index) => {
      if (answer === null) return null;
      if (
        typeof answer === 'number' &&
        Number.isInteger(answer) &&
        answer >= 0 &&
        answer < QUESTIONS[index].options.length
      ) {
        return answer;
      }
      return null;
    });
    return draft;
  } catch {
    return null;
  }
}

export function saveQuizDraft(answers: Array<number | null>): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(QUIZ_DRAFT_KEY, JSON.stringify(answers));
  } catch {
    // ignore
  }
}

export function clearQuizDraft(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(QUIZ_DRAFT_KEY);
  } catch {
    // ignore
  }
}
