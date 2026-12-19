import {
  skillBases,
  type SkillArmor,
  type SkillBasis,
  type SkillRole,
  type SkillSlotType,
  type SkillTiming,
} from "./SkillVo"

export const skillSlotLabels: Record<SkillSlotType, string> = { Active: "主動", Passive: "被動" }

export const skillRoleLabels: Record<SkillRole, string> = { Attack: "攻擊", Support: "輔助" }

export const skillTimingLabels: Record<SkillTiming, string> = {
  BeforeAttack: "出手前",
  AfterHit: "命中後",
  AfterMagicHit: "魔法命中後",
  AfterNormalAttackHit: "普通攻擊命中後",
  RoundEnd: "回合結束",
}

export const skillBasisLabels: Record<SkillBasis, string> = {
  Strength: "力量",
  Intelligence: "智力",
  Agility: "敏捷",
  Spirit: "精神",
  Level: "等級",
  PhysicalDamage: "物理傷害",
  MagicDamage: "魔法傷害",
  PhysicalArmor: "物理護甲",
  SkillPoints: "SP",
}

export const skillArmorLabels: Record<SkillArmor, string> = {
  PhysicalArmor: "物理護甲",
  MagicArmor: "魔法護甲",
}

export const skillBasisChoices = skillBases.map((value) => ({
  value,
  label: skillBasisLabels[value],
}))
