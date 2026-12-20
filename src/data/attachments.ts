import type { Attachment, SlotId, WeaponCategory } from '../types';

const ALL: WeaponCategory[] = ['rifle', 'smg', 'dmr', 'sniper', 'lmg'];
const NON_SNIPER: WeaponCategory[] = ['rifle', 'smg', 'dmr', 'lmg'];
const LONG_BARREL: WeaponCategory[] = ['rifle', 'dmr', 'sniper', 'lmg'];

/**
 * 配件数据是用于演示推荐与取舍逻辑的社区示意数值，
 * 不是官方精确数据。替换为实测数值后无需改推荐引擎。
 */
export const ATTACHMENTS: Attachment[] = [
  {
    id: 'muzzle-comp',
    name: '战术补偿器',
    slot: 'muzzle',
    price: 3400,
    effects: { recoil: 10, handling: -2, stealth: -4 },
    categories: ALL,
    note: '明显压低后坐力，但枪口更吵、更亮。',
  },
  {
    id: 'muzzle-suppressor',
    name: '消音器',
    slot: 'muzzle',
    price: 6800,
    effects: { range: -3, recoil: 4, stability: 2, handling: -3, stealth: 18 },
    categories: ALL,
    note: '隐藏枪口火光与声音，牺牲少量射程和操控。',
  },
  {
    id: 'muzzle-flash',
    name: '消焰器',
    slot: 'muzzle',
    price: 1400,
    effects: { recoil: 5, stability: 2, stealth: 3 },
    categories: ALL,
    note: '低成本收束枪口火焰和散布。',
  },
  {
    id: 'barrel-short',
    name: '短枪管',
    slot: 'barrel',
    price: 4200,
    effects: { range: -9, handling: 8, hipfire: 5, mobility: 4, recoil: -3, stability: -2 },
    categories: ['rifle', 'smg'],
    note: '近战特化，远距离伤害衰减来得更快。',
  },
  {
    id: 'barrel-long',
    name: '长枪管',
    slot: 'barrel',
    price: 8200,
    effects: { range: 12, recoil: 4, stability: 2, handling: -5, mobility: -6 },
    categories: LONG_BARREL,
    note: '把有效射程往外推，枪身也随之变沉。',
  },
  {
    id: 'barrel-heavy',
    name: '重型枪管',
    slot: 'barrel',
    price: 7000,
    effects: { range: 8, recoil: 7, stability: 5, handling: -8, mobility: -7 },
    categories: ['dmr', 'sniper', 'lmg'],
    note: '稳定和射程的进一步强化，换来的代价是笨重。',
  },
  {
    id: 'grip-vertical',
    name: '垂直握把',
    slot: 'grip',
    price: 3000,
    effects: { stability: 9, recoil: 8, handling: -4, mobility: -2 },
    categories: NON_SNIPER,
    note: '控枪最扎实的选择，开镜会慢一点。',
  },
  {
    id: 'grip-angled',
    name: '斜角握把',
    slot: 'grip',
    price: 2600,
    effects: { handling: 8, hipfire: 4, recoil: 2, stability: -2 },
    categories: NON_SNIPER,
    note: '拉枪和开镜更快，稳定略有损失。',
  },
  {
    id: 'grip-light',
    name: '轻型握把',
    slot: 'grip',
    price: 1600,
    effects: { mobility: 5, handling: 5, stability: -3 },
    categories: NON_SNIPER,
    note: '便宜、轻快，但压枪不会更轻松。',
  },
  {
    id: 'stock-stable',
    name: '稳定枪托',
    slot: 'stock',
    price: 3800,
    effects: { stability: 9, recoil: 6, handling: -5, mobility: -4 },
    categories: ALL,
    note: '对枪稳定性的直接来源，机动明显下降。',
  },
  {
    id: 'stock-light',
    name: '轻量枪托',
    slot: 'stock',
    price: 2200,
    effects: { mobility: 8, handling: 6, stability: -4 },
    categories: ALL,
    note: '跑图和拉枪更利落，稳定性变差。',
  },
  {
    id: 'stock-tactical',
    name: '战术枪托',
    slot: 'stock',
    price: 3000,
    effects: { handling: 4, stability: 4, recoil: 2 },
    categories: ALL,
    note: '没有明显短板的均衡选择。',
  },
  {
    id: 'mag-fast',
    name: '快拔弹匣',
    slot: 'magazine',
    price: 2400,
    effects: { handling: 5, magazine: -3 },
    categories: ALL,
    note: '换弹和收枪更利索，弹量略少。',
  },
  {
    id: 'mag-ext',
    name: '扩容弹匣',
    slot: 'magazine',
    price: 3800,
    effects: { magazine: 14, handling: -4, mobility: -3 },
    categories: ALL,
    note: '多打几发，枪也变得更沉。',
  },
  {
    id: 'optic-red',
    name: '红点镜',
    slot: 'optic',
    price: 1400,
    effects: { handling: 3, stability: 1 },
    categories: ALL,
    note: '视野干净、开镜快，性价比很高。',
  },
  {
    id: 'optic-holo',
    name: '全息镜',
    slot: 'optic',
    price: 1900,
    effects: { stability: 2, handling: 1, hipfire: 1 },
    categories: ALL,
    note: '视野稍重，但准星更稳。',
  },
  {
    id: 'optic-3x',
    name: '3 倍镜',
    slot: 'optic',
    price: 3300,
    effects: { range: 5, stability: 3, handling: -4, hipfire: -4 },
    categories: LONG_BARREL,
    note: '中远距离点射更从容，近战会变钝。',
  },
  {
    id: 'optic-6x',
    name: '6 倍镜',
    slot: 'optic',
    price: 5800,
    effects: { range: 10, stability: 6, handling: -8, hipfire: -10, mobility: -2 },
    categories: ['dmr', 'sniper'],
    note: '远距离信息优势明显，但近身几乎只能靠副武器。',
  },
  {
    id: 'tactical-laser',
    name: '激光镭射',
    slot: 'tactical',
    price: 2100,
    effects: { hipfire: 9, handling: 2, stealth: -6 },
    categories: ALL,
    note: '显著收紧腰射散布，但会暴露位置。',
  },
  {
    id: 'tactical-light',
    name: '战术枪灯',
    slot: 'tactical',
    price: 900,
    effects: { stability: 1, hipfire: 1, stealth: -9 },
    categories: ALL,
    note: '便宜，但主要作用是把位置告诉对面。',
  },
];

export function getAttachmentsForSlot(
  slot: SlotId,
  category: WeaponCategory,
): Attachment[] {
  return ATTACHMENTS.filter(
    (attachment) =>
      attachment.slot === slot &&
      (!attachment.categories || attachment.categories.includes(category)),
  );
}

export const ATTACHMENT_BY_ID = Object.fromEntries(
  ATTACHMENTS.map((attachment) => [attachment.id, attachment]),
) as Record<string, Attachment>;
