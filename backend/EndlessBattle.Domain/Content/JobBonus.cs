namespace EndlessBattle.Domain.Content;

// 職業補正可加在四項能力、八個戰鬥值與兩種護甲
public enum JobBonusTarget
{
    Strength,
    Intelligence,
    Agility,
    Spirit,
    Hit,
    Evasion,
    PhysicalCritical,
    MagicCritical,
    PhysicalCriticalResistance,
    MagicCriticalResistance,
    MagicResistance,
    StatusResistance,
    PhysicalArmor,
    MagicArmor,
}

public enum JobBonusKind
{
    Percent,
    Flat,
}

public sealed record JobBonus(JobBonusTarget Target, JobBonusKind Kind, int Value);
