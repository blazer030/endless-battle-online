namespace EndlessBattle.Domain.Battle;

// 帶進戰鬥的寵物：能力（PetAbilities 換算後）、物種的技能與登場率（%，PetEntryChance）
public sealed record BattlePet(string Name, CombatantState State, IReadOnlyList<EquippedSkill> Skills, double EntryPercent);
