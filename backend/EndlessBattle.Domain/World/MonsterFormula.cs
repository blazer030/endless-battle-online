using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

// 怪物基準數值（plan 6 Global Constraints）；不含角色倍率，給內容校驗與文件使用
public static class MonsterFormula
{
    public static MonsterDefinition Baseline(int level)
    {
        int Round(decimal value) => (int)Math.Round(value, MidpointRounding.AwayFromZero);

        var attack = Round(13 + 3.2m * level);
        var magicAttack = Round(4 + 2.0m * level);
        return new MonsterDefinition(
            $"baseline-{level}",
            "基準",
            level,
            HealthPoints: Round(45 + 14m * level + 0.4m * level * level),
            ManaPoints: Round(10 + 2m * level),
            Attack: attack,
            MagicAttack: magicAttack,
            Defense: Round(5 + 1.0m * level),
            MagicDefense: Round(2 + 0.9m * level),
            Agility: Round(6 + 1.3m * level),
            Spirit: Round(4 + 1.1m * level),
            Element: 0,
            Meet: 0)
        {
            // 正式內容的初始經驗式子：（（物理＋魔法）÷ 2 ＋ 等級 ÷ 2）× 等級 × 0.36，Lv 450 以上再 ×0.6
            Experience = Round(((attack + magicAttack) / 2m + level / 2m) * level * 0.36m * (level >= 450 ? 0.6m : 1m)),
        };
    }
}
