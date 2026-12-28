import { describe, expect, test } from "vitest"
import {
  describeMercenaryReport,
  describePlaybackItem,
  levelUpRows,
  logLinesForTab,
} from "./battleLog"
import { stageCuesFor } from "./stageModel"
import type { LogLineKind } from "./battleLog"
import { BattlePlayback, type PlaybackItem } from "./battlePlayback"
import { AdvanceVo } from "./battleEvents"
import { makeCharacter, makeSummary, oneStar } from "../test/fixtures"
import type {
  AttackEvent,
  BattleEvent,
  EncounterEvent,
  LevelUpEvent,
  MercenaryReport,
  SkillEvent,
  StrikePart,
} from "./battleEvents"
import type { BaseStats } from "./character"

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

const event = (e: DistributiveOmit<BattleEvent, "atSeconds">): PlaybackItem => ({
  kind: "event",
  event: { ...e, atSeconds: 0 } as Exclude<BattleEvent, LevelUpEvent>,
})

const encounter = (overrides: Partial<EncounterEvent> = {}) =>
  event({
    type: "encounter",
    monsterId: "slime",
    monsterName: "史萊姆",
    monsterLevel: 1,
    monsterHealthPoints: 10,
    monsterMaxHealthPoints: 10,
    playerHealthPoints: 20,
    playerMaxHealthPoints: 20,
    playerManaPoints: 5,
    playerMaxManaPoints: 5,
    petName: null,
    petMonsterId: null,
    petLevel: null,
    petMaxHealthPoints: null,
    petOnField: null,
    monsterElement: 0,
    petElement: null,
    ...overrides,
  })

// 只有一份的出手：kind、hit、critical 是那一份的
const attack = ({
  kind = "Physical",
  hit = true,
  critical = false,
  ...overrides
}: Partial<AttackEvent> & Partial<Pick<StrikePart, "kind" | "hit" | "critical">>) => {
  const damage = overrides.damage ?? 1234
  return event({
    type: "attack",
    attacker: "Player",
    target: (overrides.attacker ?? "Player") === "Player" ? "Monster" : "Player",
    parts: [
      {
        kind,
        damageType: kind,
        hit,
        critical,
        resisted: false,
        damage: hit ? damage : 0,
        trueDamage: 0,
      },
    ],
    damage,
    elementMultiplier: 1,
    targetHealthPointsAfter: 5,
    targetManaPointsLoss: 0,
    stunned: false,
    skillId: null,
    nextHit: false,
    ...overrides,
  })
}

const skill = (overrides: Partial<SkillEvent>) =>
  event({
    type: "skill",
    caster: "Player",
    skillId: "burst",
    skillName: "爆氣",
    role: "Support",
    level: 1,
    manaPointsAfter: 3,
    heal: 0,
    damage: 0,
    opponentHealthPointsAfter: null,
    healthPointsCost: 0,
    manaPointsCost: 0,
    moneyCost: 0,
    opponentManaPointsLoss: 0,
    manaPointsGain: 0,
    lasting: false,
    trueDamage: false,
    triggered: false,
    triggerKind: null,
    opponent: null,
    silenceRounds: 0,
    critical: false,
    layers: null,
    slot: null,
    cooldownRounds: null,
    cooldownReductions: [],
    ...overrides,
  })

const growth = (overrides: Partial<BaseStats> = {}): BaseStats => ({
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  ...overrides,
})

type Line = [string, LogLineKind]

const cases: [string, PlaybackItem, Line[]][] = [
  ["encounter", encounter(), [["遭遇 史萊姆！", "normal"]]],
  ["round", event({ type: "round", round: 3, skillCooldowns: [] }), []],
  ["player physical hit", attack({}), [["你攻擊史萊姆，造成 1,234 點傷害。", "normal"]]],
  [
    "player magic hit",
    attack({ kind: "Magic", damage: 88 }),
    [["你施放魔法，史萊姆受到 88 點傷害。", "normal"]],
  ],
  [
    "player critical",
    attack({ critical: true, damage: 120 }),
    [["暴擊！你攻擊史萊姆，造成 120 點傷害！", "trigger"]],
  ],
  [
    "player magic critical",
    attack({ kind: "Magic", critical: true, damage: 88 }),
    [["暴擊！你施放魔法，史萊姆受到 88 點傷害！", "trigger"]],
  ],
  ["player miss", attack({ hit: false, damage: 0 }), [["你的攻擊落空了。", "muted"]]],
  [
    "monster hit",
    attack({ attacker: "Monster", damage: 7 }),
    [["史萊姆攻擊，你受到 7 點傷害。", "normal"]],
  ],
  [
    "monster critical",
    attack({ attacker: "Monster", critical: true, damage: 45 }),
    [["史萊姆暴擊！你受到 45 點傷害！", "normal"]],
  ],
  [
    "monster magic critical",
    attack({ attacker: "Monster", kind: "Magic", critical: true, damage: 1900 }),
    [["史萊姆暴擊！你受到 1,900 點傷害！", "normal"]],
  ],
  [
    "monster miss",
    attack({ attacker: "Monster", hit: false, damage: 0 }),
    [["史萊姆的攻擊落空了。", "normal"]],
  ],
  ["player skill cast", skill({}), [["你施展了爆氣！", "trigger"]]],
  // 規格 adventure-screen「A heal triggered by a hit」：觸發的事件只寫結果，沒有施展與消耗
  [
    "player triggered heal",
    skill({ triggered: true, heal: 150, manaPointsCost: 5 }),
    [["回復了 150 點 HP。", "normal"]],
  ],
  // 規格 adventure-screen「A monster's triggered damage」
  [
    "monster triggered damage",
    skill({ caster: "Monster", triggered: true, damage: 80, trueDamage: true }),
    [["你受到 80 點傷害。", "normal"]],
  ],
  [
    "player heal skill",
    skill({ skillId: "heal", skillName: "治癒", heal: 1234 }),
    [
      ["你施展了治癒！", "trigger"],
      ["回復了 1,234 點 HP。", "normal"],
    ],
  ],
  [
    "player damaging skill",
    skill({ skillId: "poison", skillName: "施毒", damage: 50, opponentHealthPointsAfter: 10 }),
    [
      ["你施展了施毒！", "trigger"],
      ["史萊姆受到 50 點傷害。", "normal"],
    ],
  ],
  [
    "player skill with costs",
    skill({ skillName: "滅世", healthPointsCost: 450, manaPointsCost: 5 }),
    [
      ["你施展了滅世！", "trigger"],
      ["消耗了 HP 450、SP 5。", "muted"],
    ],
  ],
  [
    "lasting skill damage",
    skill({
      skillId: "poison",
      skillName: "施毒",
      damage: 50,
      opponentHealthPointsAfter: 10,
      lasting: true,
    }),
    [["施毒持續作用，史萊姆受到 50 點傷害。", "normal"]],
  ],
  [
    "player skill draining monster sp",
    skill({ skillId: "burn-mana", skillName: "燃燒魔力", opponentManaPointsLoss: 20 }),
    [
      ["你施展了燃燒魔力！", "trigger"],
      ["史萊姆失去 20 點 SP。", "normal"],
    ],
  ],
  [
    "player skill restoring sp",
    skill({ skillId: "mana-absorb", skillName: "魔力吸收", manaPointsGain: 10 }),
    [
      ["你施展了魔力吸收！", "trigger"],
      ["回復了 10 點 SP。", "normal"],
    ],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines cast with no amounts",
    skill({ caster: "Monster" }),
    [["史萊姆施展了爆氣！", "trigger"]],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines heal",
    skill({ caster: "Monster", skillName: "治癒術", heal: 50 }),
    [
      ["史萊姆施展了治癒術！", "trigger"],
      ["史萊姆回復了 50 點 HP。", "normal"],
    ],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines sp gain",
    skill({ caster: "Monster", skillName: "魔力吸收", manaPointsGain: 30 }),
    [
      ["史萊姆施展了魔力吸收！", "trigger"],
      ["史萊姆回復了 30 點 SP。", "normal"],
    ],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines damage",
    skill({ caster: "Monster", skillName: "星芒", damage: 120, opponentHealthPointsAfter: 700 }),
    [
      ["史萊姆施展了星芒！", "trigger"],
      ["你受到 120 點傷害。", "normal"],
    ],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines opponent sp loss",
    skill({ caster: "Monster", skillName: "燃燒魔力", opponentManaPointsLoss: 40 }),
    [
      ["史萊姆施展了燃燒魔力！", "trigger"],
      ["你失去 40 點 SP。", "normal"],
    ],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines lasting",
    skill({
      caster: "Monster",
      skillName: "施毒",
      lasting: true,
      damage: 25,
      opponentHealthPointsAfter: 700,
    }),
    [["施毒持續作用，你受到 25 點傷害。", "normal"]],
  ],
  [
    "describeSkill_MonsterCaster_WritesExpectedLines costs are not written",
    skill({ caster: "Monster", manaPointsCost: 4, healthPointsCost: 10 }),
    [["史萊姆施展了爆氣！", "trigger"]],
  ],
  // 規格 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」的例子表
  [
    "player lasting heal",
    skill({ skillId: "skill-707", skillName: "祝福之曲", lasting: true, heal: 30 }),
    [["祝福之曲持續作用，你回復 30 點 HP。", "normal"]],
  ],
  [
    "player lasting sp gain",
    skill({ skillName: "冥想", lasting: true, manaPointsGain: 12 }),
    [["冥想持續作用，你回復 12 點 SP。", "normal"]],
  ],
  [
    "monster lasting heal",
    skill({ caster: "Monster", skillName: "再生", lasting: true, heal: 30 }),
    [["再生持續作用，史萊姆回復 30 點 HP。", "normal"]],
  ],
  [
    "player lasting damage stays",
    skill({ skillName: "施毒", lasting: true, damage: 25, opponentHealthPointsAfter: 10 }),
    [["施毒持續作用，史萊姆受到 25 點傷害。", "normal"]],
  ],
  [
    "player follow-up",
    skill({ skillId: "skill-708", skillName: "迴響", triggered: true, triggerKind: "FollowUp" }),
    [["迴響追擊！", "trigger"]],
  ],
  [
    "monster follow-up",
    skill({ caster: "Monster", skillName: "回音", triggered: true, triggerKind: "FollowUp" }),
    [["史萊姆的回音追擊！", "trigger"]],
  ],
  [
    "player endured",
    skill({ skillId: "skill-601", skillName: "不屈", triggered: true, triggerKind: "Endured" }),
    [["你以不屈撐住了，剩下 1 點 HP。", "trigger"]],
  ],
  [
    "monster endured",
    skill({ caster: "Monster", skillName: "死撐", triggered: true, triggerKind: "Endured" }),
    [["史萊姆以死撐撐住了。", "trigger"]],
  ],
  [
    "player reflected",
    skill({ skillName: "反擊", triggered: true, triggerKind: "Reflected", damage: 45 }),
    [["反擊反射，史萊姆受到 45 點傷害。", "normal"]],
  ],
  [
    "player reflected with heal",
    skill({ skillName: "反擊", triggered: true, triggerKind: "Reflected", damage: 45, heal: 30 }),
    [["反擊反射，史萊姆受到 45 點傷害，你回復 30 點 HP。", "normal"]],
  ],
  [
    "monster reflected",
    skill({
      caster: "Monster",
      skillName: "反擊",
      triggered: true,
      triggerKind: "Reflected",
      damage: 45,
    }),
    [["史萊姆的反擊反射，你受到 45 點傷害。", "normal"]],
  ],
  [
    "monster reflected with heal",
    skill({
      caster: "Monster",
      skillName: "反擊",
      triggered: true,
      triggerKind: "Reflected",
      damage: 45,
      heal: 30,
    }),
    [["史萊姆的反擊反射，你受到 45 點傷害，史萊姆回復 30 點 HP。", "normal"]],
  ],
  [
    "player executed",
    skill({ skillName: "致命暗殺", triggered: true, triggerKind: "Executed", damage: 140 }),
    [["致命暗殺直取要害，史萊姆受到 140 點傷害。", "normal"]],
  ],
  [
    "monster executed",
    skill({
      caster: "Monster",
      skillName: "斷喉",
      triggered: true,
      triggerKind: "Executed",
      damage: 140,
    }),
    [["史萊姆的斷喉直取要害，你受到 140 點傷害。", "normal"]],
  ],
  [
    "player rescued",
    skill({ skillName: "神恩", triggered: true, triggerKind: "Rescued", heal: 400 }),
    [["神恩發動，你回復 400 點 HP。", "normal"]],
  ],
  [
    "monster rescued",
    skill({
      caster: "Monster",
      skillName: "神恩",
      triggered: true,
      triggerKind: "Rescued",
      heal: 400,
    }),
    [["史萊姆的神恩發動，史萊姆回復 400 點 HP。", "normal"]],
  ],
  [
    "player amplified",
    skill({ skillName: "安可", triggered: true, triggerKind: "Amplified" }),
    [["安可！這次的增益效果提高了。", "trigger"]],
  ],
  [
    "monster amplified",
    skill({ caster: "Monster", skillName: "安可", triggered: true, triggerKind: "Amplified" }),
    [["史萊姆的安可！這次的增益效果提高了。", "trigger"]],
  ],
  [
    "player delayed",
    skill({ skillName: "隕星", triggered: true, triggerKind: "Delayed" }),
    [["隕星落下！", "trigger"]],
  ],
  [
    "monster delayed",
    skill({ caster: "Monster", skillName: "隕星", triggered: true, triggerKind: "Delayed" }),
    [["史萊姆的隕星落下！", "trigger"]],
  ],
  [
    "player pet revived",
    skill({ skillName: "不離不棄", triggered: true, triggerKind: "PetRevived" }),
    [["不離不棄！", "trigger"]],
  ],
  [
    "describeAttack_StunnedPlayer_WritesMutedLine",
    attack({ hit: false, damage: 0, stunned: true }),
    [["你暈眩中，無法行動。", "muted"]],
  ],
  [
    "monster stunned",
    attack({ attacker: "Monster", hit: false, damage: 0, stunned: true }),
    [["史萊姆暈眩中，無法行動。", "muted"]],
  ],
  ["multi-hit strike", attack({ damage: 40 }), [["你攻擊史萊姆，造成 40 點傷害。", "normal"]]],
  ["monster defeated", event({ type: "defeat", loser: "Monster" }), [["史萊姆倒下了。", "normal"]]],
  ["player defeated", event({ type: "defeat", loser: "Player" }), [["你倒下了……", "muted"]]],
  [
    "timeout",
    event({ type: "timeout", rounds: 100, damageDealt: 40 }),
    [["戰鬥陷入膠著，雙方收手。", "muted"]],
  ],
  [
    "reward",
    event({ type: "reward", experience: 12000, money: 3, drops: [] }),
    [["獲得經驗 12,000、金錢 3。", "drop"]],
  ],
  [
    "reward with drops",
    event({
      type: "reward",
      experience: 10,
      money: 2,
      drops: [
        { itemId: "iron-ore", name: "鐵礦石", quantity: 2, discarded: false },
        { itemId: "beast-hide", name: "野獸毛皮", quantity: 1, discarded: true },
      ],
    }),
    [
      ["獲得經驗 10、金錢 2。", "drop"],
      ["獲得 鐵礦石 ×2", "drop"],
      ["背包已滿，野獸毛皮被丟棄了。", "muted"],
    ],
  ],
  // 規格 region-eggs：地區蛋照一般掉落顯示
  [
    "reward with a region egg",
    event({
      type: "reward",
      experience: 10,
      money: 2,
      drops: [{ itemId: "region-egg-1", name: "中央平原的蛋", quantity: 1, discarded: false }],
    }),
    [
      ["獲得經驗 10、金錢 2。", "drop"],
      ["獲得 中央平原的蛋 ×1", "drop"],
    ],
  ],
  [
    "reward with an empty drop list",
    event({ type: "reward", experience: 10, money: 2, drops: [] }),
    [["獲得經驗 10、金錢 2。", "drop"]],
  ],
  [
    "potion",
    event({
      type: "potion",
      itemId: "small-potion",
      name: "小藥水",
      healthPoints: 50,
      manaPoints: 25,
      remaining: 8,
    }),
    [["使用了小藥水，恢復 50 HP／25 SP。", "normal"]],
  ],
  [
    "free rest",
    event({ type: "rest", cost: 0, experiencePenalty: false, waitSeconds: 15, defeated: false }),
    [["你在旅館休息，恢復了體力。", "muted"]],
  ],
  [
    "paid rest",
    event({ type: "rest", cost: 2100, experiencePenalty: false, waitSeconds: 15, defeated: false }),
    [
      ["你在旅館休息，恢復了體力。", "muted"],
      ["付了 2,100 金錢住宿。", "muted"],
    ],
  ],
  [
    "rest with exp penalty",
    event({ type: "rest", cost: 0, experiencePenalty: true, waitSeconds: 15, defeated: false }),
    [
      ["你在旅館休息，恢復了體力。", "muted"],
      ["付不起住宿費，經驗減少了。", "muted"],
    ],
  ],
  [
    "summary",
    {
      kind: "summary",
      fights: 1500,
      wins: 1498,
      experience: 20000,
      money: 4,
      levels: 2,
      missionKills: 0,
    },
    [["離開期間戰鬥 1,500 場（勝 1,498）、獲得經驗 20,000、金錢 4，升了 2 級。", "drop"]],
  ],
  // 規格 A short time away
  [
    "summary of a short time away",
    {
      kind: "summary",
      fights: 30,
      wins: 28,
      experience: 4200,
      money: 1350,
      levels: 0,
      missionKills: 0,
    },
    [["離開期間戰鬥 30 場（勝 28）、獲得經驗 4,200、金錢 1,350。", "drop"]],
  ],
  // 規格 Optional parts
  [
    "summary with every optional part",
    {
      kind: "summary",
      fights: 120,
      wins: 118,
      experience: 20000,
      money: 6000,
      levels: 2,
      missionKills: 12,
    },
    [
      [
        "離開期間戰鬥 120 場（勝 118）、獲得經驗 20,000、金錢 6,000，任務進度 +12，升了 2 級。",
        "drop",
      ],
    ],
  ],
  [
    "summary mentions mission progress",
    {
      kind: "summary",
      fights: 12,
      wins: 10,
      experience: 300,
      money: 0,
      levels: 1,
      missionKills: 3,
    },
    [["離開期間戰鬥 12 場（勝 10）、獲得經驗 300、金錢 0，任務進度 +3，升了 1 級。", "drop"]],
  ],
  [
    "describes mission progress with the monster name",
    event({
      type: "mission",
      missionId: "m1",
      title: "清除雪精",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 2,
      required: 3,
      requiresDelivery: false,
      skillTooLow: false,
      completed: false,
    }),
    [["任務進度：史萊姆 2/3", "drop"]],
  ],
  [
    "adds a completion line when the target is met",
    event({
      type: "mission",
      missionId: "m1",
      title: "清除雪精",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: false,
      skillTooLow: false,
      completed: true,
    }),
    [
      ["任務進度：史萊姆 3/3", "drop"],
      ["任務「清除雪精」的目標已達成，回任務頁回報。", "trigger"],
    ],
  ],
  [
    "shows an NPC with its message",
    event({ type: "npc", monsterId: "monster-265", name: "倫魯", message: "我是倫魯" }),
    [["遇到 倫魯：「我是倫魯」", "normal"]],
  ],
  [
    "shows an NPC without a message",
    event({ type: "npc", monsterId: "monster-275", name: "探險者", message: null }),
    [["遇到 探險者", "normal"]],
  ],
  [
    "adds no completion line while another target is not full",
    event({
      type: "mission",
      missionId: "m3",
      title: "冒牌傳說",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: false,
      skillTooLow: false,
      completed: false,
    }),
    [["任務進度：史萊姆 3/3", "drop"]],
  ],
  // 解放任務在地圖上完成，不叫玩家去任務頁
  [
    "does not send a liberation to the mission page",
    event({
      type: "mission",
      missionId: "liberation:central",
      title: "解放中央大陸・2 星",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 30,
      required: 30,
      requiresDelivery: false,
      skillTooLow: false,
      completed: true,
    }),
    [
      ["任務進度：史萊姆 30/30", "drop"],
      ["任務「解放中央大陸・2 星」的目標已達成。", "trigger"],
    ],
  ],
  [
    "says only the kill targets are met when a liberation needs a delivery",
    event({
      type: "mission",
      missionId: "liberation:central",
      title: "解放中央大陸・2 星",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 30,
      required: 30,
      requiresDelivery: true,
      skillTooLow: false,
      completed: true,
    }),
    [
      ["任務進度：史萊姆 30/30", "drop"],
      ["任務「解放中央大陸・2 星」的擊殺目標已達成。", "trigger"],
    ],
  ],
  [
    "tells a mixed mission to deliver before reporting",
    event({
      type: "mission",
      missionId: "m2",
      title: "幽靈船長的寶藏",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: true,
      skillTooLow: false,
      completed: true,
    }),
    [
      ["任務進度：史萊姆 3/3", "drop"],
      ["任務「幽靈船長的寶藏」的擊殺目標已達成，交付後回任務頁回報。", "trigger"],
    ],
  ],
  [
    "tells a mission whose skill is too low to raise it before reporting",
    event({
      type: "mission",
      missionId: "m3",
      title: "血之試煉",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: false,
      skillTooLow: true,
      completed: true,
    }),
    [
      ["任務進度：史萊姆 3/3", "drop"],
      ["任務「血之試煉」的擊殺目標已達成，技能等級達到要求後回任務頁回報。", "trigger"],
    ],
  ],
  [
    "names both conditions when delivery and skill are still needed",
    event({
      type: "mission",
      missionId: "m4",
      title: "血之試煉",
      monsterId: "slime",
      monsterName: "史萊姆",
      progress: 3,
      required: 3,
      requiresDelivery: true,
      skillTooLow: true,
      completed: true,
    }),
    [
      ["任務進度：史萊姆 3/3", "drop"],
      ["任務「血之試煉」的擊殺目標已達成，交付且技能等級達到要求後回任務頁回報。", "trigger"],
    ],
  ],
  [
    "summary without level ups",
    {
      kind: "summary",
      fights: 12,
      wins: 10,
      experience: 300,
      money: 40,
      levels: 0,
      missionKills: 0,
    },
    [["離開期間戰鬥 12 場（勝 10）、獲得經驗 300、金錢 40。", "drop"]],
  ],
]

// WOG end_date「{角色名} 逃跑成功」
test("describePlaybackItem_EscapeNamesThePlayer", () => {
  expect(describePlaybackItem(event({ type: "escape" }), "史萊姆", "青衣")).toEqual([
    { text: "青衣 逃跑成功。", kind: "muted" },
  ])
})

// 規格「A missed physical part beside a resisted magic part」「The hero resists magic」：
// 舞台那一行標成魔法抵抗，戰報在傷害那句後面多一句灰字
test("ResistedMagicPart_IsMarkedAndLogged", () => {
  const resisted = (attacker: "Player" | "Monster", damage: number): AttackEvent => ({
    type: "attack",
    atSeconds: 0,
    attacker,
    target: attacker === "Player" ? "Monster" : "Player",
    parts: [
      {
        kind: "Magic",
        damageType: "Magic",
        hit: true,
        critical: false,
        resisted: true,
        damage,
        trueDamage: 0,
      },
    ],
    damage,
    elementMultiplier: 1,
    targetHealthPointsAfter: 5,
    targetManaPointsLoss: 0,
    stunned: false,
    skillId: null,
    nextHit: false,
  })
  const onMonster = resisted("Player", 321)
  const onHero = resisted("Monster", 58)

  expect(stageCuesFor(onMonster, "Physical")[1]).toMatchObject({
    target: "monster",
    lines: [{ kind: "Magic", damage: 321, resisted: true }],
  })
  expect(stageCuesFor(onHero, "Physical")[1]).toMatchObject({
    target: "hero",
    lines: [{ kind: "Magic", damage: 58, resisted: true }],
  })
  expect(describePlaybackItem({ kind: "event", event: onMonster }, "史萊姆")).toEqual([
    { text: "你施放魔法，史萊姆受到 321 點傷害。", kind: "normal" },
    { text: "史萊姆抵抗了魔法，傷害減半。", kind: "muted" },
  ])
  expect(describePlaybackItem({ kind: "event", event: onHero }, "史萊姆")).toEqual([
    { text: "史萊姆攻擊，你受到 58 點傷害。", kind: "normal" },
    { text: "你抵抗了魔法，傷害減半。", kind: "muted" },
  ])
})

describe("describePlaybackItem", () => {
  test.each(cases)("%s", (_name, item, lines) => {
    expect(describePlaybackItem(item, "史萊姆")).toEqual(
      lines.map(([text, kind]) => ({ text, kind })),
    )
  })

  test("describePlaybackItem_UsesTheNameOnTheEncounter", () => {
    const item = encounter({ monsterId: "monster-1", monsterName: "神秘怪" })
    expect(describePlaybackItem(item, null)).toEqual([{ text: "遭遇 神秘怪！", kind: "normal" }])
  })
})

const mercenaryReport = (overrides: Partial<MercenaryReport> = {}): MercenaryReport => ({
  name: "阿福",
  fights: 2,
  wins: 1,
  experience: 1300,
  money: 45,
  levelsGained: 0,
  remaining: 95,
  dismissed: false,
  recent: [
    {
      at: new Date("2026-10-21T00:00:00Z"),
      monsterId: "slime",
      monsterName: "史萊姆",
      won: true,
      experience: 1300,
      money: 45,
    },
    {
      at: new Date("2026-10-21T00:01:40Z"),
      monsterId: "wolf",
      monsterName: "寒狼",
      won: false,
      experience: 0,
      money: 0,
    },
  ],
  ...overrides,
})

describe("describeMercenaryReport", () => {
  test("describeMercenaryReport_ListsEachFight_WhenFiveOrFewer", () => {
    expect(describeMercenaryReport(mercenaryReport())).toEqual([
      { text: "【傭兵】阿福 戰勝 史萊姆，獲得金錢 45，經驗值 1,300", kind: "muted" },
      { text: "【傭兵】阿福 戰敗 寒狼", kind: "muted" },
    ])
  })

  test("describeMercenaryReport_SummarisesMoreThanFiveFights", () => {
    expect(
      describeMercenaryReport(
        mercenaryReport({ fights: 6, wins: 4, experience: 5000, money: 120 }),
      ),
    ).toEqual([
      {
        text: "【傭兵】阿福 離開期間戰鬥 6 場（勝 4），獲得金錢 120，經驗值 5,000",
        kind: "muted",
      },
    ])
  })

  test("describeMercenaryReport_EndsWithDismissal_WhenFightsRunOut", () => {
    const lines = describeMercenaryReport(
      mercenaryReport({
        fights: 1,
        wins: 0,
        remaining: 0,
        dismissed: true,
        recent: [mercenaryReport().recent[1]],
      }),
    )
    expect(lines).toEqual([
      { text: "【傭兵】阿福 戰敗 寒狼", kind: "muted" },
      { text: "【傭兵】阿福 戰鬥次數已滿，自動解除僱用", kind: "muted" },
    ])
  })

  test("describePlaybackItem_DescribesMercenaryItems", () => {
    expect(describePlaybackItem({ kind: "mercenary", report: mercenaryReport() }, null)).toEqual(
      describeMercenaryReport(mercenaryReport()),
    )
  })
})

describe("logLinesForTab", () => {
  const lines = [
    { id: 3, text: "暴擊！你攻擊史萊姆，造成 142 點傷害！", kind: "trigger" as const },
    { id: 2, text: "獲得 鐵礦石 ×1", kind: "drop" as const },
    { id: 1, text: "你攻擊史萊姆，造成 74 點傷害。", kind: "normal" as const },
    { id: 0, text: "背包已滿，香菇被丟棄了。", kind: "muted" as const },
  ]

  test("logLinesForTab_FiltersByKindAndKeepsTheOrder", () => {
    expect(logLinesForTab(lines, "all")).toEqual(lines)
    expect(logLinesForTab(lines, "drop").map((line) => line.id)).toEqual([2])
    expect(logLinesForTab(lines, "trigger").map((line) => line.id)).toEqual([3])
  })

  // 規格「The level-up tab」：升級是自己的種類，只在「升級」與「全部」
  test("logLinesForTab_LevelUpsHaveTheirOwnTab", () => {
    const rows = {
      level: "升級！Lv 9",
      growth: [],
      proficiency: null,
      proficiencyLevel: null,
      mastered: false,
    }
    const withLevelUp = [...lines, { id: 4, kind: "level" as const, level: rows }]

    expect(logLinesForTab(withLevelUp, "level").map((line) => line.id)).toEqual([4])
    expect(logLinesForTab(withLevelUp, "trigger").map((line) => line.id)).toEqual([3])
    expect(logLinesForTab(withLevelUp, "all")).toHaveLength(5)
  })
})

// 規格 adventure-screen 例子「level-up entries」：同一場的升級事件合成一筆，成長是各事件的合計；戰士的奧義是不屈
describe("levelUpRows", () => {
  type Battle = {
    from: number
    to: number
    health: number
    mana: number
    stats: BaseStats
    // 每一級實際加到的熟練度；一個數字時每一級都一樣
    proficiencies: number | readonly number[]
    startLevel: number
    // 第幾個事件（從 0 起）跨到哪個熟練度等級
    crossings?: Readonly<Record<number, number>>
    // 奧義名稱只在練滿的那一個事件
    mastery?: { at: number; name: string }
  }

  // 照 API 的樣子：第一個事件帶全部成長、其他事件成長為 0；熟練度等級只在跨級的那個事件 before ≠ after
  const battle = ({
    from,
    to,
    health,
    mana,
    stats,
    proficiencies,
    startLevel,
    crossings = {},
    mastery,
  }: Battle) => {
    let level = startLevel
    return Array.from({ length: to - from }, (_, index): LevelUpEvent => {
      const before = level
      level = crossings[index] ?? level
      return {
        type: "levelUp",
        atSeconds: 3,
        newLevel: from + index + 1,
        growth: index === 0 ? stats : growth(),
        maxHealthPointsGrowth: index === 0 ? health : 0,
        maxManaPointsGrowth: index === 0 ? mana : 0,
        proficiency: typeof proficiencies === "number" ? proficiencies : proficiencies[index],
        jobName: "戰士",
        proficiencyLevelBefore: before,
        proficiencyLevelAfter: level,
        masterySkillName: mastery?.at === index ? mastery.name : null,
      }
    })
  }

  test.each([
    [
      "一級、加 400",
      battle({
        from: 9,
        to: 10,
        health: 44,
        mana: 8,
        stats: growth({ strength: 2, intelligence: 1, agility: 1 }),
        proficiencies: 400,
        startLevel: 0,
      }),
      {
        level: "升級！Lv 10",
        growth: [
          ["HP+44", "SP+8"],
          ["力量+2", "智力+1", "敏捷+1"],
        ],
        proficiency: "熟練度 +400",
        proficiencyLevel: null,
        mastered: false,
      },
    ],
    [
      "一級、密藥加成 600",
      battle({
        from: 9,
        to: 10,
        health: 44,
        mana: 8,
        stats: growth({ strength: 2, intelligence: 1, agility: 1 }),
        proficiencies: 600,
        startLevel: 0,
      }),
      {
        level: "升級！Lv 10",
        growth: [
          ["HP+44", "SP+8"],
          ["力量+2", "智力+1", "敏捷+1"],
        ],
        proficiency: "熟練度 +600",
        proficiencyLevel: null,
        mastered: false,
      },
    ],
    [
      "Lv 3 → 15、熟練度在第 7 級跨一級",
      battle({
        from: 3,
        to: 15,
        health: 504,
        mana: 96,
        stats: growth({ strength: 24, intelligence: 3, agility: 12, spirit: 4 }),
        proficiencies: 400,
        startLevel: 1,
        crossings: { 6: 2 },
      }),
      {
        level: "升級！Lv 3 → 15",
        growth: [
          ["HP+504", "SP+96"],
          ["力量+24", "智力+3", "敏捷+12", "精神+4"],
        ],
        proficiency: "熟練度 +4,800",
        proficiencyLevel: "戰士熟練度 Lv 1 → Lv 2",
        mastered: false,
      },
    ],
    [
      "最後一級練滿、習得奧義",
      battle({
        from: 158,
        to: 163,
        health: 305,
        mana: 46,
        stats: growth({ strength: 15, intelligence: 3, agility: 6, spirit: 5 }),
        proficiencies: 400,
        startLevel: 4,
        crossings: { 4: 5 },
        mastery: { at: 4, name: "不屈" },
      }),
      {
        level: "升級！Lv 158 → 163",
        growth: [
          ["HP+305", "SP+46"],
          ["力量+15", "智力+3", "敏捷+6", "精神+5"],
        ],
        proficiency: "熟練度 +2,000",
        proficiencyLevel: "戰士熟練度 Lv 4 → Max，習得奧義「不屈」",
        mastered: true,
      },
    ],
    [
      // game-api-contract「A level-up event that completes the job」：練滿在第一個事件，後面的事件 0、5 → 5、沒有奧義名稱
      "第一級練滿、後面的級熟練度 0",
      battle({
        from: 9,
        to: 12,
        health: 120,
        mana: 24,
        stats: growth({ strength: 6, agility: 3 }),
        proficiencies: [200, 0, 0],
        startLevel: 4,
        crossings: { 0: 5 },
        mastery: { at: 0, name: "不屈" },
      }),
      {
        level: "升級！Lv 9 → 12",
        growth: [
          ["HP+120", "SP+24"],
          ["力量+6", "敏捷+3"],
        ],
        proficiency: "熟練度 +200",
        proficiencyLevel: "戰士熟練度 Lv 4 → Max，習得奧義「不屈」",
        mastered: true,
      },
    ],
    [
      "已練滿、熟練度 0",
      battle({
        from: 163,
        to: 165,
        health: 122,
        mana: 18,
        stats: growth({ strength: 6, intelligence: 1, agility: 2, spirit: 2 }),
        proficiencies: 0,
        startLevel: 5,
      }),
      {
        level: "升級！Lv 163 → 165",
        growth: [
          ["HP+122", "SP+18"],
          ["力量+6", "智力+1", "敏捷+2", "精神+2"],
        ],
        proficiency: null,
        proficiencyLevel: null,
        mastered: false,
      },
    ],
    [
      "沒有成長",
      battle({
        from: 1,
        to: 2,
        health: 0,
        mana: 0,
        stats: growth(),
        proficiencies: 400,
        startLevel: 0,
      }),
      {
        level: "升級！Lv 2",
        growth: [],
        proficiency: "熟練度 +400",
        proficiencyLevel: null,
        mastered: false,
      },
    ],
  ])("%s", (_name, events, expected) => {
    expect(levelUpRows(events)).toEqual(expected)
  })

  // 練滿但職業沒有奧義：只寫 Max
  test("練滿沒有奧義只寫Max", () => {
    const events = battle({
      from: 9,
      to: 10,
      health: 0,
      mana: 0,
      stats: growth(),
      proficiencies: 200,
      startLevel: 4,
      crossings: { 0: 5 },
    })

    expect(levelUpRows(events)).toMatchObject({
      proficiencyLevel: "戰士熟練度 Lv 4 → Max",
      mastered: true,
    })
  })
})

// 不同場的升級各自一格：經由播放的分組，第一場連升兩級、第二場升一級
test("兩場各自升級是兩筆", () => {
  const levelUpEvent = (atSeconds: number, newLevel: number): LevelUpEvent => ({
    type: "levelUp",
    atSeconds,
    newLevel,
    growth: growth({ strength: 1 }),
    maxHealthPointsGrowth: 0,
    maxManaPointsGrowth: 0,
    proficiency: 400,
    jobName: "戰士",
    proficiencyLevelBefore: 0,
    proficiencyLevelAfter: 0,
    masterySkillName: null,
  })
  const encounterEvent = (atSeconds: number): BattleEvent => ({
    type: "encounter",
    atSeconds,
    monsterId: "monster-1",
    monsterName: "史萊姆",
    monsterLevel: 2,
    monsterHealthPoints: 120,
    monsterMaxHealthPoints: 120,
    playerHealthPoints: 300,
    playerMaxHealthPoints: 300,
    playerManaPoints: 50,
    playerMaxManaPoints: 50,
    petName: null,
    petMonsterId: null,
    petLevel: null,
    petMaxHealthPoints: null,
    petOnField: null,
    monsterElement: 0,
    petElement: null,
  })
  const playback = new BattlePlayback(makeCharacter({ level: 3 }))
  playback.enqueue(
    AdvanceVo.create({
      events: [
        encounterEvent(0),
        levelUpEvent(1, 4),
        levelUpEvent(1, 5),
        encounterEvent(5),
        levelUpEvent(6, 6),
      ],
      summary: makeSummary(),
      eventsCoverAll: true,
      character: makeCharacter({ level: 6 }),
      mercenary: null,
      waitSecondsLeft: 0,
      waitEvent: null,
      levelUp: null,
      areaStars: oneStar,
      activeMissions: [],
    }),
    0,
  )

  const levels = playback
    .takeDue(10_000)
    .flatMap((item) => describePlaybackItem(item, null))
    .flatMap((entry) => (entry.kind === "level" ? [entry.level.level] : []))

  expect(levels).toEqual(["升級！Lv 3 → 5", "升級！Lv 6"])
})

// 同一場連升多級：播放項目是一筆，戰報也是一格
test("連升多級是一筆", () => {
  const levelUpEvent = (newLevel: number): LevelUpEvent => ({
    type: "levelUp",
    atSeconds: 0,
    newLevel,
    growth: growth({ strength: 2 }),
    maxHealthPointsGrowth: 40,
    maxManaPointsGrowth: 8,
    proficiency: 400,
    jobName: "戰士",
    proficiencyLevelBefore: 0,
    proficiencyLevelAfter: 0,
    masterySkillName: null,
  })

  const entries = describePlaybackItem(
    { kind: "levelUp", events: [levelUpEvent(4), levelUpEvent(5), levelUpEvent(6)] },
    null,
  )

  expect(entries).toEqual([
    {
      kind: "level",
      level: {
        level: "升級！Lv 3 → 6",
        growth: [["HP+120", "SP+24"], ["力量+6"]],
        proficiency: "熟練度 +1,200",
        proficiencyLevel: null,
        mastered: false,
      },
    },
  ])
})

// 規格 adventure-screen「The follow-up hit is written as a hit」：先寫追擊，再照普通攻擊寫那一下
test("describePlaybackItem_WritesTheFollowUpBeforeItsHit", () => {
  const followUp = skill({ skillName: "迴響", triggered: true, triggerKind: "FollowUp" })
  const hit = attack({ damage: 30 })

  expect([followUp, hit].flatMap((item) => describePlaybackItem(item, "史萊姆"))).toEqual([
    { text: "迴響追擊！", kind: "trigger" },
    { text: "你攻擊史萊姆，造成 30 點傷害。", kind: "normal" },
  ])
})

// 規格 adventure-screen「An execution that ends the fight」：斬殺打倒怪物時先寫斬殺，再照致命一擊之後一樣結束
test("describePlaybackItem_WritesALethalExecutionBeforeTheDefeat", () => {
  const executed = skill({
    skillName: "致命暗殺",
    triggered: true,
    triggerKind: "Executed",
    damage: 140,
    opponentHealthPointsAfter: 0,
  })

  expect(
    [executed, event({ type: "defeat", loser: "Monster" })].flatMap((item) =>
      describePlaybackItem(item, "史萊姆"),
    ),
  ).toEqual([
    { text: "致命暗殺直取要害，史萊姆受到 140 點傷害。", kind: "normal" },
    { text: "史萊姆倒下了。", kind: "normal" },
  ])
})

// 規格 adventure-screen「Battle log lines for layered and critical damage over time」的「The lines are written」：
// 層數寫在「持續作用」後面，暴擊接在逗號後；主角與寵物暴擊的一跳是強調的條目，怪物的不是
test.each([
  [{ damage: 40, layers: 2 }, "施毒持續作用（2 層），史萊姆受到 40 點傷害。", "normal"],
  [{ damage: 60, critical: true }, "施毒持續作用，暴擊！史萊姆受到 60 點傷害。", "trigger"],
  [
    { damage: 60, layers: 2, critical: true },
    "施毒持續作用（2 層），暴擊！史萊姆受到 60 點傷害。",
    "trigger",
  ],
  [
    { caster: "Monster" as const, opponent: "Player" as const, damage: 40, layers: 3 },
    "施毒持續作用（3 層），你受到 40 點傷害。",
    "normal",
  ],
  [{ damage: 25 }, "施毒持續作用，史萊姆受到 25 點傷害。", "normal"],
  [
    { caster: "Pet" as const, damage: 60, critical: true },
    "施毒持續作用，暴擊！史萊姆受到 60 點傷害。",
    "trigger",
  ],
  [
    { caster: "Monster" as const, opponent: "Player" as const, damage: 60, critical: true },
    "施毒持續作用，暴擊！你受到 60 點傷害。",
    "normal",
  ],
] satisfies [Partial<SkillEvent>, string, LogLineKind][])(
  "LayeredAndCriticalTicks_AreWritten %#",
  (overrides, text, kind) => {
    const tick = skill({
      skillName: "施毒",
      lasting: true,
      trueDamage: true,
      opponent: "Monster",
      ...overrides,
    })

    expect(describePlaybackItem(tick, "史萊姆")).toEqual([{ text, kind }])
  },
)

// 同一條的「A critical tick that ends the fight」：暴擊的一跳打倒怪物時照樣寫那一句，接著照致命的持續傷害之後一樣結束
test("CriticalTickThatEndsTheFight_IsWrittenAndTheFightEnds", () => {
  const tick = skill({
    skillName: "施毒",
    lasting: true,
    trueDamage: true,
    opponent: "Monster",
    damage: 60,
    critical: true,
    opponentHealthPointsAfter: 0,
  })

  expect(
    [tick, event({ type: "defeat", loser: "Monster" })].flatMap((item) =>
      describePlaybackItem(item, "史萊姆"),
    ),
  ).toEqual([
    { text: "施毒持續作用，暴擊！史萊姆受到 60 點傷害。", kind: "trigger" },
    { text: "史萊姆倒下了。", kind: "normal" },
  ])
})

// 規格 adventure-screen「An amplified cast is written after the cast」：先寫施放，再寫放大
test("describePlaybackItem_WritesTheAmplifiedLineAfterTheCast", () => {
  const cast = skill({ skillName: "戰歌" })
  const amplified = skill({ skillName: "安可", triggered: true, triggerKind: "Amplified" })

  expect([cast, amplified].flatMap((item) => describePlaybackItem(item, "史萊姆"))).toEqual([
    { text: "你施展了戰歌！", kind: "trigger" },
    { text: "安可！這次的增益效果提高了。", kind: "trigger" },
  ])
})

// 規格 adventure-screen「The delayed hit is written as a hit」：回合事件之後先寫落下，再照普通攻擊的句子寫那一下
test("describePlaybackItem_WritesTheDelayedLineBeforeItsHit", () => {
  const items = [
    event({ type: "round", round: 3, skillCooldowns: [] }),
    skill({ skillName: "隕星", triggered: true, triggerKind: "Delayed" }),
    attack({ kind: "Magic", damage: 400 }),
  ]

  expect(items.flatMap((item) => describePlaybackItem(item, "史萊姆"))).toEqual([
    { text: "隕星落下！", kind: "trigger" },
    { text: "你施放魔法，史萊姆受到 400 點傷害。", kind: "normal" },
  ])
})

// 規格 adventure-screen「A delayed hit that ends the fight」：兩句都寫，接著照致命一擊之後一樣結束
test("describePlaybackItem_WritesALethalLandingBeforeTheDefeat", () => {
  const items = [
    skill({ skillName: "隕星", triggered: true, triggerKind: "Delayed" }),
    attack({ kind: "Magic", damage: 400, targetHealthPointsAfter: 0 }),
    event({ type: "defeat", loser: "Monster" }),
  ]

  expect(items.flatMap((item) => describePlaybackItem(item, "史萊姆"))).toEqual([
    { text: "隕星落下！", kind: "trigger" },
    { text: "你施放魔法，史萊姆受到 400 點傷害。", kind: "normal" },
    { text: "史萊姆倒下了。", kind: "normal" },
  ])
})

// 規格 adventure-screen「Battle log shows damage taken from SP」的「The lines by target」：改扣 SP 的量大於 0 時，那一句之後多寫失去 SP；
// 持續傷害與反射兩種技能事件也一樣，主角、怪物兩個分支都寫
describe("skill points taken lines", () => {
  const lines = (item: PlaybackItem) =>
    describePlaybackItem(item, "史萊姆", "你", "小白").map((entry) =>
      "text" in entry ? entry.text : "",
    )

  test.each<[string, PlaybackItem, string[]]>([
    [
      "an attack event on the player with targetManaPointsLoss 1,200",
      attack({ attacker: "Monster", damage: 150, targetManaPointsLoss: 1200 }),
      ["史萊姆攻擊，你受到 150 點傷害。", "你失去 1,200 點 SP。"],
    ],
    [
      "the player's attack event on 史萊姆 with targetManaPointsLoss 40",
      attack({ damage: 60, targetManaPointsLoss: 40 }),
      ["你攻擊史萊姆，造成 60 點傷害。", "史萊姆失去 40 點 SP。"],
    ],
    [
      "an attack event on the pet with targetManaPointsLoss 25",
      attack({ attacker: "Monster", target: "Pet", damage: 25, targetManaPointsLoss: 25 }),
      ["史萊姆攻擊，小白受到 25 點傷害。", "小白失去 25 點 SP。"],
    ],
    [
      "an attack event with targetManaPointsLoss 0",
      attack({ damage: 60 }),
      ["你攻擊史萊姆，造成 60 點傷害。"],
    ],
    [
      "a monster's skill event with lasting true, damage 50 and opponentManaPointsLoss 50 on the player",
      skill({
        caster: "Monster",
        skillName: "毒霧",
        lasting: true,
        damage: 50,
        opponentManaPointsLoss: 50,
        opponent: "Player",
      }),
      ["毒霧持續作用，你受到 50 點傷害。", "你失去 50 點 SP。"],
    ],
    [
      "the player's skill event with lasting true, damage 50 and opponentManaPointsLoss 50",
      skill({
        skillName: "毒霧",
        lasting: true,
        damage: 50,
        opponentManaPointsLoss: 50,
        opponent: "Monster",
      }),
      ["毒霧持續作用，史萊姆受到 50 點傷害。", "史萊姆失去 50 點 SP。"],
    ],
    [
      "the player's skill event with triggerKind Reflected, damage 30 and opponentManaPointsLoss 30",
      skill({
        skillName: "反擊",
        triggered: true,
        triggerKind: "Reflected",
        damage: 30,
        opponentManaPointsLoss: 30,
        opponent: "Monster",
      }),
      ["反擊反射，史萊姆受到 30 點傷害。", "史萊姆失去 30 點 SP。"],
    ],
    [
      "a monster's skill event with triggerKind Reflected, damage 30 and opponentManaPointsLoss 30",
      skill({
        caster: "Monster",
        skillName: "反擊",
        triggered: true,
        triggerKind: "Reflected",
        damage: 30,
        opponentManaPointsLoss: 30,
        opponent: "Player",
      }),
      ["史萊姆的反擊反射，你受到 30 點傷害。", "你失去 30 點 SP。"],
    ],
  ])("%s", (_row, item, expected) => {
    expect(lines(item)).toEqual(expected)
  })

  // 規格「A hit almost wholly taken from SP」：傷害 2、改扣 198 的一下照一般命中寫
  test("a hit almost wholly taken from SP is written as any hit", () => {
    expect(lines(attack({ attacker: "Monster", damage: 2, targetManaPointsLoss: 198 }))).toEqual([
      "史萊姆攻擊，你受到 2 點傷害。",
      "你失去 198 點 SP。",
    ])
  })
})

// 規格 adventure-screen「The player silences the monster」：沉默了才在那一招之後多寫一行
test("describePlaybackItem_WritesTheSilencedMonsterAfterThePlayersSkill", () => {
  const silencing = skill({ skillName: "葬心", damage: 40, silenceRounds: 1 })
  const notSilencing = skill({ skillName: "葬心", damage: 40, silenceRounds: 0 })

  expect(describePlaybackItem(silencing, "飛兔")).toEqual([
    { text: "你施展了葬心！", kind: "trigger" },
    { text: "飛兔受到 40 點傷害。", kind: "normal" },
    { text: "飛兔被沉默了。", kind: "muted" },
  ])
  expect(describePlaybackItem(notSilencing, "飛兔")).toEqual([
    { text: "你施展了葬心！", kind: "trigger" },
    { text: "飛兔受到 40 點傷害。", kind: "normal" },
  ])
})

// 命中後擲中的沉默是觸發事件，只寫沉默這一行
test("describePlaybackItem_TriggeredSilenceOnTheMonster_OnlySaysItIsSilenced", () => {
  expect(
    describePlaybackItem(
      skill({ skillName: "葬心", triggered: true, opponent: "Monster", silenceRounds: 2 }),
      "飛兔",
    ),
  ).toEqual([{ text: "飛兔被沉默了。", kind: "muted" }])
})

// 規格 adventure-screen「A rescue after enduring」：怪物打到主角、主角撐住，接著低血回復；先寫撐住，再寫回復
test("describePlaybackItem_WritesTheEnduringBeforeTheRescue", () => {
  const hit = attack({ attacker: "Monster", damage: 500, targetHealthPointsAfter: 1 })
  const endured = skill({ skillName: "不屈", triggered: true, triggerKind: "Endured" })
  const rescued = skill({ skillName: "神恩", triggered: true, triggerKind: "Rescued", heal: 400 })

  expect(
    [hit, endured, rescued].flatMap((item) => describePlaybackItem(item, "史萊姆")).slice(-2),
  ).toEqual([
    { text: "你以不屈撐住了，剩下 1 點 HP。", kind: "trigger" },
    { text: "神恩發動，你回復 400 點 HP。", kind: "normal" },
  ])
})

// 規格 adventure-screen「An execution the opponent endures」：先寫斬殺，再寫撐住
test("describePlaybackItem_WritesTheExecutionBeforeTheEnduring", () => {
  const executed = skill({
    skillName: "致命暗殺",
    triggered: true,
    triggerKind: "Executed",
    damage: 139,
    opponentHealthPointsAfter: 1,
  })
  const endured = skill({
    caster: "Monster",
    skillName: "死撐",
    triggered: true,
    triggerKind: "Endured",
  })

  expect([executed, endured].flatMap((item) => describePlaybackItem(item, "史萊姆"))).toEqual([
    { text: "致命暗殺直取要害，史萊姆受到 139 點傷害。", kind: "normal" },
    { text: "史萊姆以死撐撐住了。", kind: "trigger" },
  ])
})

// 規格 adventure-screen「A reflection that ends the fight」：反射打倒怪物時先寫反射，再照致命一擊之後一樣結束
test("describePlaybackItem_WritesALethalReflectionBeforeTheDefeat", () => {
  const reflected = skill({
    skillName: "反擊",
    triggered: true,
    triggerKind: "Reflected",
    damage: 45,
    opponentHealthPointsAfter: 0,
  })

  expect(
    [reflected, event({ type: "defeat", loser: "Monster" })].flatMap((item) =>
      describePlaybackItem(item, "史萊姆"),
    ),
  ).toEqual([
    { text: "反擊反射，史萊姆受到 45 點傷害。", kind: "normal" },
    { text: "史萊姆倒下了。", kind: "normal" },
  ])
})

// 規格 adventure-screen「The battle log names the pet」：寵物 小白、怪物 史萊姆
describe("pet lines", () => {
  const lines = (item: PlaybackItem) =>
    describePlaybackItem(item, "史萊姆", "你", "小白").map((entry) =>
      "text" in entry ? [entry.text, entry.kind] : [],
    )
  const petStrike = (overrides: Parameters<typeof attack>[0]) =>
    attack({ attacker: "Pet", target: "Monster", damage: 30, ...overrides })
  const onPet = (overrides: Parameters<typeof attack>[0]) =>
    attack({ attacker: "Monster", target: "Pet", damage: 12, ...overrides })

  test.each<[string, PlaybackItem, string, LogLineKind]>([
    [
      "pet enters",
      event({ type: "petEnter", petName: "小白", healthPoints: 228, maxHealthPoints: 228 }),
      "小白登場！",
      "trigger",
    ],
    [
      "pet idle",
      event({ type: "petIdle", petName: "小白", stunned: false }),
      "小白提不起勁。",
      "muted",
    ],
    ["pet defeated", event({ type: "petDefeat", petName: "小白" }), "小白倒下了。", "muted"],
    [
      "pet amplified",
      skill({ caster: "Pet", skillName: "安可", triggered: true, triggerKind: "Amplified" }),
      "小白的安可！這次的增益效果提高了。",
      "trigger",
    ],
    [
      "pet delayed",
      skill({ caster: "Pet", skillName: "隕星", triggered: true, triggerKind: "Delayed" }),
      "小白的隕星落下！",
      "trigger",
    ],
    ["pet's physical hit", petStrike({}), "小白攻擊史萊姆，造成 30 點傷害。", "normal"],
    [
      "pet's magic hit",
      petStrike({ kind: "Magic" }),
      "小白施放魔法，史萊姆受到 30 點傷害。",
      "normal",
    ],
    [
      "pet's critical hit",
      petStrike({ critical: true }),
      "小白暴擊！史萊姆受到 30 點傷害！",
      "trigger",
    ],
    ["pet's attack with no part landing", petStrike({ hit: false }), "小白的攻擊落空了。", "muted"],
    [
      "pet idle with a stun",
      event({ type: "petIdle", petName: "小白", stunned: true }),
      "小白暈眩中，無法行動。",
      "muted",
    ],
    [
      "pet's attack lost to a stun",
      petStrike({ stunned: true, parts: [] }),
      "小白暈眩中，無法行動。",
      "muted",
    ],
    ["monster's hit on the pet", onPet({}), "史萊姆攻擊，小白受到 12 點傷害。", "normal"],
    [
      "monster's critical hit on the pet",
      onPet({ critical: true }),
      "史萊姆暴擊！小白受到 12 點傷害！",
      "normal",
    ],
    [
      "monster's attack on the pet with no part landing",
      onPet({ hit: false }),
      "史萊姆對小白的攻擊落空了。",
      "normal",
    ],
  ])("%s", (_name, item, text, kind) => {
    expect(lines(item)).toEqual([[text, kind]])
  })

  // 例子「The pet's lines」
  test("a fight with the pet in order", () => {
    const items = [
      event({ type: "petEnter", petName: "小白", healthPoints: 228, maxHealthPoints: 228 }),
      petStrike({}),
      onPet({}),
      event({ type: "petDefeat", petName: "小白" }),
    ]
    expect(items.flatMap(lines).map(([text]) => text)).toEqual([
      "小白登場！",
      "小白攻擊史萊姆，造成 30 點傷害。",
      "史萊姆攻擊，小白受到 12 點傷害。",
      "小白倒下了。",
    ])
  })

  // 規格 adventure-screen 例子「A pet that returns」：倒下、不離不棄、再登場依序寫出
  test("a pet that returns", () => {
    const items = [
      event({ type: "petDefeat", petName: "小白" }),
      skill({ skillName: "不離不棄", triggered: true, triggerKind: "PetRevived" }),
      event({ type: "petEnter", petName: "小白", healthPoints: 300, maxHealthPoints: 1000 }),
    ]
    expect(items.flatMap(lines).map(([text]) => text)).toEqual([
      "小白倒下了。",
      "不離不棄！",
      "小白登場！",
    ])
  })

  // 規格 adventure-screen 例子「The pet's heal by 呼喚」：寵物被主角的技能回血，沿用寵物回復的句子
  test("the pet's heal by 呼喚", () => {
    expect(lines(skill({ caster: "Pet", skillName: "呼喚", triggered: true, heal: 150 }))).toEqual([
      ["小白回復了 150 點 HP。", "normal"],
    ])
  })

  // 規格 adventure-screen「祝福之曲 ticks on the pet」：主角的持續回復落在寵物，沿用持續作用的句子、寫寵物名
  test("祝福之曲 ticks on the pet", () => {
    expect(lines(skill({ caster: "Pet", skillName: "祝福之曲", lasting: true, heal: 30 }))).toEqual(
      [["祝福之曲持續作用，小白回復 30 點 HP。", "normal"]],
    )
  })

  // 規格 adventure-screen「治癒術 heals the pet」：主角施放（heal 0）照常一行、不寫主角回復，接著寫寵物回復
  test("治癒術 heals the pet", () => {
    const cast = lines(skill({ skillName: "治癒術", heal: 0 }))
    const texts = [
      ...cast,
      ...lines(skill({ caster: "Pet", skillName: "治癒術", triggered: true, heal: 300 })),
    ].map(([text]) => text)
    expect(texts).toEqual(["你施展了治癒術！", "小白回復了 300 點 HP。"])
  })

  // 例子「Poison, stun and silence on the pet」
  test("poison, stun and silence on the pet", () => {
    const poison = skill({
      caster: "Monster",
      skillName: "毒牙",
      lasting: true,
      trueDamage: true,
      damage: 25,
      opponent: "Pet",
      opponentHealthPointsAfter: 163,
    })
    const silence = skill({
      caster: "Monster",
      skillName: "封印",
      opponent: "Pet",
      silenceRounds: 2,
    })

    expect(lines(poison)).toEqual([["毒牙持續作用，小白受到 25 點傷害。", "normal"]])
    expect(lines(petStrike({ stunned: true, parts: [] }))).toEqual([
      ["小白暈眩中，無法行動。", "muted"],
    ])
    expect(lines(silence)).toEqual([
      ["史萊姆施展了封印！", "trigger"],
      ["小白被沉默了。", "muted"],
    ])
  })

  // 命中後觸發的沉默只寫結果，不寫施展；只留下持續效果的觸發沒有句子
  test("a triggered silence on the pet only says the pet is silenced", () => {
    expect(
      lines(
        skill({
          caster: "Monster",
          skillName: "封印",
          opponent: "Pet",
          silenceRounds: 2,
          triggered: true,
        }),
      ),
    ).toEqual([["小白被沉默了。", "muted"]])
    expect(
      lines(skill({ caster: "Monster", skillName: "破甲", opponent: "Pet", triggered: true })),
    ).toEqual([])
  })

  // 規格 adventure-screen「Battle log lines…」：寵物的技能把怪物沉默時也寫一行
  test("the pet silences the monster", () => {
    expect(
      lines(skill({ caster: "Pet", skillName: "葬心", opponent: "Monster", silenceRounds: 2 })),
    ).toEqual([
      ["小白施展了葬心！", "trigger"],
      ["史萊姆被沉默了。", "muted"],
    ])
    expect(lines(skill({ caster: "Pet", skillName: "葬心", opponent: "Monster" }))).toEqual([
      ["小白施展了葬心！", "trigger"],
    ])
  })

  // 怪物的技能打在寵物身上時「你」換成寵物名；寵物的技能用怪物技能的句子，施放者是寵物、受影響的是怪物
  test("skills between the pet and the monster", () => {
    expect(
      lines(
        skill({
          caster: "Monster",
          skillName: "咬",
          damage: 40,
          opponent: "Pet",
          opponentHealthPointsAfter: 188,
        }),
      ),
    ).toEqual([
      ["史萊姆施展了咬！", "trigger"],
      ["小白受到 40 點傷害。", "normal"],
    ])
    expect(
      lines(
        skill({
          caster: "Pet",
          skillName: "撕咬",
          damage: 50,
          heal: 10,
          opponent: "Monster",
          opponentHealthPointsAfter: 5,
        }),
      ),
    ).toEqual([
      ["小白施展了撕咬！", "trigger"],
      ["小白回復了 10 點 HP。", "normal"],
      ["史萊姆受到 50 點傷害。", "normal"],
    ])
  })

  // 例子「The player's lines are unchanged」
  test("player lines are unchanged", () => {
    expect(lines(attack({ attacker: "Monster", target: "Player", damage: 45 }))).toEqual([
      ["史萊姆攻擊，你受到 45 點傷害。", "normal"],
    ])
    expect(
      lines(
        skill({ caster: "Monster", skillName: "咬", damage: 40, opponentHealthPointsAfter: 188 }),
      ),
    ).toEqual([
      ["史萊姆施展了咬！", "trigger"],
      ["你受到 40 點傷害。", "normal"],
    ])
  })
})

// tier-two-fighter design「戰報與畫面」：視為普通攻擊的出手，每一下命中後可能夾著追加出手——
// 「技能、攻擊、追擊、攻擊、攻擊、追擊、攻擊」照順序寫，追擊句在它那一下之前；播放模型把每筆事件都排進時間軸
test("describePlaybackItem_WritesFollowUpsBetweenTheHitsOfASkill", () => {
  const items = [
    skill({ skillName: "流星拳" }),
    attack({ damage: 51 }),
    skill({ skillName: "迴響", triggered: true, triggerKind: "FollowUp" }),
    attack({ damage: 20 }),
    attack({ damage: 52 }),
    skill({ skillName: "迴響", triggered: true, triggerKind: "FollowUp" }),
    attack({ damage: 21 }),
  ]

  expect(
    items
      .flatMap((item) => describePlaybackItem(item, "史萊姆"))
      .flatMap((entry) => (entry.kind === "level" ? [] : [entry.text])),
  ).toEqual([
    "你施展了流星拳！",
    "你攻擊史萊姆，造成 51 點傷害。",
    "迴響追擊！",
    "你攻擊史萊姆，造成 20 點傷害。",
    "你攻擊史萊姆，造成 52 點傷害。",
    "迴響追擊！",
    "你攻擊史萊姆，造成 21 點傷害。",
  ])

  const playback = new BattlePlayback(makeCharacter({ level: 3 }))
  const events = items.flatMap((item, index) =>
    item.kind === "event" ? [{ ...item.event, atSeconds: 1 + index * 0.1 }] : [],
  )
  playback.enqueue(
    AdvanceVo.create({
      events,
      summary: makeSummary(),
      eventsCoverAll: true,
      character: makeCharacter({ level: 3 }),
      mercenary: null,
      waitSecondsLeft: 0,
      waitEvent: null,
      levelUp: null,
      areaStars: oneStar,
      activeMissions: [],
    }),
    0,
  )

  expect(playback.takeDue(60_000)).toHaveLength(items.length)
})
