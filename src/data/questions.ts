import type { Question } from '../types';

export const QUESTIONS: Question[] = [
  {
    id: 'opening-route',
    kicker: '开局路线',
    title: '落地后，你更常怎么开局？',
    hint: '选最接近你单排 / 车队时的真实习惯。',
    options: [
      {
        label: '直扑交火区',
        note: '先拿第一波对枪的主动权',
        tags: { entry: 3, duelist: 2, cqb: 1 },
        dims: { attack: 3, close: 2, mobility: 1 },
      },
      {
        label: '沿边线摸点',
        note: '避开正面，找侧身和背身',
        tags: { flank: 3, entry: 1 },
        dims: { mobility: 3, close: 1 },
      },
      {
        label: '先抢有利枪位',
        note: '卡住路口，等别人撞上来',
        tags: { anchor: 3, midrange: 1 },
        dims: { anchor: 3, range: 1 },
      },
      {
        label: '看信息再决定',
        note: '跟着队友或局势调整',
        tags: { tactical: 3, flex: 2 },
        dims: { sustain: 1, anchor: 1 },
      },
    ],
  },
  {
    id: 'corner',
    kicker: '拐角处理',
    title: '遇到一个可能有人守着的拐角，你会？',
    hint: '想象你已经听到拐角里有一点动静。',
    options: [
      {
        label: '跳拉 / 小身位骗枪',
        note: '用身法和速度换先手',
        tags: { entry: 3, cqb: 2 },
        dims: { attack: 3, mobility: 2 },
      },
      {
        label: '预瞄架住',
        note: '等对方先露出破绽',
        tags: { anchor: 3, duelist: 1 },
        dims: { anchor: 3 },
      },
      {
        label: '道具开道再进',
        note: '先投掷物，再同步推进',
        tags: { tactical: 2, entry: 2, support: 1 },
        dims: { attack: 1, sustain: 2 },
      },
      {
        label: '换条路绕',
        note: '不在不利位置和对面硬换',
        tags: { flank: 2, tactical: 1 },
        dims: { mobility: 2 },
      },
    ],
  },
  {
    id: 'kill-distance',
    kicker: '交战距离',
    title: '你大多数有效击杀发生在什么距离？',
    hint: '选你最有把握、最常拿到击杀的距离。',
    options: [
      {
        label: '0–15 米',
        note: '房间、走廊、贴脸腰射',
        tags: { cqb: 3, entry: 2 },
        dims: { close: 3 },
      },
      {
        label: '15–35 米',
        note: '中近距离开镜对枪',
        tags: { duelist: 2, entry: 1, midrange: 1 },
        dims: { range: 1, close: 1 },
      },
      {
        label: '35–60 米',
        note: '中远距离点射和跟枪',
        tags: { midrange: 3, anchor: 1 },
        dims: { range: 2, anchor: 1 },
      },
      {
        label: '60 米以上',
        note: '长枪线、高倍镜精确射击',
        tags: { sniper: 3, midrange: 1 },
        dims: { range: 3, anchor: 1 },
      },
    ],
  },
  {
    id: 'fire-style',
    kicker: '开火方式',
    title: '中近距离遭遇时，你更信任哪种开火方式？',
    hint: '选最顺手、最不别扭的那种。',
    options: [
      {
        label: '直接腰射',
        note: '不开镜，靠身法和腰射散布',
        tags: { cqb: 3, flank: 1 },
        dims: { close: 2, mobility: 1 },
      },
      {
        label: '快速开镜压枪',
        note: '先开枪，再靠压枪把弹道拉回来',
        tags: { entry: 2, duelist: 2, support: 1 },
        dims: { attack: 2, sustain: 2 },
      },
      {
        label: '慢节奏开镜点射',
        note: '等准星落位，几发一个点',
        tags: { midrange: 3, anchor: 1 },
        dims: { anchor: 1, range: 2 },
      },
      {
        label: '高倍镜精瞄',
        note: '第一枪就要打准',
        tags: { sniper: 3, midrange: 1 },
        dims: { range: 3, anchor: 1 },
      },
    ],
  },
  {
    id: 'duel-rhythm',
    kicker: '对枪节奏',
    title: '一轮对枪没分出结果时，你通常？',
    hint: '对枪陷入僵局时的第一反应。',
    options: [
      {
        label: '追上去打完',
        note: '不给对面回血和换位的时间',
        tags: { duelist: 3, entry: 2 },
        dims: { attack: 3, mobility: 1 },
      },
      {
        label: '卡住位置等下一波',
        note: '先手还在我，不急',
        tags: { anchor: 2, tactical: 2 },
        dims: { anchor: 2, sustain: 1 },
      },
      {
        label: '打一轮立刻换位',
        note: '不让你知道我在哪',
        tags: { flank: 3, entry: 1 },
        dims: { mobility: 2 },
      },
      {
        label: '回队友身边补位',
        note: '跟队友补枪、架侧翼',
        tags: { support: 3, anchor: 1 },
        dims: { sustain: 2, anchor: 1 },
      },
    ],
  },
  {
    id: 'team-role',
    kicker: '队伍分工',
    title: '队伍里你更常扮演什么角色？',
    hint: '按你最近十局的主要分工来选。',
    options: [
      {
        label: '一号位破点',
        note: '先进去、先吃信息、先开第一枪',
        tags: { entry: 3, cqb: 1 },
        dims: { attack: 3, close: 1 },
      },
      {
        label: '架枪看侧翼',
        note: '注意没人看的角度',
        tags: { anchor: 3, midrange: 1 },
        dims: { anchor: 3, range: 1 },
      },
      {
        label: '火力支援 / 压制',
        note: '用持续火力给队友创造空间',
        tags: { support: 3, duelist: 1 },
        dims: { sustain: 3 },
      },
      {
        label: '侦察 / 远距狙杀',
        note: '先看到人，先打掉关键目标',
        tags: { sniper: 3, tactical: 1 },
        dims: { range: 2, anchor: 1 },
      },
    ],
  },
  {
    id: 'budget',
    kicker: '配件预算',
    title: '给枪配配件时，你的真实习惯是？',
    hint: '不是“应该怎么花”，而是你实际怎么花。',
    options: [
      {
        label: '能省则省',
        note: '裸枪也能打，死了不心疼',
        tags: { budget: 3 },
        dims: {},
      },
      {
        label: '只上关键件',
        note: '把预算压在最主要的两三件上',
        tags: { budget: 1, flex: 2, tactical: 1 },
        dims: {},
      },
      {
        label: '关键件不省钱',
        note: '预算内，核心配件优先拉满',
        tags: { duelist: 2, anchor: 1 },
        dims: {},
      },
      {
        label: '满配才有安全感',
        note: '宁可其他地方省，也不想枪不趁手',
        tags: { duelist: 2, support: 1, entry: 1 },
        dims: {},
      },
    ],
  },
  {
    id: 'feel',
    kicker: '手感偏好',
    title: '你更愿意为哪种手感买单？',
    hint: '只能保留一种长处在手里的感觉。',
    options: [
      {
        label: '稳，压得住',
        note: '中远距离连续开枪也不飘',
        tags: { anchor: 2, support: 1 },
        dims: { anchor: 1, sustain: 2 },
      },
      {
        label: '快，开镜利落',
        note: '拉出去就能打，不拖泥带水',
        tags: { entry: 2, flank: 1 },
        dims: { mobility: 2, attack: 1 },
      },
      {
        label: '准，远距离点',
        note: '指哪打哪，第一枪最有价值',
        tags: { midrange: 2, sniper: 1 },
        dims: { range: 2, anchor: 1 },
      },
      {
        label: '猛，贴脸泼水',
        note: '近身火力全开，谁先怕谁输',
        tags: { cqb: 2, entry: 1 },
        dims: { close: 2, attack: 1 },
      },
    ],
  },
  {
    id: 'closing',
    kicker: '优势局选择',
    title: '打完一波、拿到优势后，你更常？',
    hint: '优势局往往比开第一枪更能拉开差距。',
    options: [
      {
        label: '见好就收，先保命',
        note: '把收益落袋为安',
        tags: { tactical: 2, budget: 2 },
        dims: { sustain: 1 },
      },
      {
        label: '继续找人打',
        note: '手感和信息都占优，趁热打铁',
        tags: { entry: 2, duelist: 2 },
        dims: { attack: 2, mobility: 1 },
      },
      {
        label: '回关键点架住',
        note: '封住对面最可能来的角度',
        tags: { anchor: 3, midrange: 1 },
        dims: { anchor: 2, range: 1 },
      },
      {
        label: '绕后截退路',
        note: '不追正面，盯转点和残血',
        tags: { flank: 3, tactical: 1 },
        dims: { mobility: 2, close: 1 },
      },
    ],
  },
];
