import type { AdventurePotion, AdventurePotions } from "../game/adventureSettings"
import { attackKinds, damageTypes } from "../game/character"
import {
  AdvanceVo,
  AdventureOfflineVo,
  MoveVo,
  combatSides,
  skillRoles,
  skillTriggerKinds,
  type AdvanceSummary,
  type BattleEvent,
  type LevelUpReport,
  type MercenaryReport,
  type OfflineReport,
  type CooldownReduction,
  type SkillCooldown,
  type WaitEvent,
} from "../game/battleEvents"
import type { ActiveMission } from "../game/missions"
import type { CurrentAreaStars } from "../game/world"
import { CharacterConverter, toBaseStats } from "./characterData"
import {
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNullableString,
  parseNumber,
  parseObject,
  parseOneOf,
  parseString,
  parseTimestamp,
  ParseError,
} from "./parse"
import type { components } from "./schema"

export type AdvanceDto = components["schemas"]["AdvanceResponse"]

const eventTypes = [
  "encounter",
  "round",
  "attack",
  "skill",
  "potion",
  "defeat",
  "timeout",
  "reward",
  "levelUp",
  "rest",
  "interval",
  "mission",
  "npc",
  "petEnter",
  "petIdle",
  "petDefeat",
  "escape",
] as const

const toStrikePart = (value: unknown, path: string) => {
  const dto = parseObject(value, path)
  return {
    kind: parseOneOf(dto.kind, attackKinds, `${path}.kind`),
    damageType: parseOneOf(dto.damageType, damageTypes, `${path}.damageType`),
    hit: parseBoolean(dto.hit, `${path}.hit`),
    critical: parseBoolean(dto.critical, `${path}.critical`),
    resisted: parseBoolean(dto.resisted, `${path}.resisted`),
    damage: parseNumber(dto.damage, `${path}.damage`),
    trueDamage: parseNumber(dto.trueDamage ?? 0, `${path}.trueDamage`),
  }
}

const toCooldownReduction = (value: unknown, path: string): CooldownReduction => {
  const dto = parseObject(value, path)
  return {
    slot: parseNumber(dto.slot, `${path}.slot`),
    skillId: parseString(dto.skillId, `${path}.skillId`),
    rounds: parseNumber(dto.rounds, `${path}.rounds`),
  }
}

const toSkillCooldown = (value: unknown, path: string): SkillCooldown => {
  const dto = parseObject(value, path)
  return {
    slot: parseNumber(dto.slot, `${path}.slot`),
    skillId: parseString(dto.skillId, `${path}.skillId`),
    remainingRounds: parseNumber(dto.remainingRounds, `${path}.remainingRounds`),
    totalRounds: parseNumber(dto.totalRounds, `${path}.totalRounds`),
  }
}

// 後來才加的欄位可以沒有：冷卻（回合事件的 skillCooldowns、技能事件的 slot、cooldownRounds 與 cooldownReductions）當作沒有冷卻，
// 出手的 trueDamage 當作 0、nextHit 當作 false
export const toEvent = (value: unknown, path: string): BattleEvent => {
  const dto = parseObject(value, path)
  const text = (key: string) => parseString(dto[key], `${path}.${key}`)
  const nullableText = (key: string) => parseNullableString(dto[key], `${path}.${key}`)
  const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  const flag = (key: string) => parseBoolean(dto[key], `${path}.${key}`)
  const side = (key: string) => parseOneOf(dto[key], combatSides, `${path}.${key}`)
  const atSeconds = number("atSeconds")
  const type = parseOneOf(dto.type, eventTypes, `${path}.type`)
  switch (type) {
    case "encounter":
      return {
        type,
        atSeconds,
        monsterId: text("monsterId"),
        monsterName: text("monsterName"),
        monsterLevel: number("monsterLevel"),
        monsterHealthPoints: number("monsterHealthPoints"),
        monsterMaxHealthPoints: number("monsterMaxHealthPoints"),
        playerHealthPoints: number("playerHealthPoints"),
        playerMaxHealthPoints: number("playerMaxHealthPoints"),
        playerManaPoints: number("playerManaPoints"),
        playerMaxManaPoints: number("playerMaxManaPoints"),
        petName: nullableText("petName"),
        petMonsterId: nullableText("petMonsterId"),
        petLevel: parseNullableNumber(dto.petLevel, `${path}.petLevel`),
        petMaxHealthPoints: parseNullableNumber(
          dto.petMaxHealthPoints,
          `${path}.petMaxHealthPoints`,
        ),
        petOnField: dto.petOnField === null ? null : flag("petOnField"),
        monsterElement: number("monsterElement"),
        petElement: parseNullableNumber(dto.petElement, `${path}.petElement`),
      }
    case "round":
      return {
        type,
        atSeconds,
        round: number("round"),
        skillCooldowns: parseArray(
          dto.skillCooldowns ?? [],
          `${path}.skillCooldowns`,
          toSkillCooldown,
        ),
      }
    case "attack":
      return {
        type,
        atSeconds,
        attacker: side("attacker"),
        target: side("target"),
        parts: parseArray(dto.parts, `${path}.parts`, toStrikePart),
        damage: number("damage"),
        elementMultiplier: number("elementMultiplier"),
        targetHealthPointsAfter: number("targetHealthPointsAfter"),
        targetManaPointsLoss: number("targetManaPointsLoss"),
        stunned: flag("stunned"),
        skillId: nullableText("skillId"),
        nextHit: parseBoolean(dto.nextHit ?? false, `${path}.nextHit`),
      }
    case "skill":
      return {
        type,
        atSeconds,
        caster: side("caster"),
        skillId: text("skillId"),
        skillName: text("skillName"),
        role: parseOneOf(dto.role, skillRoles, `${path}.role`),
        level: number("level"),
        manaPointsAfter: number("manaPointsAfter"),
        heal: number("heal"),
        damage: number("damage"),
        opponentHealthPointsAfter: parseNullableNumber(
          dto.opponentHealthPointsAfter,
          `${path}.opponentHealthPointsAfter`,
        ),
        healthPointsCost: number("healthPointsCost"),
        manaPointsCost: number("manaPointsCost"),
        moneyCost: number("moneyCost"),
        opponentManaPointsLoss: number("opponentManaPointsLoss"),
        manaPointsGain: number("manaPointsGain"),
        lasting: flag("lasting"),
        trueDamage: flag("trueDamage"),
        triggered: flag("triggered"),
        triggerKind:
          dto.triggerKind === null
            ? null
            : parseOneOf(dto.triggerKind, skillTriggerKinds, `${path}.triggerKind`),
        opponent: dto.opponent === null ? null : side("opponent"),
        silenceRounds: number("silenceRounds"),
        critical: flag("critical"),
        layers: parseNullableNumber(dto.layers, `${path}.layers`),
        slot: parseNullableNumber(dto.slot ?? null, `${path}.slot`),
        cooldownRounds: parseNullableNumber(dto.cooldownRounds ?? null, `${path}.cooldownRounds`),
        cooldownReductions: parseArray(
          dto.cooldownReductions ?? [],
          `${path}.cooldownReductions`,
          toCooldownReduction,
        ),
      }
    case "potion":
      return {
        type,
        atSeconds,
        itemId: text("itemId"),
        name: text("name"),
        healthPoints: number("healthPoints"),
        manaPoints: number("manaPoints"),
        remaining: number("remaining"),
      }
    case "defeat":
      return { type, atSeconds, loser: side("loser") }
    case "timeout":
      return { type, atSeconds, rounds: number("rounds"), damageDealt: number("damageDealt") }
    case "reward":
      return {
        type,
        atSeconds,
        experience: number("experience"),
        money: number("money"),
        drops: parseArray(dto.drops, `${path}.drops`, (item, itemPath) => {
          const drop = parseObject(item, itemPath)
          return {
            itemId: parseString(drop.itemId, `${itemPath}.itemId`),
            name: parseString(drop.name, `${itemPath}.name`),
            quantity: parseNumber(drop.quantity, `${itemPath}.quantity`),
            discarded: parseBoolean(drop.discarded, `${itemPath}.discarded`),
          }
        }),
      }
    case "levelUp":
      return {
        type,
        atSeconds,
        newLevel: number("newLevel"),
        growth: toBaseStats(dto.growth, `${path}.growth`),
        maxHealthPointsGrowth: number("maxHealthPointsGrowth"),
        maxManaPointsGrowth: number("maxManaPointsGrowth"),
        proficiency: number("proficiency"),
        jobName: text("jobName"),
        proficiencyLevelBefore: number("proficiencyLevelBefore"),
        proficiencyLevelAfter: number("proficiencyLevelAfter"),
        masterySkillName: nullableText("masterySkillName"),
      }
    case "rest":
      return {
        type,
        atSeconds,
        cost: number("cost"),
        experiencePenalty: flag("experiencePenalty"),
        waitSeconds: number("waitSeconds"),
        defeated: flag("defeated"),
      }
    case "interval":
      return { type, atSeconds, waitSeconds: number("waitSeconds") }
    case "mission":
      return {
        type,
        atSeconds,
        missionId: text("missionId"),
        title: text("title"),
        monsterId: text("monsterId"),
        monsterName: text("monsterName"),
        progress: number("progress"),
        required: number("required"),
        requiresDelivery: flag("requiresDelivery"),
        completed: flag("completed"),
        skillTooLow: flag("skillTooLow"),
      }
    case "npc":
      return {
        type,
        atSeconds,
        monsterId: text("monsterId"),
        name: text("name"),
        message: nullableText("message"),
      }
    case "petEnter":
      return {
        type,
        atSeconds,
        petName: text("petName"),
        healthPoints: number("healthPoints"),
        maxHealthPoints: number("maxHealthPoints"),
      }
    case "petIdle":
      return { type, atSeconds, petName: text("petName"), stunned: flag("stunned") }
    case "petDefeat":
      return { type, atSeconds, petName: text("petName") }
    case "escape":
      return { type, atSeconds }
  }
}

const toSummary = (value: unknown, path: string): AdvanceSummary => {
  const dto = parseObject(value, path)
  const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  return {
    fights: number("fights"),
    wins: number("wins"),
    losses: number("losses"),
    timeouts: number("timeouts"),
    experience: number("experience"),
    money: number("money"),
    proficiency: number("proficiency"),
    levelsGained: number("levelsGained"),
    skillsCast: number("skillsCast"),
    drops: number("drops"),
    potionsUsed: number("potionsUsed"),
    missionKills: number("missionKills"),
    escapes: number("escapes"),
    rests: number("rests"),
    restCost: number("restCost"),
    restPenalties: number("restPenalties"),
  }
}

const toMercenaryReport = (value: unknown, path: string): MercenaryReport => {
  const dto = parseObject(value, path)
  const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  return {
    name: parseString(dto.name, `${path}.name`),
    fights: number("fights"),
    wins: number("wins"),
    experience: number("experience"),
    money: number("money"),
    levelsGained: number("levelsGained"),
    remaining: number("remaining"),
    dismissed: parseBoolean(dto.dismissed, `${path}.dismissed`),
    recent: parseArray(dto.recent, `${path}.recent`, (item, itemPath) => {
      const fight = parseObject(item, itemPath)
      return {
        at: parseTimestamp(fight.at, `${itemPath}.at`),
        monsterId: parseString(fight.monsterId, `${itemPath}.monsterId`),
        monsterName: parseString(fight.monsterName, `${itemPath}.monsterName`),
        won: parseBoolean(fight.won, `${itemPath}.won`),
        experience: parseNumber(fight.experience, `${itemPath}.experience`),
        money: parseNumber(fight.money, `${itemPath}.money`),
      }
    }),
  }
}

const toOfflineReport = (value: unknown, path: string): OfflineReport => {
  const dto = parseObject(value, path)
  const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  return {
    awaySeconds: number("awaySeconds"),
    capped: parseBoolean(dto.capped, `${path}.capped`),
    caughtUp: parseBoolean(dto.caughtUp, `${path}.caughtUp`),
    items: parseArray(dto.items, `${path}.items`, (item, itemPath) => {
      const row = parseObject(item, itemPath)
      return {
        itemId: parseString(row.itemId, `${itemPath}.itemId`),
        name: parseString(row.name, `${itemPath}.name`),
        quantity: parseNumber(row.quantity, `${itemPath}.quantity`),
      }
    }),
    discardedItems: number("discardedItems"),
    missions: parseArray(dto.missions, `${path}.missions`, (item, itemPath) => {
      const row = parseObject(item, itemPath)
      return {
        missionId: parseString(row.missionId, `${itemPath}.missionId`),
        title: parseString(row.title, `${itemPath}.title`),
        progress: parseNumber(row.progress, `${itemPath}.progress`),
        required: parseNumber(row.required, `${itemPath}.required`),
        targetsMet: parseBoolean(row.targetsMet, `${itemPath}.targetsMet`),
      }
    }),
  }
}

// 升級回報：完成任務、用道具的回應也用這一個
export const LevelUpReportConverter = {
  toVo(value: unknown, path: string): LevelUpReport | null {
    if (value === null) return null
    const dto = parseObject(value, path)
    const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
    return {
      levelBefore: number("levelBefore"),
      levelAfter: number("levelAfter"),
      growth: toBaseStats(dto.growth, `${path}.growth`),
      maxHealthPointsGrowth: number("maxHealthPointsGrowth"),
      maxManaPointsGrowth: number("maxManaPointsGrowth"),
      jobId: parseString(dto.jobId, `${path}.jobId`),
      jobName: parseString(dto.jobName, `${path}.jobName`),
      proficiency: number("proficiency"),
      proficiencyLevelBefore: number("proficiencyLevelBefore"),
      proficiencyLevelAfter: number("proficiencyLevelAfter"),
      masterySkillName: parseNullableString(dto.masterySkillName, `${path}.masterySkillName`),
    }
  },
}

const toWaitEvent = (value: unknown, path: string): WaitEvent => {
  const event = toEvent(value, path)
  if (event.type === "interval" || event.type === "rest") return event
  throw new ParseError(`${path}.type`, "間隔或住宿")
}

const toCurrentAreaStars = (value: unknown, path: string): CurrentAreaStars => {
  const dto = parseObject(value, path)
  return {
    selected: parseNumber(dto.selected, `${path}.selected`),
    total: parseNumber(dto.total, `${path}.total`),
    liberationReady: parseBoolean(dto.liberationReady, `${path}.liberationReady`),
  }
}

const toActiveMission = (value: unknown, path: string): ActiveMission => {
  const dto = parseObject(value, path)
  const pet = dto.deliverPet === null ? null : parseObject(dto.deliverPet, `${path}.deliverPet`)
  const skill =
    dto.requiredSkill === null ? null : parseObject(dto.requiredSkill, `${path}.requiredSkill`)
  return {
    id: parseString(dto.id, `${path}.id`),
    title: parseString(dto.title, `${path}.title`),
    daily: parseBoolean(dto.daily, `${path}.daily`),
    kills: parseArray(dto.kills, `${path}.kills`, (item, itemPath) => {
      const kill = parseObject(item, itemPath)
      return {
        monsterId: parseString(kill.monsterId, `${itemPath}.monsterId`),
        monsterName: parseString(kill.monsterName, `${itemPath}.monsterName`),
        count: parseNumber(kill.count, `${itemPath}.count`),
        progress: parseNumber(kill.progress, `${itemPath}.progress`),
      }
    }),
    deliver: parseArray(dto.deliver, `${path}.deliver`, (item, itemPath) => {
      const deliver = parseObject(item, itemPath)
      return {
        itemId: parseString(deliver.itemId, `${itemPath}.itemId`),
        name: parseString(deliver.name, `${itemPath}.name`),
        quantity: parseNumber(deliver.quantity, `${itemPath}.quantity`),
        owned: parseNumber(deliver.owned, `${itemPath}.owned`),
      }
    }),
    deliverPet: pet && {
      monsterId: parseString(pet.monsterId, `${path}.deliverPet.monsterId`),
      name: parseString(pet.name, `${path}.deliverPet.name`),
      carried: parseBoolean(pet.carried, `${path}.deliverPet.carried`),
      locked: parseBoolean(pet.locked, `${path}.deliverPet.locked`),
    },
    requiredSkill: skill && {
      skillId: parseString(skill.skillId, `${path}.requiredSkill.skillId`),
      name: parseString(skill.name, `${path}.requiredSkill.name`),
      level: parseNumber(skill.level, `${path}.requiredSkill.level`),
      met: parseBoolean(skill.met, `${path}.requiredSkill.met`),
    },
    ready: parseBoolean(dto.ready, `${path}.ready`),
    expiresAt: dto.expiresAt === null ? null : parseTimestamp(dto.expiresAt, `${path}.expiresAt`),
  }
}

const toAdvanceParams = (value: unknown, path: string) => {
  const dto = parseObject(value, path)
  return {
    events: parseArray(dto.events, `${path}.events`, toEvent),
    summary: toSummary(dto.summary, `${path}.summary`),
    eventsCoverAll: parseBoolean(dto.eventsCoverAll, `${path}.eventsCoverAll`),
    character: CharacterConverter.toVo(dto.character, `${path}.character`),
    mercenary:
      dto.mercenary === null ? null : toMercenaryReport(dto.mercenary, `${path}.mercenary`),
    waitSecondsLeft: parseNumber(dto.waitSecondsLeft, `${path}.waitSecondsLeft`),
    waitEvent: dto.waitEvent === null ? null : toWaitEvent(dto.waitEvent, `${path}.waitEvent`),
    levelUp: LevelUpReportConverter.toVo(dto.levelUp, `${path}.levelUp`),
    areaStars: toCurrentAreaStars(dto.areaStars, `${path}.areaStars`),
    activeMissions: parseArray(dto.activeMissions, `${path}.activeMissions`, toActiveMission),
  }
}

export const AdvanceConverter = {
  toVo(value: unknown, path = "advance"): AdvanceVo {
    return AdvanceVo.create(toAdvanceParams(value, path))
  },
}

export const AdventureOfflineConverter = {
  toVo(value: unknown, path = "adventure"): AdventureOfflineVo {
    return AdventureOfflineVo.create({
      ...toAdvanceParams(value, path),
      offline: toOfflineReport(parseObject(value, path).offline, `${path}.offline`),
    })
  },
}

export const MoveConverter = {
  toVo(value: unknown, path = "move"): MoveVo {
    const dto = parseObject(value, path)
    return MoveVo.create({
      character: CharacterConverter.toVo(dto.character, `${path}.character`),
      waitSecondsLeft: parseNumber(dto.waitSecondsLeft, `${path}.waitSecondsLeft`),
      waitEvent: dto.waitEvent === null ? null : toWaitEvent(dto.waitEvent, `${path}.waitEvent`),
      areaStars: toCurrentAreaStars(dto.areaStars, `${path}.areaStars`),
      offline: AdventureOfflineConverter.toVo(dto.offline, `${path}.offline`),
    })
  },
}

const toPotion = (value: unknown, path: string): AdventurePotion => {
  const dto = parseObject(value, path)
  return {
    itemId: parseString(dto.itemId, `${path}.itemId`),
    name: parseString(dto.name, `${path}.name`),
    healthPoints: parseNumber(dto.healthPoints, `${path}.healthPoints`),
    manaPoints: parseNumber(dto.manaPoints, `${path}.manaPoints`),
    quantity: parseNumber(dto.quantity, `${path}.quantity`),
  }
}

export const AdventurePotionsConverter = {
  toVo(value: unknown, path = "potions"): AdventurePotions {
    const dto = parseObject(value, path)
    return {
      healthPotions: parseArray(dto.healthPotions, `${path}.healthPotions`, toPotion),
      manaPotions: parseArray(dto.manaPotions, `${path}.manaPotions`, toPotion),
    }
  },
}
