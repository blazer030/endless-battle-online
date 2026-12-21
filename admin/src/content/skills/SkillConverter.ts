import type { components } from "../../api/schema"
import { skillEffectElements } from "../shared/elements"
import {
  ContentParseError,
  parseArray,
  parseBoolean,
  parseNumber,
  parseObject,
  parseOneOf,
  parseOptionalNumber,
  parseString,
} from "../shared/parse"
import {
  effectExtensionTriggers,
  effectStackingTriggers,
  skillArmors,
  skillAttackKinds,
  skillBases,
  skillEffectTriggers,
  skillEffectWhens,
  skillResources,
  skillRoles,
  skillSlotTypes,
  skillStatChoices,
  skillTargets,
  skillTimings,
  strikeDamageTypes,
  strikeJudgedSides,
  strikeModifierKinds,
  strikeSources,
  strikeWhens,
  SkillVo,
  allyTargets,
  type SkillConditionVo,
  type SkillCostVo,
  type SkillEffectVo,
  type SkillLevelVo,
  type SkillScalingVo,
  type SkillStrikeVo,
  type StrikeModifierVo,
} from "./SkillVo"

export type SkillDto = components["schemas"]["SkillRecord"]

type Part = Record<string, unknown>

const parseBasis = (value: unknown, path: string) => parseOneOf(value, path, skillBases)

const parseScalingRow = (item: unknown, path: string): SkillScalingVo => {
  const row = parseObject(item, path)
  return {
    basis: parseBasis(row.basis, `${path}.basis`),
    ratio: parseNumber(row.ratio, `${path}.ratio`),
  }
}

const parseScaling = (part: Part, path: string) =>
  parseArray(part.scaling, `${path}.scaling`, parseScalingRow)

const parseOptionalScaling = (part: Part, path: string) =>
  part.scaling === undefined || part.scaling === null ? undefined : parseScaling(part, path)

// 回復與淨化的 target：沒寫時沒有這個鍵，寫了只能是 Ally
const allyTargetOf = (part: Record<string, unknown>, path: string) =>
  part.target === undefined || part.target === null
    ? {}
    : { target: parseOneOf(part.target, `${path}.target`, allyTargets) }

function parseCondition(item: unknown, path: string): SkillConditionVo {
  const part = parseObject(item, path)
  const kind = part.kind
  switch (kind) {
    case "Chance":
    case "HitPointsBelow":
    case "SkillPointsBelow":
      return { kind, percent: parseNumber(part.percent, `${path}.percent`) }
    case "HitPointsBelowOpponent":
      return { kind }
    case "StatAbove":
      return { kind, stat: parseBasis(part.stat, `${path}.stat`) }
    case "PetAbsentOrHitPointsBelow":
    case "AllyHitPointsBelow":
      return { kind, percent: parseNumber(part.percent, `${path}.percent`) }
    default:
      throw new ContentParseError(`${path}.kind`, "認識的條件種類")
  }
}

function parseCost(item: unknown, path: string): SkillCostVo {
  const part = parseObject(item, path)
  const kind = part.kind
  const amount = parseOptionalNumber(part.amount, `${path}.amount`)
  const percent = parseOptionalNumber(part.percent, `${path}.percent`)
  switch (kind) {
    case "HitPoints":
      return { kind, amount, percent }
    case "SkillPoints":
      return {
        kind,
        amount,
        percent,
        all: part.all === true ? true : undefined,
        percentOfCurrent: parseOptionalNumber(part.percentOfCurrent, `${path}.percentOfCurrent`),
        maximum: parseOptionalNumber(part.maximum, `${path}.maximum`),
      }
    case "Money":
      return { kind, amount: parseNumber(part.amount, `${path}.amount`) }
    default:
      throw new ContentParseError(`${path}.kind`, "認識的消耗種類")
  }
}

// 沒寫的選填鍵不放進 VO，寫回時才不會多出鍵
function parseEffect(item: unknown, path: string): SkillEffectVo {
  const effect = parseEffectPart(item, path)
  const { when, trigger, whileHitPointsBelow, extension, openingRounds } = parseObject(item, path)
  return {
    ...effect,
    ...(when === undefined || when === null
      ? {}
      : { when: parseOneOf(when, `${path}.when`, skillEffectWhens) }),
    ...(trigger === undefined || trigger === null
      ? {}
      : { trigger: parseOneOf(trigger, `${path}.trigger`, skillEffectTriggers) }),
    ...(whileHitPointsBelow === undefined || whileHitPointsBelow === null
      ? {}
      : {
          whileHitPointsBelow: parseNumber(whileHitPointsBelow, `${path}.whileHitPointsBelow`),
        }),
    ...(extension === undefined || extension === null
      ? {}
      : { extension: parseExtension(extension, `${path}.extension`) }),
    ...(openingRounds === undefined || openingRounds === null
      ? {}
      : { openingRounds: parseNumber(openingRounds, `${path}.openingRounds`) }),
  }
}

function parseExtension(item: unknown, path: string) {
  const extension = parseObject(item, path)
  return {
    trigger: parseOneOf(extension.trigger, `${path}.trigger`, effectExtensionTriggers),
    rounds: parseNumber(extension.rounds, `${path}.rounds`),
    maximum: parseNumber(extension.maximum, `${path}.maximum`),
  }
}

function parseStacking(item: unknown, path: string) {
  const stacking = parseObject(item, path)
  return {
    trigger: parseOneOf(stacking.trigger, `${path}.trigger`, effectStackingTriggers),
    maximum: parseNumber(stacking.maximum, `${path}.maximum`),
    ...(stacking.rounds === undefined || stacking.rounds === null
      ? {}
      : { rounds: parseNumber(stacking.rounds, `${path}.rounds`) }),
    ...(stacking.resetOnMiss === undefined || stacking.resetOnMiss === null
      ? {}
      : { resetOnMiss: parseBoolean(stacking.resetOnMiss, `${path}.resetOnMiss`) }),
  }
}

const optionalStacking = (part: Record<string, unknown>, path: string) =>
  part.stacking === undefined || part.stacking === null
    ? {}
    : { stacking: parseStacking(part.stacking, `${path}.stacking`) }

function parseLowHitPoints(item: unknown, path: string) {
  const low = parseObject(item, path)
  return {
    below: parseNumber(low.below, `${path}.below`),
    multiplier: parseNumber(low.multiplier, `${path}.multiplier`),
  }
}

function parseChanceBonus(item: unknown, path: string) {
  const bonus = parseObject(item, path)
  return {
    opponentHitPointsAbove: parseNumber(
      bonus.opponentHitPointsAbove,
      `${path}.opponentHitPointsAbove`,
    ),
    amount: parseNumber(bonus.amount, `${path}.amount`),
  }
}

function parseReflectRestore(item: unknown, path: string) {
  const restore = parseObject(item, path)
  return {
    percentOfMaximumHitPoints: parseNumber(
      restore.percentOfMaximumHitPoints,
      `${path}.percentOfMaximumHitPoints`,
    ),
  }
}

function parseEffectPart(item: unknown, path: string): SkillEffectVo {
  const part = parseObject(item, path)
  const kind = part.kind
  const rounds = (): number => parseNumber(part.rounds, `${path}.rounds`)
  // 馴獸師的零件可以不寫 rounds；沒寫的不放進 VO
  const optionalRounds = () =>
    part.rounds === undefined || part.rounds === null ? {} : { rounds: rounds() }
  const number = (name: string) => parseNumber(part[name], `${path}.${name}`)
  const optional = (name: string) => parseOptionalNumber(part[name], `${path}.${name}`)
  const attackKind = () => parseOneOf(part.attackKind, `${path}.attackKind`, skillAttackKinds)
  switch (kind) {
    case "StatChange":
      return {
        kind,
        target: parseOneOf(part.target, `${path}.target`, skillTargets),
        stat: parseOneOf(part.stat, `${path}.stat`, skillStatChoices),
        percent: optional("percent"),
        amount: optional("amount"),
        scaling: parseOptionalScaling(part, path),
        chance: optional("chance"),
        rounds: rounds(),
        ...optionalStacking(part, path),
      }
    case "BonusDamage":
      return {
        kind,
        attackKind: attackKind(),
        scaling: parseScaling(part, path),
        chance: optional("chance"),
        rounds: rounds(),
      }
    case "MultiHit":
      return { kind, attackKind: attackKind(), hits: number("hits"), rounds: rounds() }
    case "DamageReduction":
      return { kind, attackKind: attackKind(), percent: number("percent"), rounds: rounds() }
    case "Restore":
      return {
        kind,
        resource: parseOneOf(part.resource, `${path}.resource`, skillResources),
        scaling: parseOptionalScaling(part, path),
        percentOfDamage: optional("percentOfDamage"),
        percentOfMaximum: optional("percentOfMaximum"),
        criticalMultiplier: optional("criticalMultiplier"),
        rounds: rounds(),
        ...(part.lowHitPoints === undefined || part.lowHitPoints === null
          ? {}
          : { lowHitPoints: parseLowHitPoints(part.lowHitPoints, `${path}.lowHitPoints`) }),
        ...allyTargetOf(part, path),
      }
    case "Stun":
      return { kind, chance: number("chance"), rounds: rounds() }
    case "Silence":
      return {
        kind,
        chance: number("chance"),
        rounds: rounds(),
        ...(part.chanceBonus === undefined || part.chanceBonus === null
          ? {}
          : { chanceBonus: parseChanceBonus(part.chanceBonus, `${path}.chanceBonus`) }),
      }
    case "PercentDamage":
    case "ElementAdvantage":
    case "BuffAmplify":
      return { kind, percent: number("percent"), rounds: rounds() }
    case "DamageOverTime":
      return {
        kind,
        scaling: parseScaling(part, path),
        rounds: rounds(),
        ...(part.layers === undefined || part.layers === null
          ? {}
          : { layers: parseLayers(part.layers, `${path}.layers`) }),
      }
    case "DamageOverTimeBoost":
      return {
        kind,
        ...(part.percent === undefined || part.percent === null
          ? {}
          : { percent: number("percent") }),
        ...(part.critical === undefined || part.critical === null
          ? {}
          : { critical: parseBoolean(part.critical, `${path}.critical`) }),
        rounds: rounds(),
      }
    case "Endure":
      return { kind, uses: number("uses"), rounds: rounds() }
    case "FreeSkillPoints":
    case "ActsFirst":
      return { kind, rounds: rounds() }
    case "RestoreOverTime":
      return {
        kind,
        resource: parseOneOf(part.resource, `${path}.resource`, skillResources),
        scaling: parseOptionalScaling(part, path),
        percentOfMaximum: optional("percentOfMaximum"),
        rounds: rounds(),
        ...(part.whileBuffed === undefined || part.whileBuffed === null
          ? {}
          : { whileBuffed: parseBoolean(part.whileBuffed, `${path}.whileBuffed`) }),
        ...allyTargetOf(part, path),
      }
    case "ReduceSkillPoints":
      return {
        kind,
        amount: optional("amount"),
        percentOfMaximum: optional("percentOfMaximum"),
        rounds: rounds(),
      }
    case "AttackElement":
    case "DefenseElement":
      return {
        kind,
        element: parseOneOf(part.element, `${path}.element`, skillEffectElements),
        ...(part.excludeDisadvantaged === undefined || part.excludeDisadvantaged === null
          ? {}
          : {
              excludeDisadvantaged: parseBoolean(
                part.excludeDisadvantaged,
                `${path}.excludeDisadvantaged`,
              ),
            }),
        rounds: rounds(),
      }
    case "NextHit":
      return {
        kind,
        ...(part.damagePercent === undefined || part.damagePercent === null
          ? {}
          : { damagePercent: number("damagePercent") }),
        ...(part.alwaysCritical === undefined || part.alwaysCritical === null
          ? {}
          : { alwaysCritical: parseBoolean(part.alwaysCritical, `${path}.alwaysCritical`) }),
      }
    case "ResetCooldown":
      return { kind }
    case "ArmorIgnore":
      return {
        kind,
        percent: number("percent"),
        ...optionalStacking(part, path),
      }
    case "ReduceCooldown":
      return {
        kind,
        role: parseOneOf(part.role, `${path}.role`, skillRoles),
        amount: number("amount"),
      }
    case "Reflect":
      return {
        kind,
        percent: number("percent"),
        rounds: rounds(),
        ...(part.restore === undefined || part.restore === null
          ? {}
          : { restore: parseReflectRestore(part.restore, `${path}.restore`) }),
      }
    case "DamageCap":
      return { kind, percentOfMaximumHitPoints: number("percentOfMaximumHitPoints") }
    case "GuaranteedStrike":
      return {
        kind,
        alwaysHit: parseBoolean(part.alwaysHit, `${path}.alwaysHit`),
        alwaysCritical: parseBoolean(part.alwaysCritical, `${path}.alwaysCritical`),
        rounds: rounds(),
      }
    case "Execute":
      return { kind, opponentHitPointsBelow: number("opponentHitPointsBelow"), rounds: rounds() }
    case "Cleanse":
      return { kind, count: number("count"), rounds: rounds(), ...allyTargetOf(part, path) }
    case "Rescue":
      return {
        kind,
        hitPointsBelow: number("hitPointsBelow"),
        percentOfMaximumHitPoints: number("percentOfMaximumHitPoints"),
        uses: number("uses"),
        rounds: rounds(),
      }
    case "CastAmplify":
      return { kind, chance: number("chance"), percent: number("percent"), rounds: rounds() }
    case "ArmorSubstitution":
      return {
        kind,
        damageType: parseOneOf(part.damageType, `${path}.damageType`, strikeDamageTypes),
        armor: parseOneOf(part.armor, `${path}.armor`, skillArmors),
        rounds: rounds(),
      }
    case "DamageToSkillPoints":
      return { kind, percent: number("percent"), rounds: rounds() }
    case "ShortenCooldown":
      return { kind, percent: number("percent") }
    case "PetAssist":
      return {
        kind,
        percent: number("percent"),
        ...(part.alwaysHit === undefined || part.alwaysHit === null
          ? {}
          : { alwaysHit: parseBoolean(part.alwaysHit, `${path}.alwaysHit`) }),
        ...(part.bonus === undefined || part.bonus === null
          ? {}
          : { bonus: parsePetAssistBonus(part.bonus, `${path}.bonus`) }),
        ...optionalRounds(),
      }
    case "PetEntry":
      return { kind, rolled: parseBoolean(part.rolled, `${path}.rolled`), ...optionalRounds() }
    case "PetRestore":
      return {
        kind,
        percentOfMaximumHitPoints: number("percentOfMaximumHitPoints"),
        ...optionalRounds(),
      }
    case "PetAlwaysActs":
      return { kind, rounds: rounds() }
    case "PetRevive":
      return {
        kind,
        uses: number("uses"),
        percentOfMaximumHitPoints: number("percentOfMaximumHitPoints"),
        ...optionalRounds(),
      }
    default:
      throw new ContentParseError(`${path}.kind`, "認識的效果種類")
  }
}

function parsePetAssistBonus(item: unknown, path: string) {
  const bonus = parseObject(item, path)
  return {
    petHitPointsAbove: parseNumber(bonus.petHitPointsAbove, `${path}.petHitPointsAbove`),
    percent: parseNumber(bonus.percent, `${path}.percent`),
  }
}

function parseLayers(item: unknown, path: string) {
  const layers = parseObject(item, path)
  return {
    perApplication: parseNumber(layers.perApplication, `${path}.perApplication`),
    maximum: parseNumber(layers.maximum, `${path}.maximum`),
  }
}

function parseModifier(item: unknown, path: string): StrikeModifierVo {
  const modifier = parseObject(item, path)
  const optional = (name: string) =>
    modifier[name] === undefined || modifier[name] === null
      ? {}
      : { [name]: parseNumber(modifier[name], `${path}.${name}`) }
  return {
    kind: parseOneOf(modifier.kind, `${path}.kind`, strikeModifierKinds),
    ...optional("percent"),
    ...optional("amount"),
    ...optional("chance"),
    ...optional("opponentHitPointsBelow"),
    ...(modifier.opponentHitPointsShareAboveOwn === undefined ||
    modifier.opponentHitPointsShareAboveOwn === null
      ? {}
      : {
          opponentHitPointsShareAboveOwn: parseBoolean(
            modifier.opponentHitPointsShareAboveOwn,
            `${path}.opponentHitPointsShareAboveOwn`,
          ),
        }),
  }
}

function parseStrike(item: unknown, path: string): SkillStrikeVo {
  const strike = parseObject(item, path)
  const optional = (name: string) =>
    strike[name] === undefined || strike[name] === null
      ? {}
      : { [name]: parseNumber(strike[name], `${path}.${name}`) }
  return {
    source: parseOneOf(strike.source, `${path}.source`, strikeSources),
    ...optional("percent"),
    ...optional("physicalPercent"),
    ...optional("magicPercent"),
    ...(strike.hits === undefined || strike.hits === null
      ? {}
      : { hits: parseNumber(strike.hits, `${path}.hits`) }),
    ...(strike.damageType === undefined || strike.damageType === null
      ? {}
      : { damageType: parseOneOf(strike.damageType, `${path}.damageType`, strikeDamageTypes) }),
    ...(strike.judgedAs === undefined || strike.judgedAs === null
      ? {}
      : { judgedAs: parseOneOf(strike.judgedAs, `${path}.judgedAs`, strikeJudgedSides) }),
    ...(strike.modifiers === undefined || strike.modifiers === null
      ? {}
      : { modifiers: parseArray(strike.modifiers, `${path}.modifiers`, parseModifier) }),
    ...(strike.onHit === undefined || strike.onHit === null
      ? {}
      : { onHit: parseArray(strike.onHit, `${path}.onHit`, parseEffect) }),
    ...(strike.when === undefined || strike.when === null
      ? {}
      : { when: parseOneOf(strike.when, `${path}.when`, strikeWhens) }),
    ...(strike.countsAsNormalAttack === undefined || strike.countsAsNormalAttack === null
      ? {}
      : {
          countsAsNormalAttack: parseBoolean(
            strike.countsAsNormalAttack,
            `${path}.countsAsNormalAttack`,
          ),
        }),
  }
}

function parseLevel(item: unknown, path: string): SkillLevelVo {
  const level = parseObject(item, path)
  return {
    level: parseNumber(level.level, `${path}.level`),
    learningCost: parseNumber(level.learningCost, `${path}.learningCost`),
    cooldown: parseNumber(level.cooldown, `${path}.cooldown`),
    conditions: parseArray(level.conditions, `${path}.conditions`, parseCondition),
    costs: parseArray(level.costs, `${path}.costs`, parseCost),
    effects: parseArray(level.effects, `${path}.effects`, parseEffect),
    ...(level.strikes === undefined || level.strikes === null
      ? {}
      : { strikes: parseArray(level.strikes, `${path}.strikes`, parseStrike) }),
    ...(level.strikeDelayRounds === undefined || level.strikeDelayRounds === null
      ? {}
      : { strikeDelayRounds: parseNumber(level.strikeDelayRounds, `${path}.strikeDelayRounds`) }),
  }
}

export const SkillConverter = {
  toVo(dto: SkillDto, path = "skill"): SkillVo {
    const prerequisitePath = `${path}.prerequisite`
    const prerequisite =
      dto.prerequisite === null ? null : parseObject(dto.prerequisite, prerequisitePath)
    return SkillVo.create({
      id: parseString(dto.id, `${path}.id`),
      name: parseString(dto.name, `${path}.name`),
      slotType: parseOneOf(dto.slotType, `${path}.slotType`, skillSlotTypes),
      timing: parseOneOf(dto.timing, `${path}.timing`, skillTimings),
      role: parseOneOf(dto.role, `${path}.role`, skillRoles),
      description: parseString(dto.description, `${path}.description`),
      maxLevel: parseNumber(dto.maxLevel, `${path}.maxLevel`),
      prerequisite: prerequisite && {
        skillId: parseString(prerequisite.skillId, `${prerequisitePath}.skillId`),
        level: parseNumber(prerequisite.level, `${prerequisitePath}.level`),
      },
      jobIds: parseArray(dto.jobIds, `${path}.jobIds`, parseString),
      levels: parseArray(dto.levels, `${path}.levels`, parseLevel),
    })
  },

  // VO 的條件、消耗、效果只有該種類的欄位，直接就是 API 的形狀
  toDto(vo: SkillVo): SkillDto {
    return structuredClone({
      id: vo.id,
      name: vo.name,
      slotType: vo.slotType,
      timing: vo.timing,
      role: vo.role,
      description: vo.description,
      maxLevel: vo.maxLevel,
      prerequisite: vo.prerequisite,
      jobIds: vo.jobIds,
      levels: vo.levels,
    }) as SkillDto
  },
}
