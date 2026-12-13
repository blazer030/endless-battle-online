using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

// 怪物在內容裡是 Lv 1 的樣子；遇到時的等級放大「量」的欄位，比例（屬性、遭遇率、穩定度、穿甲）不動。
// 放大怪物只在這裡做：戰鬥、獎勵、平衡報告都用 AtLevel
public static class MonsterLevel
{
    public const int MinimumLevel = 1;
    public const int MaximumLevel = 200;
    public const double GrowthPerLevel = 1.05;

    // 怪物每高 10 級，技能用高一級
    public const int LevelsPerSkillLevel = 10;

    // 每高一級是前一級的 1.05 倍
    public static double Multiplier(int level) => Math.Pow(GrowthPerLevel, level - MinimumLevel);

    public static int Scale(int value, int level) =>
        level == MinimumLevel ? value : (int)Math.Round(value * Multiplier(level), MidpointRounding.AwayFromZero);

    public static MonsterDefinition AtLevel(this MonsterDefinition monster, int level)
    {
        if (level == MinimumLevel)
        {
            return monster;
        }

        int Scaled(int value) => Scale(value, level);
        int? ScaledOptional(int? value) => value is { } given ? Scaled(given) : null;
        return monster with
        {
            HealthPoints = Scaled(monster.HealthPoints),
            ManaPoints = Scaled(monster.ManaPoints),
            Attack = Scaled(monster.Attack),
            MagicAttack = Scaled(monster.MagicAttack),
            Defense = Scaled(monster.Defense),
            MagicDefense = Scaled(monster.MagicDefense),
            Strength = Scaled(monster.Strength),
            Intelligence = Scaled(monster.Intelligence),
            Agility = Scaled(monster.Agility),
            Spirit = Scaled(monster.Spirit),
            Hit = ScaledOptional(monster.Hit),
            Evasion = ScaledOptional(monster.Evasion),
            PhysicalCritical = ScaledOptional(monster.PhysicalCritical),
            MagicCritical = ScaledOptional(monster.MagicCritical),
            PhysicalCriticalResistance = ScaledOptional(monster.PhysicalCriticalResistance),
            MagicCriticalResistance = ScaledOptional(monster.MagicCriticalResistance),
            MagicResistance = ScaledOptional(monster.MagicResistance),
            StatusResistance = ScaledOptional(monster.StatusResistance),
            Experience = Scaled(monster.Experience),
            Money = Scale(monster.Money, level),
            Skills = [.. monster.Skills.Select(skill => skill with { Level = SkillLevel(skill, level) })],
        };
    }

    // monster-skills.json 設定的等級＋（怪物等級 − 1）÷ 10 捨去小數，不超過那一招的最高等級
    private static int SkillLevel(EquippedSkill skill, int level) =>
        Math.Min(skill.Level + (level - MinimumLevel) / LevelsPerSkillLevel, skill.Skill.MaxLevel);
}
