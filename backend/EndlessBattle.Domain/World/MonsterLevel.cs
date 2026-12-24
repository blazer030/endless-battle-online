using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

// 怪物在內容裡是 Lv 1 的樣子；遇到時的等級放大「量」的欄位，比例（屬性、遭遇率、穩定度、穿甲）不動。
// 放大打鬥用的值只在這裡做：戰鬥、平衡報告都用 AtLevel。經驗與金錢維持內容的值，只由 RewardFormulas 照等級放大
// （經驗還要乘大區倍率、最後才四捨五入一次，先在這裡進位就會多一次四捨五入）
public static class MonsterLevel
{
    public const int MinimumLevel = 1;
    public const int MaximumLevel = 200;
    public const double GrowthPerLevel = 1.05;

    // 怪物每高 10 級，技能用高一級
    public const int LevelsPerSkillLevel = 10;

    // 每高一級是前一級的 1.05 倍
    public static double Multiplier(int level) => Math.Pow(GrowthPerLevel, level - MinimumLevel);

    // 內容的值可以有一位小數，乘完才四捨五入；Lv 1 也一樣，所以遇到時一律是整數。
    // 用 decimal 乘，剛好 .5 的才不會因 double 的誤差少進位；超過整數上限時停在上限
    public static int Scale(decimal value, int level) =>
        (int)Math.Min(Math.Round(value * (decimal)Multiplier(level), MidpointRounding.AwayFromZero), int.MaxValue);

    public static MonsterDefinition AtLevel(this MonsterDefinition monster, int level)
    {
        int Scaled(decimal value) => Scale(value, level);
        int? ScaledOptional(decimal? value) => value is { } given ? Scaled(given) : null;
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
            Skills = [.. monster.Skills.Select(skill => skill with { Level = SkillLevel(skill, level) })],
        };
    }

    // monster-skills.json 設定的等級＋（怪物等級 − 1）÷ 10 捨去小數，不超過那一招的最高等級
    private static int SkillLevel(EquippedSkill skill, int level) =>
        Math.Min(skill.Level + (level - MinimumLevel) / LevelsPerSkillLevel, skill.Skill.MaxLevel);
}
