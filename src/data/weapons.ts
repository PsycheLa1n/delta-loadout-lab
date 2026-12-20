import type { Weapon, WeaponCategory } from '../types';

export const CATEGORY_META: Record<
  WeaponCategory,
  { label: string; code: string; description: string }
> = {
  rifle: { label: '突击步枪', code: 'AR', description: '中距离主力，容错与泛用性最高' },
  smg: { label: '冲锋枪', code: 'SMG', description: '近战与室内，机动和腰射优先' },
  dmr: { label: '精确射手步枪', code: 'DMR', description: '中远距离点射，单发收益高' },
  sniper: { label: '狙击步枪', code: 'SR', description: '远距离一击制胜，节奏偏慢' },
  lmg: { label: '轻机枪', code: 'LMG', description: '火力压制与守点，弹量和持续输出' },
};

export const CATEGORY_ORDER: WeaponCategory[] = ['rifle', 'smg', 'dmr', 'sniper', 'lmg'];

/**
 * 武器面板和价格为示意数据，用来展示“命中标签 → 取舍方案”的逻辑。
 * 正式上线前应按游戏当前版本在靶场校准。
 */
export const WEAPONS: Weapon[] = [
  {
    id: 'm4a1',
    name: 'M4A1',
    category: 'rifle',
    tagline: '中距离万金油，控枪手感顺',
    role: '均衡突进 / 架点',
    baseCost: 28000,
    base: { range: 60, recoil: 58, stability: 60, handling: 62, hipfire: 46, mobility: 55, magazine: 56, stealth: 30 },
  },
  {
    id: 'ak12',
    name: 'AK-12',
    category: 'rifle',
    tagline: '中距离爆发，后坐力更有脾气',
    role: '正面对枪 / 中近压制',
    baseCost: 26000,
    base: { range: 63, recoil: 52, stability: 50, handling: 52, hipfire: 42, mobility: 48, magazine: 56, stealth: 25 },
  },
  {
    id: 'akm',
    name: 'AKM',
    category: 'rifle',
    tagline: '低价高伤，控枪门槛偏高',
    role: '预算刚枪 / 中近',
    baseCost: 18000,
    base: { range: 64, recoil: 44, stability: 46, handling: 47, hipfire: 40, mobility: 44, magazine: 56, stealth: 22 },
  },
  {
    id: 'scarb',
    name: 'SCAR-H',
    category: 'rifle',
    tagline: '慢而稳的远距点射机器',
    role: '中远点射 / 架点',
    baseCost: 34000,
    base: { range: 67, recoil: 56, stability: 58, handling: 44, hipfire: 37, mobility: 40, magazine: 48, stealth: 24 },
  },
  {
    id: 'qbz95',
    name: 'QBZ95-1',
    category: 'rifle',
    tagline: '无托结构，均衡好上手',
    role: '中距离万金油',
    baseCost: 24000,
    base: { range: 61, recoil: 54, stability: 56, handling: 56, hipfire: 44, mobility: 52, magazine: 56, stealth: 26 },
  },
  {
    id: 'sg552',
    name: 'SG552',
    category: 'rifle',
    tagline: '机动突击，近中距离灵活',
    role: '跳拉突破 / 近中',
    baseCost: 22000,
    base: { range: 56, recoil: 50, stability: 49, handling: 66, hipfire: 54, mobility: 60, magazine: 52, stealth: 24 },
  },
  {
    id: 'k416',
    name: 'K416',
    category: 'rifle',
    tagline: '压枪轻松，稳定取向的突击步枪',
    role: '稳健对枪 / 架点',
    baseCost: 32000,
    base: { range: 59, recoil: 64, stability: 64, handling: 60, hipfire: 46, mobility: 54, magazine: 56, stealth: 30 },
  },
  {
    id: 'mp5',
    name: 'MP5',
    category: 'smg',
    tagline: '经典控场，便宜好用',
    role: '贴脸 / 守房',
    baseCost: 16000,
    base: { range: 42, recoil: 48, stability: 54, handling: 72, hipfire: 64, mobility: 68, magazine: 50, stealth: 32 },
  },
  {
    id: 'vector',
    name: 'Vector',
    category: 'smg',
    tagline: '极速泼水，弹匣焦虑',
    role: '贴脸冲锋 / 房区',
    baseCost: 28000,
    base: { range: 38, recoil: 44, stability: 46, handling: 76, hipfire: 68, mobility: 70, magazine: 44, stealth: 28 },
  },
  {
    id: 'p90',
    name: 'P90',
    category: 'smg',
    tagline: '大弹匣，持续压制',
    role: '火力压制 / 绕后',
    baseCost: 30000,
    base: { range: 44, recoil: 48, stability: 56, handling: 68, hipfire: 66, mobility: 64, magazine: 68, stealth: 30 },
  },
  {
    id: 'mp7',
    name: 'MP7',
    category: 'smg',
    tagline: '近战机动，贴脸泼水',
    role: '跳拉突破 / 贴脸',
    baseCost: 23000,
    base: { range: 41, recoil: 46, stability: 50, handling: 74, hipfire: 66, mobility: 72, magazine: 58, stealth: 30 },
  },
  {
    id: 'sr25',
    name: 'SR-25',
    category: 'dmr',
    tagline: '中远点射，精度优先',
    role: '中远点射 / 远距',
    baseCost: 42000,
    base: { range: 82, recoil: 48, stability: 58, handling: 38, hipfire: 20, mobility: 36, magazine: 42, stealth: 28 },
  },
  {
    id: 'svd',
    name: 'SVD',
    category: 'dmr',
    tagline: '连狙火力，节奏偏慢',
    role: '中远架点 / 压制',
    baseCost: 34000,
    base: { range: 80, recoil: 42, stability: 46, handling: 36, hipfire: 18, mobility: 33, magazine: 46, stealth: 22 },
  },
  {
    id: 'awm',
    name: 'AWM',
    category: 'sniper',
    tagline: '一击必杀，机动代价大',
    role: '远距狙杀 / 守长线',
    baseCost: 60000,
    base: { range: 94, recoil: 34, stability: 46, handling: 28, hipfire: 10, mobility: 26, magazine: 24, stealth: 26 },
  },
  {
    id: 'm700',
    name: 'M700',
    category: 'sniper',
    tagline: '轻狙机动，容错较低',
    role: '远距狙杀 / 灵活换点',
    baseCost: 43000,
    base: { range: 88, recoil: 38, stability: 44, handling: 34, hipfire: 12, mobility: 32, magazine: 28, stealth: 28 },
  },
  {
    id: 'pkm',
    name: 'PKM',
    category: 'lmg',
    tagline: '弹链压制，笨重但持久',
    role: '火力压制 / 守点',
    baseCost: 36000,
    base: { range: 70, recoil: 42, stability: 48, handling: 30, hipfire: 30, mobility: 24, magazine: 82, stealth: 20 },
  },
];

export const WEAPON_BY_ID = Object.fromEntries(
  WEAPONS.map((weapon) => [weapon.id, weapon]),
) as Record<string, Weapon>;
