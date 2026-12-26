// 戰鬥特效的外觀表：哪一招、哪個職業的法術普攻、哪個屬性的法術普攻長什麼樣子。改外觀只動這一份；
// 挑外觀的規則在 skillEffects.ts，畫法在 render/skillEffects
export type EffectElement =
  | "arcane"
  | "poison"
  | "ice"
  | "star"
  | "fire"
  | "thunder"
  | "holy"
  | "dark"
  | "life"
  | "fury"
  | "smoke"

export type Trail =
  "slash" | "chop" | "sweep" | "thrust" | "fist" | "bite" | "claw" | "shot" | "ram"
export type TrailColor = "white" | "amber" | "gold" | EffectElement
export type EffectShape = "orb" | "star" | "bubble" | "flake" | "flame" | "bolt" | "blade" | "note"
export type EffectSize = "S" | "M" | "L"

// 刀光列了好幾種時，同一次施放的每一下輪流用
export type PhysicalLook = {
  readonly trails: readonly [Trail, ...Trail[]]
  readonly impact: "debris" | "spark" | "heavy"
  readonly color: TrailColor
  readonly size: EffectSize
}

export type MagicLook = {
  readonly delivery: "shoot" | "fall" | "rise" | "onTarget" | "breath"
  readonly element: EffectElement
  readonly shape: EffectShape
  readonly impact: "burst" | "shatter" | "erupt"
  readonly size: EffectSize
}

export type StrikeLooks = { readonly physical?: PhysicalLook; readonly magic?: MagicLook }

// onPet：畫在寵物身上，不是施放者
export type SupportLook = {
  readonly kind: "heal" | "power" | "ward" | "veil" | "curse"
  readonly element: EffectElement
  readonly shape: EffectShape
  readonly onPet?: true
}

// 離腳底多遠（舞台 px，往右、往下為正）
export type CastingPoint = { readonly x: number; readonly y: number }

export type SkillEffectTable = {
  readonly attackSkills: Readonly<Record<string, StrikeLooks>>
  readonly supportSkills: Readonly<Record<string, readonly SupportLook[]>>
  // 法術的普通攻擊：主角看職業，怪物與寵物看屬性編號
  readonly jobMagicAttacks: Readonly<Record<string, MagicLook>>
  readonly elementMagicAttacks: Readonly<Record<number, MagicLook>>
  // 主角施法格的手或武器尖端；沒列的職業用 DefaultCastingPoint
  readonly castingPoints: Readonly<
    Record<string, { readonly male: CastingPoint; readonly female: CastingPoint }>
  >
}

// 表裡沒有時用的外觀
export const FallbackPhysicalLook: PhysicalLook = {
  trails: ["slash"],
  impact: "debris",
  color: "white",
  size: "M",
}
export const FallbackMagicLook: MagicLook = {
  delivery: "shoot",
  element: "arcane",
  shape: "orb",
  impact: "burst",
  size: "S",
}
export const FallbackSupportLook: SupportLook = { kind: "power", element: "arcane", shape: "orb" }
export const DefaultCastingPoint: CastingPoint = { x: 50, y: -82 }

export const skillEffectTable: SkillEffectTable = {
  attackSkills: {
    // 無我
    "skill-132": { physical: { trails: ["thrust"], impact: "spark", color: "gold", size: "L" } },
    // 暴雪
    "skill-209": {
      magic: { delivery: "onTarget", element: "ice", shape: "flake", impact: "shatter", size: "M" },
    },
    // 隕星
    "skill-607": {
      magic: { delivery: "fall", element: "star", shape: "star", impact: "burst", size: "L" },
    },
    // 重斬
    "skill-701": { physical: { trails: ["chop"], impact: "heavy", color: "amber", size: "L" } },
    // 魔力過載
    "skill-703": {
      magic: { delivery: "shoot", element: "arcane", shape: "bolt", impact: "burst", size: "L" },
    },
    // 連擊
    "skill-705": { physical: { trails: ["slash"], impact: "spark", color: "white", size: "M" } },
    // 十字斬
    "skill-711": {
      physical: { trails: ["chop", "sweep", "slash"], impact: "spark", color: "white", size: "L" },
    },
    // 盾擊
    "skill-721": { physical: { trails: ["ram"], impact: "heavy", color: "white", size: "M" } },
    // 要害狙擊
    "skill-731": { physical: { trails: ["thrust"], impact: "spark", color: "amber", size: "M" } },
    // 魔法連擊
    "skill-741": {
      magic: { delivery: "shoot", element: "arcane", shape: "orb", impact: "burst", size: "M" },
    },
    // 葬心
    "skill-751": {
      magic: { delivery: "onTarget", element: "dark", shape: "note", impact: "shatter", size: "M" },
    },
    // 流星拳
    "skill-761": { physical: { trails: ["fist"], impact: "spark", color: "amber", size: "S" } },
    // 聖光
    "skill-771": {
      magic: { delivery: "fall", element: "holy", shape: "orb", impact: "burst", size: "M" },
    },
    // 夾擊
    "skill-781": { physical: { trails: ["sweep"], impact: "spark", color: "amber", size: "M" } },
    // 元素斬
    "skill-791": {
      physical: { trails: ["slash"], impact: "spark", color: "white", size: "L" },
      magic: {
        delivery: "onTarget",
        element: "arcane",
        shape: "blade",
        impact: "burst",
        size: "M",
      },
    },
    // 施毒
    "skill-801": {
      magic: { delivery: "shoot", element: "poison", shape: "bubble", impact: "erupt", size: "M" },
    },
    // 毒牙
    "skill-1001": { physical: { trails: ["bite"], impact: "spark", color: "poison", size: "M" } },
    // 毒沫
    "skill-1002": {
      magic: { delivery: "shoot", element: "poison", shape: "bubble", impact: "burst", size: "S" },
    },
    // 雙連斬
    "skill-1006": { physical: { trails: ["slash"], impact: "debris", color: "white", size: "M" } },
    // 灼熱黏液
    "skill-1008": {
      magic: { delivery: "shoot", element: "fire", shape: "bubble", impact: "burst", size: "M" },
    },
    // 熔岩吐息
    "skill-1009": {
      magic: { delivery: "breath", element: "fire", shape: "flame", impact: "burst", size: "L" },
    },
    // 晶刺
    "skill-1011": {
      magic: { delivery: "rise", element: "ice", shape: "blade", impact: "shatter", size: "M" },
    },
    // 連咬
    "skill-1012": { physical: { trails: ["bite"], impact: "debris", color: "white", size: "M" } },
    // 蓄力重咬
    "skill-1015": { physical: { trails: ["bite"], impact: "heavy", color: "amber", size: "L" } },
    // 腐毒
    "skill-1016": { physical: { trails: ["claw"], impact: "spark", color: "poison", size: "M" } },
    // 火球
    "skill-1017": {
      magic: { delivery: "shoot", element: "fire", shape: "flame", impact: "burst", size: "M" },
    },
    // 灼咬
    "skill-1019": { physical: { trails: ["bite"], impact: "spark", color: "fire", size: "M" } },
    // 連撲
    "skill-1021": { physical: { trails: ["claw"], impact: "debris", color: "white", size: "M" } },
    // 破甲槍
    "skill-1026": { physical: { trails: ["thrust"], impact: "spark", color: "white", size: "M" } },
    // 光羽
    "skill-1027": {
      magic: { delivery: "fall", element: "holy", shape: "blade", impact: "shatter", size: "M" },
    },
    // 連射
    "skill-1028": { physical: { trails: ["shot"], impact: "spark", color: "white", size: "S" } },
    // 落火
    "skill-1029": {
      magic: { delivery: "fall", element: "fire", shape: "flame", impact: "burst", size: "S" },
    },
    // 放電
    "skill-1030": {
      magic: {
        delivery: "onTarget",
        element: "thunder",
        shape: "bolt",
        impact: "burst",
        size: "M",
      },
    },
    // 霧刃
    "skill-1033": {
      magic: { delivery: "shoot", element: "ice", shape: "blade", impact: "shatter", size: "M" },
    },
    // 沼毒吐息
    "skill-1034": {
      magic: { delivery: "breath", element: "poison", shape: "bubble", impact: "burst", size: "M" },
    },
    // 斷魂斬
    "skill-1035": { physical: { trails: ["chop"], impact: "heavy", color: "dark", size: "L" } },
    // 吸血
    "skill-1036": { physical: { trails: ["bite"], impact: "spark", color: "dark", size: "M" } },
    // 蓄力重擊
    "skill-1037": { physical: { trails: ["chop"], impact: "heavy", color: "ice", size: "L" } },
    // 冰封
    "skill-1038": {
      magic: { delivery: "onTarget", element: "ice", shape: "flake", impact: "shatter", size: "L" },
    },
    // 冰霜吐息
    "skill-1039": {
      magic: { delivery: "breath", element: "ice", shape: "flake", impact: "shatter", size: "L" },
    },
    // 雷鳴衝撞
    "skill-1040": { physical: { trails: ["ram"], impact: "heavy", color: "thunder", size: "L" } },
    // 隕火吐息
    "skill-1041": {
      magic: { delivery: "breath", element: "fire", shape: "star", impact: "burst", size: "M" },
    },
    // 晶爪連擊
    "skill-1044": { physical: { trails: ["claw"], impact: "spark", color: "ice", size: "M" } },
    // 墜星
    "skill-1045": {
      magic: { delivery: "fall", element: "star", shape: "star", impact: "burst", size: "M" },
    },
    // 毒螫
    "skill-1046": { physical: { trails: ["thrust"], impact: "spark", color: "poison", size: "M" } },
    // 彎刀連斬
    "skill-1049": { physical: { trails: ["sweep"], impact: "spark", color: "gold", size: "M" } },
    // 謎問
    "skill-1050": {
      magic: { delivery: "onTarget", element: "star", shape: "orb", impact: "shatter", size: "M" },
    },
    // 影襲
    "skill-1051": { physical: { trails: ["thrust"], impact: "spark", color: "dark", size: "M" } },
    // 熔核吐息
    "skill-1052": {
      magic: { delivery: "breath", element: "fire", shape: "orb", impact: "burst", size: "L" },
    },
    // 鋼拳連打
    "skill-1054": { physical: { trails: ["fist"], impact: "heavy", color: "amber", size: "L" } },
    // 龍威
    "skill-1057": { physical: { trails: ["sweep"], impact: "heavy", color: "amber", size: "L" } },
    // 魅惑之歌
    "skill-1058": {
      magic: { delivery: "shoot", element: "arcane", shape: "note", impact: "burst", size: "M" },
    },
    // 鏈彈砲擊
    "skill-1060": { physical: { trails: ["shot"], impact: "heavy", color: "amber", size: "L" } },
    // 亡者齊射
    "skill-1061": { physical: { trails: ["shot"], impact: "spark", color: "amber", size: "M" } },
    // 靈魂汲取
    "skill-1062": {
      magic: { delivery: "onTarget", element: "dark", shape: "orb", impact: "shatter", size: "M" },
    },
    // 滅世之炎
    "skill-1064": {
      magic: { delivery: "rise", element: "fire", shape: "flame", impact: "erupt", size: "L" },
    },
    // 溶蝕
    "skill-1065": {
      magic: { delivery: "rise", element: "poison", shape: "bubble", impact: "erupt", size: "M" },
    },
    // 亂足
    "skill-1066": { physical: { trails: ["thrust"], impact: "debris", color: "white", size: "S" } },
    // 雙重撕咬
    "skill-1069": {
      physical: { trails: ["bite"], impact: "spark", color: "white", size: "M" },
      magic: { delivery: "onTarget", element: "fire", shape: "flame", impact: "burst", size: "S" },
    },
    // 零號脈衝
    "skill-1070": {
      magic: { delivery: "onTarget", element: "arcane", shape: "orb", impact: "burst", size: "M" },
    },
    // 攻城弩箭
    "skill-1072": { physical: { trails: ["shot"], impact: "heavy", color: "white", size: "L" } },
    // 處刑連斬
    "skill-1073": { physical: { trails: ["chop"], impact: "spark", color: "white", size: "M" } },
    // 焚燒
    "skill-1074": {
      magic: { delivery: "rise", element: "fire", shape: "flame", impact: "erupt", size: "M" },
    },
    // 殲滅指令
    "skill-1076": {
      magic: { delivery: "fall", element: "thunder", shape: "bolt", impact: "burst", size: "L" },
    },
    // 鐘鳴
    "skill-1078": {
      magic: { delivery: "onTarget", element: "holy", shape: "note", impact: "shatter", size: "M" },
    },
    // 封喉
    "skill-1079": { physical: { trails: ["sweep"], impact: "spark", color: "dark", size: "S" } },
    // 擺盪
    "skill-1082": {
      magic: {
        delivery: "onTarget",
        element: "star",
        shape: "blade",
        impact: "shatter",
        size: "M",
      },
    },
    // 終刻
    "skill-1083": { physical: { trails: ["slash"], impact: "heavy", color: "gold", size: "L" } },
    // 侵蝕
    "skill-1084": {
      magic: { delivery: "shoot", element: "dark", shape: "note", impact: "shatter", size: "S" },
    },
    // 神罰
    "skill-1086": {
      magic: { delivery: "fall", element: "dark", shape: "bolt", impact: "burst", size: "L" },
    },
    // 半身之握
    "skill-1087": { physical: { trails: ["claw"], impact: "heavy", color: "dark", size: "L" } },
  },
  supportSkills: {
    // 爆氣
    "skill-1": [{ kind: "power", element: "fury", shape: "flame" }],
    // 急影
    "skill-31": [{ kind: "veil", element: "thunder", shape: "blade" }],
    // 魔力盾
    "skill-66": [{ kind: "ward", element: "arcane", shape: "orb" }],
    // 暈擊
    "skill-142": [{ kind: "curse", element: "thunder", shape: "star" }],
    // 弱化詛咒
    "skill-176": [{ kind: "curse", element: "dark", shape: "orb" }],
    // 心眼
    "skill-227": [{ kind: "veil", element: "star", shape: "orb" }],
    // 敏捷之舞
    "skill-294": [{ kind: "veil", element: "holy", shape: "note" }],
    // 精靈之力
    "skill-340": [{ kind: "power", element: "arcane", shape: "star" }],
    // 魔力奔流
    "skill-602": [{ kind: "power", element: "arcane", shape: "orb" }],
    // 祝福之曲
    "skill-707": [{ kind: "heal", element: "life", shape: "note" }],
    // 戰吼
    "skill-712": [{ kind: "power", element: "fury", shape: "blade" }],
    // 反擊
    "skill-722": [{ kind: "ward", element: "holy", shape: "blade" }],
    // 煙霧彈
    "skill-732": [{ kind: "veil", element: "smoke", shape: "orb" }],
    // 魔力盾
    "skill-742": [{ kind: "ward", element: "arcane", shape: "star" }],
    // 戰歌
    "skill-752": [
      { kind: "power", element: "star", shape: "note" },
      { kind: "heal", element: "arcane", shape: "note" },
    ],
    // 心眼
    "skill-762": [{ kind: "power", element: "star", shape: "blade" }],
    // 治癒術
    "skill-772": [{ kind: "heal", element: "life", shape: "star" }],
    // 呼喚
    "skill-782": [
      { kind: "heal", element: "life", shape: "orb", onPet: true },
      { kind: "power", element: "star", shape: "star", onPet: true },
    ],
    // 元素汲取
    "skill-792": [
      { kind: "heal", element: "arcane", shape: "orb" },
      { kind: "power", element: "thunder", shape: "bolt" },
    ],
    // 虛弱印記
    "skill-802": [{ kind: "curse", element: "dark", shape: "blade" }],
    // 迷霧低語
    "skill-1003": [{ kind: "curse", element: "smoke", shape: "orb" }],
    // 腐藤再生
    "skill-1004": [{ kind: "heal", element: "life", shape: "bubble" }],
    // 祭火之舞
    "skill-1005": [{ kind: "power", element: "fire", shape: "flame" }],
    // 怨嘆
    "skill-1007": [{ kind: "curse", element: "smoke", shape: "note" }],
    // 晶泉癒合
    "skill-1010": [{ kind: "heal", element: "ice", shape: "orb" }],
    // 舉燈
    "skill-1013": [{ kind: "power", element: "star", shape: "orb" }],
    // 蝕頁
    "skill-1014": [{ kind: "curse", element: "poison", shape: "blade" }],
    // 喚獸咒
    "skill-1018": [{ kind: "power", element: "dark", shape: "flame" }],
    // 霜息
    "skill-1020": [{ kind: "curse", element: "ice", shape: "flake" }],
    // 治癒微光
    "skill-1022": [{ kind: "heal", element: "holy", shape: "orb" }],
    // 食夢
    "skill-1023": [{ kind: "curse", element: "arcane", shape: "bubble" }],
    // 月華
    "skill-1024": [{ kind: "heal", element: "star", shape: "star" }],
    // 堅守
    "skill-1025": [{ kind: "ward", element: "star", shape: "blade" }],
    // 霧隱
    "skill-1031": [{ kind: "veil", element: "smoke", shape: "bubble" }],
    // 幻夢鱗粉
    "skill-1032": [{ kind: "curse", element: "star", shape: "star" }],
    // 纏縛
    "skill-1042": [{ kind: "curse", element: "poison", shape: "bubble" }],
    // 星輝汲取
    "skill-1043": [{ kind: "curse", element: "arcane", shape: "star" }],
    // 蜃影
    "skill-1047": [{ kind: "veil", element: "fire", shape: "orb" }],
    // 枯萎詛咒
    "skill-1048": [{ kind: "curse", element: "poison", shape: "orb" }],
    // 魔力干擾
    "skill-1053": [{ kind: "curse", element: "arcane", shape: "bolt" }],
    // 破陣計
    "skill-1055": [{ kind: "curse", element: "fury", shape: "blade" }],
    // 戰吼殘響
    "skill-1056": [{ kind: "power", element: "dark", shape: "note" }],
    // 珊瑚再生
    "skill-1059": [{ kind: "heal", element: "ice", shape: "bubble" }],
    // 狂怒
    "skill-1063": [{ kind: "power", element: "fury", shape: "orb" }],
    // 暴走
    "skill-1067": [{ kind: "power", element: "fury", shape: "bolt" }],
    // 縫補
    "skill-1068": [
      { kind: "curse", element: "smoke", shape: "blade" },
      { kind: "heal", element: "life", shape: "blade" },
    ],
    // 鎖定
    "skill-1071": [{ kind: "curse", element: "thunder", shape: "bolt" }],
    // 返照
    "skill-1075": [{ kind: "ward", element: "ice", shape: "blade" }],
    // 倒流
    "skill-1080": [{ kind: "heal", element: "star", shape: "orb" }],
    // 蝕時
    "skill-1081": [{ kind: "curse", element: "arcane", shape: "orb" }],
    // 殘禱
    "skill-1085": [{ kind: "heal", element: "holy", shape: "note" }],
  },
  jobMagicAttacks: {
    // 術士
    "job-7": { delivery: "shoot", element: "arcane", shape: "orb", impact: "burst", size: "S" },
    // 魔導師
    "job-12": { delivery: "shoot", element: "arcane", shape: "star", impact: "burst", size: "S" },
    // 祈禱師
    "job-13": { delivery: "shoot", element: "holy", shape: "orb", impact: "shatter", size: "S" },
    // 咒術師
    "job-19": { delivery: "shoot", element: "dark", shape: "orb", impact: "shatter", size: "S" },
    // 樂手
    "job-9": { delivery: "shoot", element: "star", shape: "note", impact: "burst", size: "S" },
    // 吟遊詩人
    "job-16": { delivery: "shoot", element: "holy", shape: "note", impact: "burst", size: "S" },
    // 元素劍士
    "job-18": {
      delivery: "onTarget",
      element: "arcane",
      shape: "blade",
      impact: "burst",
      size: "S",
    },
  },
  // 無、地、水、火、木、風、毒
  elementMagicAttacks: {
    0: { delivery: "shoot", element: "arcane", shape: "orb", impact: "burst", size: "S" },
    1: { delivery: "shoot", element: "star", shape: "star", impact: "burst", size: "S" },
    2: { delivery: "shoot", element: "ice", shape: "bubble", impact: "burst", size: "S" },
    3: { delivery: "shoot", element: "fire", shape: "flame", impact: "burst", size: "S" },
    4: { delivery: "shoot", element: "poison", shape: "star", impact: "burst", size: "S" },
    5: { delivery: "shoot", element: "thunder", shape: "blade", impact: "burst", size: "S" },
    6: { delivery: "shoot", element: "dark", shape: "orb", impact: "burst", size: "S" },
  },
  castingPoints: {
    // 術士
    "job-7": { male: { x: 58, y: -103 }, female: { x: 66, y: -107 } },
    // 魔導師
    "job-12": { male: { x: 69, y: -120 }, female: { x: 70, y: -125 } },
    // 祈禱師
    "job-13": { male: { x: 62, y: -120 }, female: { x: 61, y: -123 } },
    // 咒術師
    "job-19": { male: { x: 46, y: -99 }, female: { x: 46, y: -98 } },
    // 樂手
    "job-9": { male: { x: 41, y: -79 }, female: { x: 48, y: -70 } },
    // 吟遊詩人
    "job-16": { male: { x: 44, y: -67 }, female: { x: 36, y: -68 } },
    // 元素劍士
    "job-18": { male: { x: 68, y: -77 }, female: { x: 70, y: -86 } },
  },
}
