// 戰鬥特效的外觀表：哪一招、哪個職業的法術普攻、哪個屬性的法術普攻長什麼樣子。改外觀只動這一份；
// 挑外觀的規則在 skillEffects.ts，畫法在 render/skillEffects
export type EffectElement =
  | "elemental"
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

export type MeleeMotion =
  "spear" | "stinger" | "shadow" | "skitter" | "scimitar" | "tail" | "silence" | "gauntlet"
export type Projectile = "chain" | "volley" | "ballista" | "arrow"
export type Trail =
  | MeleeMotion
  | "slash"
  | "chop"
  | "sweep"
  | "thrust"
  | "fist"
  | "bite"
  | "claw"
  | "grasp"
  | "finalHour"
  | "vampire"
  | "shot"
  | "ram"
  | "shield"
  | "snipe"
  | "cross"
  | "cleave"
export type TrailColor = "white" | "amber" | "gold" | EffectElement
export type EffectShape = "orb" | "star" | "bubble" | "flake" | "flame" | "bolt" | "blade" | "note"
export type EffectSize = "S" | "M" | "L"

// 刀光列了好幾種時，同一次施放的每一下輪流用
export type PhysicalLook = {
  readonly trails: readonly [Trail, ...Trail[]]
  readonly impact: "debris" | "spark" | "heavy"
  readonly projectile?: Projectile
  readonly color: TrailColor
  readonly size: EffectSize
}

export type Radiance = "prayer" | "chord" | "sanctuary" | "plumes"

export type MagicLook = {
  readonly radiance?: Radiance
  readonly flight?: "mistBlades" | "siren" | "whispers" | "glob"
  readonly delivery: "shoot" | "fall" | "rise" | "onTarget" | "breath"
  readonly element: EffectElement
  readonly shape: EffectShape
  readonly impact:
    "burst" | "shatter" | "erupt" | "meteor" | "edge" | "pulse" | "riddle" | "starfall" | "inferno"
  readonly size: EffectSize
}

export type StrikeLooks = { readonly physical?: PhysicalLook; readonly magic?: MagicLook }

// 依招式編排動作，保留原本的作用對象與觸發時機。
export type SupportMotion =
  | "roar"
  | "echo"
  | "counter"
  | "guard"
  | "insight"
  | "eruption"
  | "overload"
  | "mend"
  | "sprint"
  | "wings"
  | "torrent"
  | "anthem"
  | "melody"
  | "dance"
  | "call"
  | "focus"
  | "growth"
  | "moon"
  | "lantern"
  | "brand"
  | "daze"
  | "enchant"
  | "rewind"
  // 減益
  | "lullaby"
  | "weaken"
  | "heartSeal"
  | "phalanx"
  | "suppress"
  | "judgment"
  | "demon"
  | "whispers"
  | "lament"
  | "ink"
  | "frost"
  | "devour"
  | "pollen"
  | "bind"
  | "siphon"
  | "wither"
  | "interference"
  | "breach"
  | "stitch"
  | "lock"
  | "timeBite"

// onPet：畫在寵物身上，不是施放者
export type SupportLook = {
  readonly kind: "heal" | "power" | "ward" | "veil" | "curse"
  readonly element: EffectElement
  readonly shape: EffectShape
  readonly motion?: SupportMotion
  readonly onPet?: true
}

// 離腳底多遠（舞台 px，往右、往下為正）
export type CastingPoint = { readonly x: number; readonly y: number }

// 戰鬥圖施法格上吐息出來的地方（多半是嘴巴）離腳底中線多遠（格內 px）
export type BreathPoint = { readonly forward: number; readonly up: number }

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
  // 會吐息的怪物（孵成寵物也用）從這裡噴出；沒列的用 skillEffects.ts 的固定點
  readonly breathPoints: Readonly<Record<string, BreathPoint>>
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
    // 連擊
    "skill-21": {
      physical: { trails: ["slash", "sweep"], impact: "spark", color: "white", size: "M" },
    },
    // 暗月之曲
    "skill-107": {
      physical: { trails: ["sweep"], impact: "spark", color: "dark", size: "M" },
      magic: { delivery: "onTarget", element: "dark", shape: "note", impact: "shatter", size: "M" },
    },
    // 無我
    "skill-132": { physical: { trails: ["thrust"], impact: "spark", color: "gold", size: "L" } },
    // 重擊
    "skill-147": { physical: { trails: ["chop"], impact: "heavy", color: "amber", size: "L" } },
    // 魔法連擊
    "skill-165": {
      magic: { delivery: "shoot", element: "arcane", shape: "orb", impact: "burst", size: "M" },
    },
    // 暴雪
    "skill-209": {
      magic: { delivery: "onTarget", element: "ice", shape: "flake", impact: "shatter", size: "M" },
    },
    // 劍雨
    "skill-215": {
      physical: { trails: ["thrust"], impact: "spark", color: "holy", size: "M" },
      magic: { delivery: "fall", element: "holy", shape: "blade", impact: "shatter", size: "M" },
    },
    // 星芒
    "skill-221": {
      physical: { trails: ["slash"], impact: "spark", color: "star", size: "M" },
      magic: { delivery: "onTarget", element: "star", shape: "star", impact: "burst", size: "L" },
    },
    // 暗器
    "skill-248": { physical: { trails: ["shot"], impact: "spark", color: "dark", size: "S" } },
    // 昇龍拳
    "skill-254": { physical: { trails: ["fist"], impact: "heavy", color: "fury", size: "L" } },
    // 流星拳
    "skill-261": { physical: { trails: ["fist"], impact: "spark", color: "amber", size: "S" } },
    // 犧牲
    "skill-273": { physical: { trails: ["chop"], impact: "heavy", color: "fury", size: "L" } },
    // 瘟疫的微笑
    "skill-404": {
      magic: {
        delivery: "onTarget",
        element: "poison",
        shape: "bubble",
        impact: "erupt",
        size: "M",
      },
    },
    // 隕星
    "skill-607": {
      magic: { delivery: "fall", element: "star", shape: "star", impact: "meteor", size: "L" },
    },
    // 重斬
    "skill-701": { physical: { trails: ["cleave"], impact: "heavy", color: "amber", size: "L" } },
    // 魔力過載
    "skill-703": {
      magic: { delivery: "shoot", element: "arcane", shape: "bolt", impact: "burst", size: "L" },
    },
    // 連擊
    "skill-705": {
      physical: { trails: ["slash", "sweep"], impact: "spark", color: "white", size: "M" },
    },
    // 迴響
    "skill-708": {
      physical: { trails: ["thrust"], impact: "debris", color: "arcane", size: "S" },
      magic: { delivery: "onTarget", element: "arcane", shape: "note", impact: "burst", size: "S" },
    },
    // 十字斬
    "skill-711": {
      physical: { trails: ["cross"], impact: "spark", color: "white", size: "L" },
    },
    // 盾擊
    "skill-721": { physical: { trails: ["shield"], impact: "heavy", color: "white", size: "M" } },
    // 要害狙擊
    "skill-731": { physical: { trails: ["snipe"], impact: "spark", color: "amber", size: "M" } },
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
      magic: {
        radiance: "sanctuary",
        delivery: "fall",
        element: "holy",
        shape: "orb",
        impact: "burst",
        size: "M",
      },
    },
    // 夾擊
    "skill-781": {
      physical: { trails: ["sweep", "claw"], impact: "spark", color: "amber", size: "M" },
    },
    // 元素斬
    "skill-791": {
      physical: { trails: ["slash"], impact: "spark", color: "fire", size: "L" },
      magic: {
        delivery: "onTarget",
        element: "elemental",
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
      magic: {
        flight: "glob",
        delivery: "shoot",
        element: "poison",
        shape: "bubble",
        impact: "burst",
        size: "S",
      },
    },
    // 雙連斬
    "skill-1006": { physical: { trails: ["slash"], impact: "debris", color: "white", size: "M" } },
    // 灼熱黏液
    "skill-1008": {
      magic: {
        flight: "glob",
        delivery: "shoot",
        element: "fire",
        shape: "bubble",
        impact: "burst",
        size: "M",
      },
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
    "skill-1026": { physical: { trails: ["spear"], impact: "spark", color: "white", size: "M" } },
    // 光羽
    "skill-1027": {
      magic: {
        radiance: "plumes",
        delivery: "fall",
        element: "holy",
        shape: "blade",
        impact: "shatter",
        size: "M",
      },
    },
    // 連射
    "skill-1028": {
      physical: {
        trails: ["shot"],
        projectile: "arrow",
        impact: "spark",
        color: "white",
        size: "S",
      },
    },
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
      magic: {
        flight: "mistBlades",
        delivery: "shoot",
        element: "ice",
        shape: "blade",
        impact: "shatter",
        size: "M",
      },
    },
    // 沼毒吐息
    "skill-1034": {
      magic: { delivery: "breath", element: "poison", shape: "bubble", impact: "burst", size: "M" },
    },
    // 斷魂斬
    "skill-1035": { physical: { trails: ["chop"], impact: "heavy", color: "dark", size: "L" } },
    // 吸血
    "skill-1036": { physical: { trails: ["vampire"], impact: "spark", color: "dark", size: "M" } },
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
      magic: { delivery: "fall", element: "star", shape: "star", impact: "starfall", size: "M" },
    },
    // 毒螫
    "skill-1046": {
      physical: { trails: ["stinger"], impact: "spark", color: "poison", size: "M" },
    },
    // 彎刀連斬
    "skill-1049": { physical: { trails: ["scimitar"], impact: "spark", color: "gold", size: "M" } },
    // 謎問
    "skill-1050": {
      magic: { delivery: "onTarget", element: "star", shape: "orb", impact: "riddle", size: "M" },
    },
    // 影襲
    "skill-1051": { physical: { trails: ["shadow"], impact: "spark", color: "dark", size: "M" } },
    // 熔核吐息
    "skill-1052": {
      magic: { delivery: "breath", element: "fire", shape: "orb", impact: "burst", size: "L" },
    },
    // 鋼拳連打
    "skill-1054": {
      physical: { trails: ["gauntlet"], impact: "heavy", color: "amber", size: "L" },
    },
    // 龍威
    "skill-1057": { physical: { trails: ["tail"], impact: "heavy", color: "amber", size: "L" } },
    // 魅惑之歌
    "skill-1058": {
      magic: {
        flight: "siren",
        delivery: "shoot",
        element: "arcane",
        shape: "note",
        impact: "burst",
        size: "M",
      },
    },
    // 鏈彈砲擊
    "skill-1060": {
      physical: {
        trails: ["shot"],
        projectile: "chain",
        impact: "heavy",
        color: "amber",
        size: "L",
      },
    },
    // 亡者齊射
    "skill-1061": {
      physical: {
        trails: ["shot"],
        projectile: "volley",
        impact: "spark",
        color: "amber",
        size: "M",
      },
    },
    // 靈魂汲取
    "skill-1062": {
      magic: { delivery: "onTarget", element: "dark", shape: "orb", impact: "shatter", size: "M" },
    },
    // 滅世之炎
    "skill-1064": {
      magic: { delivery: "rise", element: "fire", shape: "flame", impact: "inferno", size: "L" },
    },
    // 溶蝕
    "skill-1065": {
      magic: { delivery: "rise", element: "poison", shape: "bubble", impact: "erupt", size: "M" },
    },
    // 亂足
    "skill-1066": {
      physical: { trails: ["skitter"], impact: "debris", color: "white", size: "S" },
    },
    // 雙重撕咬
    "skill-1069": {
      physical: { trails: ["bite"], impact: "spark", color: "white", size: "M" },
      magic: { delivery: "onTarget", element: "fire", shape: "flame", impact: "burst", size: "S" },
    },
    // 零號脈衝
    "skill-1070": {
      magic: { delivery: "onTarget", element: "arcane", shape: "orb", impact: "pulse", size: "M" },
    },
    // 攻城弩箭
    "skill-1072": {
      physical: {
        trails: ["shot"],
        projectile: "ballista",
        impact: "heavy",
        color: "white",
        size: "L",
      },
    },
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
    "skill-1079": { physical: { trails: ["silence"], impact: "spark", color: "dark", size: "S" } },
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
    "skill-1083": {
      physical: { trails: ["finalHour"], impact: "heavy", color: "gold", size: "L" },
    },
    // 侵蝕
    "skill-1084": {
      magic: {
        flight: "whispers",
        delivery: "shoot",
        element: "dark",
        shape: "note",
        impact: "shatter",
        size: "S",
      },
    },
    // 神罰
    "skill-1086": {
      magic: { delivery: "fall", element: "dark", shape: "bolt", impact: "burst", size: "L" },
    },
    // 半身之握
    "skill-1087": { physical: { trails: ["grasp"], impact: "heavy", color: "dark", size: "L" } },
  },
  supportSkills: {
    // 爆氣
    "skill-1": [{ kind: "power", motion: "eruption", element: "fury", shape: "flame" }],
    // 魔力增幅
    "skill-11": [{ kind: "power", element: "arcane", shape: "orb" }],
    // 急影
    "skill-31": [{ kind: "veil", motion: "sprint", element: "thunder", shape: "blade" }],
    // 硬甲之樂
    "skill-41": [{ kind: "ward", element: "star", shape: "note" }],
    // 魔甲之樂
    "skill-51": [{ kind: "ward", element: "arcane", shape: "note" }],
    // 防禦心得
    "skill-61": [{ kind: "ward", motion: "guard", element: "star", shape: "blade" }],
    // 魔力盾
    "skill-66": [{ kind: "ward", element: "arcane", shape: "orb" }],
    // 破滅一擊
    "skill-71": [{ kind: "power", motion: "enchant", element: "fury", shape: "blade" }],
    // 嗜血
    "skill-77": [{ kind: "heal", element: "fury", shape: "bubble" }],
    // 治癒術
    "skill-82": [{ kind: "heal", element: "life", shape: "star" }],
    // 要害狙擊
    "skill-88": [{ kind: "power", motion: "focus", element: "star", shape: "blade" }],
    // 煙遁
    "skill-95": [{ kind: "veil", element: "smoke", shape: "orb" }],
    // 靡靡之音
    "skill-100": [{ kind: "curse", motion: "lullaby", element: "dark", shape: "note" }],
    // 祝福之曲
    "skill-113": [{ kind: "heal", motion: "melody", element: "life", shape: "note" }],
    // 捨身一擊
    "skill-119": [{ kind: "power", motion: "eruption", element: "fury", shape: "bolt" }],
    // 戰神之怒
    "skill-126": [{ kind: "power", motion: "eruption", element: "star", shape: "flame" }],
    // 滅世
    "skill-137": [{ kind: "power", motion: "eruption", element: "dark", shape: "flame" }],
    // 暈擊
    "skill-142": [{ kind: "curse", motion: "daze", element: "thunder", shape: "star" }],
    // 反擊
    "skill-153": [{ kind: "ward", motion: "counter", element: "holy", shape: "blade" }],
    // 仁義
    "skill-159": [{ kind: "power", element: "holy", shape: "orb" }],
    // 魔力吸收
    "skill-171": [{ kind: "power", element: "arcane", shape: "bubble" }],
    // 弱化詛咒
    "skill-176": [{ kind: "curse", motion: "weaken", element: "dark", shape: "orb" }],
    // 魔力爆發
    "skill-183": [{ kind: "power", motion: "overload", element: "arcane", shape: "bolt" }],
    // 魔劍-地
    "skill-191": [{ kind: "power", motion: "enchant", element: "star", shape: "blade" }],
    // 魔劍-水
    "skill-192": [{ kind: "power", motion: "enchant", element: "ice", shape: "blade" }],
    // 魔劍-火
    "skill-193": [{ kind: "power", motion: "enchant", element: "fire", shape: "blade" }],
    // 魔劍-木
    "skill-194": [{ kind: "power", motion: "enchant", element: "life", shape: "blade" }],
    // 魔劍-風
    "skill-195": [{ kind: "power", motion: "enchant", element: "thunder", shape: "blade" }],
    // 魔劍-毒
    "skill-196": [{ kind: "power", motion: "enchant", element: "poison", shape: "blade" }],
    // 魔盾-地
    "skill-197": [{ kind: "ward", element: "star", shape: "star" }],
    // 魔盾-水
    "skill-198": [{ kind: "ward", element: "ice", shape: "flake" }],
    // 魔盾-火
    "skill-199": [{ kind: "ward", element: "fire", shape: "flame" }],
    // 魔盾-木
    "skill-200": [{ kind: "ward", element: "life", shape: "orb" }],
    // 魔盾-風
    "skill-201": [{ kind: "ward", element: "thunder", shape: "bolt" }],
    // 魔盾-毒
    "skill-202": [{ kind: "ward", element: "poison", shape: "bubble" }],
    // 雷火
    "skill-203": [{ kind: "power", motion: "overload", element: "thunder", shape: "flame" }],
    // 心眼
    "skill-227": [{ kind: "veil", motion: "insight", element: "star", shape: "orb" }],
    // 假死
    "skill-235": [{ kind: "veil", element: "smoke", shape: "bubble" }],
    // 背襲
    "skill-242": [{ kind: "veil", element: "dark", shape: "blade" }],
    // 氣波
    "skill-267": [{ kind: "power", element: "arcane", shape: "orb" }],
    // 力量之舞
    "skill-278": [{ kind: "power", motion: "dance", element: "fury", shape: "note" }],
    // 魔力之舞
    "skill-286": [{ kind: "power", motion: "dance", element: "arcane", shape: "note" }],
    // 敏捷之舞
    "skill-294": [{ kind: "veil", motion: "dance", element: "holy", shape: "note" }],
    // 毀滅之舞
    "skill-302": [{ kind: "power", motion: "dance", element: "dark", shape: "note" }],
    // 精靈之力
    "skill-340": [{ kind: "power", motion: "wings", element: "arcane", shape: "star" }],
    // 屬性迫害
    "skill-348": [{ kind: "power", element: "poison", shape: "star" }],
    // 葬心
    "skill-384": [{ kind: "curse", motion: "heartSeal", element: "dark", shape: "note" }],
    // 斯巴達
    "skill-414": [
      { kind: "power", motion: "enchant", element: "fury", shape: "blade" },
      { kind: "curse", motion: "phalanx", element: "thunder", shape: "star" },
    ],
    // 壓制
    "skill-424": [{ kind: "curse", motion: "suppress", element: "fury", shape: "blade" }],
    // 明王
    "skill-444": [
      { kind: "power", motion: "eruption", element: "holy", shape: "flame" },
      { kind: "curse", motion: "judgment", element: "star", shape: "blade" },
    ],
    // 復仇
    "skill-454": [
      { kind: "heal", element: "fury", shape: "star" },
      { kind: "power", motion: "eruption", element: "fury", shape: "flame" },
    ],
    // 豪鬼
    "skill-464": [
      { kind: "power", motion: "enchant", element: "dark", shape: "blade" },
      { kind: "curse", motion: "demon", element: "dark", shape: "orb" },
    ],
    // 煉獄
    "skill-474": [{ kind: "power", motion: "eruption", element: "fire", shape: "flame" }],
    // 熱情律動
    "skill-482": [{ kind: "power", motion: "dance", element: "fire", shape: "note" }],
    // 魔力奔流
    "skill-602": [{ kind: "power", motion: "torrent", element: "arcane", shape: "orb" }],
    // 祝福之曲
    "skill-707": [{ kind: "heal", motion: "melody", element: "life", shape: "note" }],
    // 戰吼
    "skill-712": [{ kind: "power", motion: "roar", element: "fury", shape: "blade" }],
    // 反擊
    "skill-722": [{ kind: "ward", motion: "counter", element: "holy", shape: "blade" }],
    // 煙霧彈
    "skill-732": [{ kind: "veil", element: "smoke", shape: "orb" }],
    // 魔力盾
    "skill-742": [{ kind: "ward", element: "arcane", shape: "star" }],
    // 戰歌
    "skill-752": [
      { kind: "power", motion: "anthem", element: "star", shape: "note" },
      { kind: "heal", element: "arcane", shape: "note" },
    ],
    // 心眼
    "skill-762": [{ kind: "power", motion: "insight", element: "star", shape: "blade" }],
    // 治癒術
    "skill-772": [{ kind: "heal", element: "life", shape: "star" }],
    // 呼喚
    "skill-782": [
      { kind: "heal", element: "life", shape: "orb", onPet: true },
      { kind: "power", motion: "call", element: "star", shape: "star", onPet: true },
    ],
    // 元素汲取
    "skill-792": [{ kind: "power", element: "elemental", shape: "blade" }],
    // 虛弱印記
    "skill-802": [{ kind: "curse", motion: "brand", element: "dark", shape: "blade" }],
    // 迷霧低語
    "skill-1003": [{ kind: "curse", motion: "whispers", element: "smoke", shape: "orb" }],
    // 腐藤再生
    "skill-1004": [{ kind: "heal", motion: "growth", element: "life", shape: "bubble" }],
    // 祭火之舞
    "skill-1005": [{ kind: "power", motion: "eruption", element: "fire", shape: "flame" }],
    // 怨嘆
    "skill-1007": [{ kind: "curse", motion: "lament", element: "smoke", shape: "note" }],
    // 晶泉癒合
    "skill-1010": [{ kind: "heal", motion: "mend", element: "ice", shape: "orb" }],
    // 舉燈
    "skill-1013": [{ kind: "power", motion: "lantern", element: "star", shape: "orb" }],
    // 蝕頁
    "skill-1014": [{ kind: "curse", motion: "ink", element: "poison", shape: "blade" }],
    // 喚獸咒
    "skill-1018": [{ kind: "power", motion: "call", element: "dark", shape: "flame" }],
    // 霜息
    "skill-1020": [{ kind: "curse", motion: "frost", element: "ice", shape: "flake" }],
    // 治癒微光
    "skill-1022": [{ kind: "heal", element: "holy", shape: "orb" }],
    // 食夢
    "skill-1023": [{ kind: "curse", motion: "devour", element: "arcane", shape: "bubble" }],
    // 月華
    "skill-1024": [{ kind: "heal", motion: "moon", element: "star", shape: "star" }],
    // 堅守
    "skill-1025": [{ kind: "ward", motion: "guard", element: "star", shape: "blade" }],
    // 霧隱
    "skill-1031": [{ kind: "veil", element: "smoke", shape: "bubble" }],
    // 幻夢鱗粉
    "skill-1032": [{ kind: "curse", motion: "pollen", element: "star", shape: "star" }],
    // 纏縛
    "skill-1042": [{ kind: "curse", motion: "bind", element: "poison", shape: "bubble" }],
    // 星輝汲取
    "skill-1043": [{ kind: "curse", motion: "siphon", element: "arcane", shape: "star" }],
    // 蜃影
    "skill-1047": [{ kind: "veil", motion: "sprint", element: "fire", shape: "orb" }],
    // 枯萎詛咒
    "skill-1048": [{ kind: "curse", motion: "wither", element: "poison", shape: "orb" }],
    // 魔力干擾
    "skill-1053": [{ kind: "curse", motion: "interference", element: "arcane", shape: "bolt" }],
    // 破陣計
    "skill-1055": [{ kind: "curse", motion: "breach", element: "fury", shape: "blade" }],
    // 戰吼殘響
    "skill-1056": [{ kind: "power", motion: "echo", element: "dark", shape: "note" }],
    // 珊瑚再生
    "skill-1059": [{ kind: "heal", motion: "growth", element: "ice", shape: "bubble" }],
    // 狂怒
    "skill-1063": [{ kind: "power", motion: "eruption", element: "fury", shape: "orb" }],
    // 暴走
    "skill-1067": [{ kind: "power", motion: "overload", element: "fury", shape: "bolt" }],
    // 縫補
    "skill-1068": [
      { kind: "curse", motion: "stitch", element: "smoke", shape: "blade" },
      { kind: "heal", element: "life", shape: "blade" },
    ],
    // 鎖定
    "skill-1071": [{ kind: "curse", motion: "lock", element: "thunder", shape: "bolt" }],
    // 返照
    "skill-1075": [{ kind: "ward", element: "ice", shape: "blade" }],
    // 倒流
    "skill-1080": [{ kind: "heal", motion: "rewind", element: "star", shape: "orb" }],
    // 蝕時
    "skill-1081": [{ kind: "curse", motion: "timeBite", element: "arcane", shape: "orb" }],
    // 殘禱
    "skill-1085": [{ kind: "heal", motion: "melody", element: "holy", shape: "note" }],
  },
  jobMagicAttacks: {
    // 術士
    "job-7": { delivery: "shoot", element: "arcane", shape: "orb", impact: "burst", size: "S" },
    // 魔導師
    "job-12": { delivery: "shoot", element: "arcane", shape: "star", impact: "burst", size: "S" },
    // 祈禱師
    "job-13": {
      radiance: "prayer",
      delivery: "shoot",
      element: "holy",
      shape: "orb",
      impact: "shatter",
      size: "S",
    },
    // 咒術師
    "job-19": { delivery: "shoot", element: "dark", shape: "orb", impact: "shatter", size: "S" },
    // 樂手
    "job-9": { delivery: "shoot", element: "star", shape: "note", impact: "burst", size: "S" },
    // 吟遊詩人
    "job-16": {
      radiance: "chord",
      delivery: "shoot",
      element: "holy",
      shape: "note",
      impact: "burst",
      size: "S",
    },
    // 元素劍士
    "job-18": {
      delivery: "onTarget",
      element: "elemental",
      shape: "blade",
      impact: "edge",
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
  breathPoints: {
    // 熔岩幼龍
    "monster-1033": { forward: 44, up: 205 },
    // 霜角鹿
    "monster-1058": { forward: 86, up: 126 },
    // 食夢獸
    "monster-1062": { forward: 80, up: 124 },
    // 毒沼蟾王
    "monster-1097": { forward: 48, up: 167 },
    // 熔岩巨像
    "monster-1099": { forward: 44, up: 264 },
    // 凍土怨靈
    "monster-1106": { forward: 89, up: 198 },
    // 冰峰飛龍
    "monster-1112": { forward: 50, up: 235 },
    // 隕火亞龍
    "monster-1116": { forward: 88, up: 132 },
    // 熔核火蜥
    "monster-1141": { forward: 95, up: 145 },
    // 煉獄術士：從頭上舉的火球噴出，不是嘴巴
    "monster-1171": { forward: 80, up: 361 },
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
