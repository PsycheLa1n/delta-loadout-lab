import type {
  DimensionKey,
  SlotId,
  StatKey,
  TagDefinition,
  TagId,
} from '../types';

export const STAT_META: Record<StatKey, { label: string; description: string }> = {
  range: { label: '射程', description: '有效伤害距离与远距离衰减表现' },
  recoil: { label: '后坐力控制', description: '连续射击时的枪口上跳与横向摆动' },
  stability: { label: '稳定性', description: '开镜准星稳定、点射与跟枪手感' },
  handling: { label: '操控速度', description: '开镜速度、举枪与切换手感' },
  hipfire: { label: '腰射精度', description: '不开镜时的散布与命中率' },
  mobility: { label: '移动速度', description: '持枪移动与转点速度' },
  magazine: { label: '弹匣容量', description: '单匣弹量与持续火力' },
  stealth: { label: '隐蔽性', description: '枪声与枪口火光的暴露程度' },
};

export const SLOT_META: Record<SlotId, { label: string; hint: string }> = {
  muzzle: { label: '枪口', hint: '后坐力、隐蔽与射程的取舍' },
  barrel: { label: '枪管', hint: '射程与机动性的核心杠杆' },
  grip: { label: '前握把', hint: '稳定性、操控与腰射的平衡' },
  stock: { label: '枪托', hint: '稳定与机动的二选一' },
  magazine: { label: '弹匣', hint: '续航、换弹速度与机动' },
  optic: { label: '瞄具', hint: '视野、射程与开镜速度' },
  tactical: { label: '战术设备', hint: '腰射辅助与暴露风险' },
};

export const DIMENSION_META: Record<DimensionKey, { label: string; description: string }> = {
  attack: { label: '进攻性', description: '主动找人、抢第一枪的倾向' },
  anchor: { label: '架点意识', description: '预瞄、卡点和等待对手的倾向' },
  close: { label: '近战倾向', description: '贴脸、房区与腰射的偏好' },
  range: { label: '远距倾向', description: '远距离点射和精确射击的偏好' },
  mobility: { label: '机动偏好', description: '转点、绕后和身法节奏' },
  sustain: { label: '续航火力', description: '持续输出、压枪和补枪的倾向' },
};

export const TAG_DEFINITIONS: TagDefinition[] = [
  {
    id: 'anchor',
    label: '架点守卫',
    description: '喜欢预瞄、卡点、等对手撞枪口，稳定和持续控枪比极限机动更重要。',
    weights: { recoil: 0.28, stability: 0.32, range: 0.16, magazine: 0.1, handling: 0.05, mobility: 0.03, hipfire: 0.03, stealth: 0.03 },
    costSensitivity: 0.1,
  },
  {
    id: 'entry',
    label: '跳拉突破',
    description: '用身法和速度抢第一枪，习惯主动拉出、突破拐角。',
    weights: { handling: 0.3, mobility: 0.22, hipfire: 0.18, stability: 0.1, recoil: 0.08, magazine: 0.06, range: 0.04, stealth: 0.02 },
    costSensitivity: 0.1,
  },
  {
    id: 'cqb',
    label: '贴脸清房',
    description: '房区、走廊和贴脸遭遇战是主场，腰射、射速与弹匣比远距离精度更值钱。',
    weights: { hipfire: 0.34, handling: 0.22, mobility: 0.16, magazine: 0.14, recoil: 0.07, stability: 0.04, range: 0.02, stealth: 0.01 },
    costSensitivity: 0.08,
  },
  {
    id: 'midrange',
    label: '中远点射',
    description: '更喜欢 30 米开外用开镜点射解决战斗，射程、稳定和精度是核心。',
    weights: { range: 0.27, stability: 0.25, recoil: 0.2, handling: 0.1, magazine: 0.07, stealth: 0.04, hipfire: 0.04, mobility: 0.03 },
    costSensitivity: 0.12,
  },
  {
    id: 'sniper',
    label: '远距狙杀',
    description: '擅长架远点、盯长枪线和一枪定胜负，愿意用机动换射程与稳定性。',
    weights: { range: 0.34, stability: 0.24, recoil: 0.14, stealth: 0.12, handling: 0.06, mobility: 0.04, magazine: 0.04, hipfire: 0.02 },
    costSensitivity: 0.1,
  },
  {
    id: 'flank',
    label: '绕后游走',
    description: '不喜欢正面硬换，喜欢换点、绕侧身和截退路，机动与隐蔽更重要。',
    weights: { mobility: 0.26, stealth: 0.24, handling: 0.2, hipfire: 0.12, magazine: 0.08, recoil: 0.04, stability: 0.03, range: 0.03 },
    costSensitivity: 0.12,
  },
  {
    id: 'support',
    label: '火力压制',
    description: '习惯给队友架侧翼、压枪线和持续输出，弹匣与稳定性优先。',
    weights: { magazine: 0.28, stability: 0.24, recoil: 0.22, range: 0.12, handling: 0.06, hipfire: 0.04, mobility: 0.02, stealth: 0.02 },
    costSensitivity: 0.15,
  },
  {
    id: 'tactical',
    label: '稳健运营',
    description: '更看重信息、道具、位置和撤离节奏，偏好低风险、容错高的配置。',
    weights: { stability: 0.22, stealth: 0.18, handling: 0.16, range: 0.12, recoil: 0.12, mobility: 0.1, magazine: 0.07, hipfire: 0.03 },
    costSensitivity: 0.35,
  },
  {
    id: 'budget',
    label: '性价比猎人',
    description: '愿意为关键属性付费，但拒绝为边际收益不高的配件买单。',
    weights: { handling: 0.16, stability: 0.15, range: 0.14, recoil: 0.13, hipfire: 0.12, mobility: 0.12, magazine: 0.1, stealth: 0.08 },
    costSensitivity: 1,
  },
  {
    id: 'duelist',
    label: '刚枪对掏',
    description: '遇到正面冲突不躲，习惯用控枪和火力压制直接赢下对枪。',
    weights: { recoil: 0.26, stability: 0.22, range: 0.18, handling: 0.12, magazine: 0.1, hipfire: 0.05, mobility: 0.04, stealth: 0.03 },
    costSensitivity: 0.08,
  },
  {
    id: 'flex',
    label: '全能补位',
    description: '打法全面，愿意根据队伍和局势切换角色，需要一把不偏科的枪。',
    weights: { range: 0.13, recoil: 0.13, stability: 0.13, handling: 0.13, hipfire: 0.12, mobility: 0.12, magazine: 0.12, stealth: 0.12 },
    costSensitivity: 0.2,
  },
];

export const TAG_BY_ID = Object.fromEntries(
  TAG_DEFINITIONS.map((tag) => [tag.id, tag]),
) as Record<TagId, TagDefinition>;

export const DEFAULT_TAGS: TagId[] = ['entry', 'cqb'];
