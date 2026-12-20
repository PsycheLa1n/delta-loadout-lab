export const STAT_KEYS = [
  'range',
  'recoil',
  'stability',
  'handling',
  'hipfire',
  'mobility',
  'magazine',
  'stealth',
] as const;

export type StatKey = (typeof STAT_KEYS)[number];
export type StatBlock = Record<StatKey, number>;

export const WEAPON_CATEGORIES = ['rifle', 'smg', 'dmr', 'sniper', 'lmg'] as const;
export type WeaponCategory = (typeof WEAPON_CATEGORIES)[number];

export const SLOT_IDS = [
  'muzzle',
  'barrel',
  'grip',
  'stock',
  'magazine',
  'optic',
  'tactical',
] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const DIMENSION_KEYS = [
  'attack',
  'anchor',
  'close',
  'range',
  'mobility',
  'sustain',
] as const;
export type DimensionKey = (typeof DIMENSION_KEYS)[number];

export type TagId =
  | 'anchor'
  | 'entry'
  | 'cqb'
  | 'midrange'
  | 'sniper'
  | 'flank'
  | 'support'
  | 'tactical'
  | 'budget'
  | 'duelist'
  | 'flex';

export interface TagDefinition {
  id: TagId;
  label: string;
  description: string;
  /** 该标签对改枪属性的偏好权重，运行时会在所选标签之间归一化。 */
  weights: Partial<Record<StatKey, number>>;
  /** 对价格的敏感度，0-1。用于描述画像，不直接替代三档方案的价格帽。 */
  costSensitivity: number;
}

export interface QuestionOption {
  label: string;
  note: string;
  tags: Partial<Record<TagId, number>>;
  dims: Partial<Record<DimensionKey, number>>;
}

export interface Question {
  id: string;
  kicker: string;
  title: string;
  hint: string;
  options: QuestionOption[];
}

export interface Weapon {
  id: string;
  name: string;
  category: WeaponCategory;
  tagline: string;
  role: string;
  /** 裸枪参考价，单位：哈夫币。数据为示意值。 */
  baseCost: number;
  /** 0-100 的归一化基础属性，数据为示意值。 */
  base: StatBlock;
}

export interface Attachment {
  id: string;
  name: string;
  slot: SlotId;
  price: number;
  effects: Partial<Record<StatKey, number>>;
  /** 不填表示所有枪械可用。 */
  categories?: WeaponCategory[];
  note: string;
}

export interface BuildSlot {
  slot: SlotId;
  attachment: Attachment | null;
}

export type PlanId = 'performance' | 'balanced' | 'budget';

export interface BuildPlan {
  id: PlanId;
  /** 展示序号，例如 01 */
  index: number;
  title: string;
  badge: string;
  tagline: string;
  slots: BuildSlot[];
  attachmentCost: number;
  totalCost: number;
  finalStats: StatBlock;
  deltas: StatBlock;
  /** 按用户标签加权后的属性均分，0-100。 */
  fitScore: number;
  baseFitScore: number;
  /** 三套方案内部归一化的性价比指数，0-100。 */
  valueScore: number;
  pros: string[];
  cons: string[];
  reason: string;
  tradeoff: string;
  costSaving: number;
  costSavingPercent: number;
}

export interface Profile {
  version: 1;
  answers: number[];
  /** 问卷直接算出的推荐标签，用于“恢复问卷推荐”。 */
  suggestedTags: TagId[];
  /** 用户确认或修改后的标签，最多 4 个。 */
  tags: TagId[];
  dims: Record<DimensionKey, number>;
  createdAt: string;
  updatedAt: string;
}

export interface AnalysisResult {
  tags: TagId[];
  suggestedTags: TagId[];
  dims: Record<DimensionKey, number>;
  tagScores: Record<TagId, number>;
  summary: string;
}
