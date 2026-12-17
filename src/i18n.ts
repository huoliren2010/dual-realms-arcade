export type Lang = 'zh' | 'en';

export interface DualRealmsCopy {
  htmlLang: string;
  pageTitle: string;
  mastheadSub: string;
  badgeFps: string;
  badgeInput: string;
  badgeInstant: string;
  dualityTop: string;
  dualityBottom: string;

  spRealmCode: string;
  spEngineTag: string;
  spTitle: string;
  spSubtitle: string;
  spHook: string;
  spHero1: string;
  spHero2: string;
  spHero3: string;
  spGlimpseTag: string;
  spGlimpseCaption: string;
  spStat1Label: string;
  spStat1Val: string;
  spStat2Label: string;
  spStat2Val: string;
  spStat3Label: string;
  spStat3Val: string;
  spChip1: string;
  spChip2: string;
  spChip3: string;
  spChip4: string;
  spCtaLabel: string;
  spCtaSub: string;

  noRealmCode: string;
  noEngineTag: string;
  noTitle: string;
  noSubtitle: string;
  noHook: string;
  noHero1: string;
  noHero2: string;
  noHero3: string;
  noGlimpseTag: string;
  noGlimpseCaption: string;
  noStat1Label: string;
  noStat1Val: string;
  noStat2Label: string;
  noStat2Val: string;
  noStat3Label: string;
  noStat3Val: string;
  noChip1: string;
  noChip2: string;
  noChip3: string;
  noChip4: string;
  noCtaLabel: string;
  noCtaSub: string;
}

export const COPY: Record<Lang, DualRealmsCopy> = {
  zh: {
    htmlLang: 'zh-CN',
    pageTitle: '双界游廊 · Dual Realms Arcade',
    mastheadSub: 'ROGUELITE ACTION ARCHIVE · 双界典藏',
    badgeFps: 'WebGL 60FPS',
    badgeInput: 'PC 键鼠 + 手机触屏直玩',
    badgeInstant: '免安装秒开',
    dualityTop: '双界',
    dualityBottom: 'DUALITY',

    spRealmCode: 'REALM 01 // 东方妖绘卷',
    spEngineTag: 'PIXI.JS 8 · 2D 手绘序列帧',
    spTitle: '灵契·百鬼夜行',
    spSubtitle: 'SPIRIT PACT : NIGHT PARADE',
    spHook: '朱漆神龛灯火摇曳，结契巫女、浪人与九尾妖狐于百鬼夜潮中破阵斩厄。',
    spHero1: '夜刃 · 浪人',
    spHero2: '绯音 · 巫女',
    spHero3: '青狐 · 妖狐',
    spGlimpseTag: '实机夜战 // LIVE',
    spGlimpseCaption: '百鬼合围 · 灵符与狐火破阵',
    spStat1Label: '契约角色',
    spStat1Val: '3 豪杰',
    spStat2Label: '终局夜潮',
    spStat2Val: '10 MIN',
    spStat3Label: '核心身法',
    spStat3Val: '0.6s 完闪',
    spChip1: '东方志怪 · 2D 手绘弹幕割草',
    spChip2: '绯音 / 夜刃 / 青狐 · 双分支武器进化',
    spChip3: '0.6s 完闪子弹时间 · 神社永久供奉',
    spChip4: '10 分钟百鬼夜潮终局首领战',
    spCtaLabel: '踏入百鬼夜行 →',
    spCtaSub: 'huoliren2010.github.io/spirit-pact',

    noRealmCode: 'REALM 02 // 神经超频协议',
    noEngineTag: 'SCULTA × THREE.JS · 2.5D 硬表面',
    noTitle: '零界超频',
    noSubtitle: 'NEON OVERCLOCK // SECTOR-00',
    noHook: '黑曜矩阵算力过载，驾驭硬表面战术机甲以次元裂斩与棱镜轨道炮肃清蜂群。',
    noHero1: '棱镜·天穹',
    noHero2: '零式·脉冲',
    noHero3: '幽影·蜂群',
    noGlimpseTag: '实机超频 // 3D LIVE',
    noGlimpseCaption: '六角矩阵 · 离子弧刃与折射网',
    noStat1Label: '战术机甲',
    noStat1Val: '3 机体',
    noStat2Label: '武装进化',
    noStat2Val: '4×8 路线',
    noStat3Label: '高压敌群',
    noStat3Val: '11 机种',
    noChip1: '极简赛博 · Sculta×Three.js 2.5D 割草',
    noChip2: '高对比硬表面 3D 机甲 · HDR 体积流光',
    noChip3: '4 主武 × 8 进化 + 真实 3D 演武卡',
    noChip4: '11 种机甲敌群 · 动态高压潮汐',
    noCtaLabel: '启动零界超频 →',
    noCtaSub: 'huoliren2010.github.io/neon-overclock',
  },
  en: {
    htmlLang: 'en',
    pageTitle: 'Dual Realms Arcade · 双界游廊',
    mastheadSub: 'ROGUELITE ACTION ARCHIVE · ZERO INSTALL',
    badgeFps: 'WebGL 60FPS',
    badgeInput: 'PC Mouse/KB + Mobile Touch',
    badgeInstant: 'Instant Browser Play',
    dualityTop: 'VS',
    dualityBottom: 'DUALITY',

    spRealmCode: 'REALM 01 // NOCTURNAL SHRINE',
    spEngineTag: 'PIXI.JS 8 · 2D HAND-DRAWN',
    spTitle: 'SPIRIT PACT',
    spSubtitle: 'NIGHT PARADE · 灵契百鬼夜行',
    spHook: 'Beneath warm shrine lanterns, pact-bound mystics cleave through a ten-minute Yokai night parade.',
    spHero1: 'YORUHA',
    spHero2: 'FEIYIN',
    spHero3: 'AOKO',
    spGlimpseTag: 'LIVE // YOKAI HORDE',
    spGlimpseCaption: 'Yokai siege & foxfire burst',
    spStat1Label: 'HEROES',
    spStat1Val: '3 PACTS',
    spStat2Label: 'SURVIVAL',
    spStat2Val: '10 MIN',
    spStat3Label: 'REFLEX',
    spStat3Val: '0.6s',
    spChip1: 'Eastern Yokai · 2D Bullet Heaven',
    spChip2: 'Feiyin / Yoruha / Aoko · Dual Evos',
    spChip3: '0.6s Bullet-Time Dodge · Shrine Meta',
    spChip4: '10-Min Night Parade & Finale Boss',
    spCtaLabel: 'ENTER NIGHT PARADE →',
    spCtaSub: 'huoliren2010.github.io/spirit-pact',

    noRealmCode: 'REALM 02 // OVERCLOCK MATRIX',
    noEngineTag: 'SCULTA × THREE.JS · 2.5D MECHA',
    noTitle: 'NEON OVERCLOCK',
    noSubtitle: 'SECTOR-00 PROTOCOL · 零界超频',
    noHook: 'Deploy hard-surface 3D Striker units into an obsidian hex-grid swarming with hostile cyber-constructs.',
    noHero1: 'PRISM',
    noHero2: 'ZERO-PULSE',
    noHero3: 'SPECTER',
    noGlimpseTag: 'LIVE // 3D HDR VFX',
    noGlimpseCaption: 'Ion slashes & refraction beams',
    noStat1Label: 'STRIKERS',
    noStat1Val: '3 MECHS',
    noStat2Label: 'ARSENAL',
    noStat2Val: '4×8 EVOS',
    noStat3Label: 'HOSTILES',
    noStat3Val: '11 TYPES',
    noChip1: 'Cyber Minimal · Sculta×Three.js 2.5D',
    noChip2: 'Hard-Surface 3D Mechs · HDR Bloom VFX',
    noChip3: '4 Weapons × 8 Evos · Live 3D Dojo Cards',
    noChip4: '11 Mecha Hostiles · Dynamic Surge Tides',
    noCtaLabel: 'LAUNCH NEON OVERCLOCK →',
    noCtaSub: 'huoliren2010.github.io/neon-overclock',
  },
};
