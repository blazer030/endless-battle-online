using System.Globalization;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

public class MonsterLevelTests
{
    private static MonsterDefinition Monster() =>
        new("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: 20, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 7, Spirit: 0, Element: 0, Meet: 0)
        {
            Experience = 13,
        };

    // 規格 monster-levels「Values by level」：HP 100、物理傷害 20、敏捷 7 的怪物，倍率 1.05 的（等級 − 1）次方，各自四捨五入；
    // 經驗欄由 RewardFormulasTests 驗
    [Theory]
    [InlineData(1, 100, 20, 7)]
    [InlineData(2, 105, 21, 7)]
    [InlineData(10, 155, 31, 11)]
    [InlineData(20, 253, 51, 18)]
    [InlineData(100, 12524, 2505, 877)]
    public void Values_by_level(int level, int healthPoints, int physicalDamage, int agility)
    {
        var scaled = Monster().AtLevel(level);

        Assert.Equal((healthPoints, physicalDamage, agility), (scaled.HealthPoints, scaled.Attack, scaled.Agility));
    }

    // 規格 monster-levels「Values with one decimal place」：小數留到乘完等級倍率才四捨五入，Lv 1 也四捨五入；經驗欄由 RewardFormulasTests 驗
    [Theory]
    [InlineData(1, 14, 4, 2, 3)]
    [InlineData(2, 15, 4, 2, 3)]
    [InlineData(61, 260, 65, 39, 50)]
    [InlineData(83, 760, 191, 115, 148)]
    public void One_decimal_values_are_rounded_after_scaling(int level, int healthPoints, int physicalDamage, int physicalArmor, int agility)
    {
        var scaled = (Monster() with { HealthPoints = 13.9m, Attack = 3.5m, Defense = 2.1m, Agility = 2.7m }).AtLevel(level);

        Assert.Equal((healthPoints, physicalDamage, physicalArmor, agility), (scaled.HealthPoints, scaled.Attack, scaled.Defense, scaled.Agility));
    }

    // 規格 monster-levels「The decimal is kept until the level is applied」：先進位再放大會讓 3.5 與 4 分不出來
    [Theory]
    [InlineData("3.5", 191)]
    [InlineData("4", 219)]
    public void The_decimal_is_kept_until_the_level_is_applied(string physicalDamage, int expected) =>
        Assert.Equal(expected, (Monster() with { Attack = decimal.Parse(physicalDamage, CultureInfo.InvariantCulture) }).AtLevel(83).Attack);

    // 規格 monster-levels「Skill level by monster level」：設定 Lv 2、共 5 級的技能，每 10 級加 1、不超過最高等級
    [Theory]
    [InlineData(1, 2)]
    [InlineData(10, 2)]
    [InlineData(11, 3)]
    [InlineData(25, 4)]
    [InlineData(60, 5)]
    public void Skill_level_by_monster_level(int monsterLevel, int skillLevel)
    {
        var skill = TestSkills.Create("burst", SkillType.Active);
        var monster = Monster() with { Skills = [new EquippedSkill(skill, Level: 2, Slot: 0)] };

        Assert.Equal(skillLevel, Assert.Single(monster.AtLevel(monsterLevel).Skills).Level);
    }

    // 規格 monster-levels「Ratios are not scaled」：屬性 3、穩定度 70、物理暴擊傷害 150 的怪物在 Lv 50 仍是 3、70、150；
    // 遭遇率與穿甲也不乘
    [Fact]
    public void Ratios_are_not_scaled()
    {
        var monster = Monster() with { Element = 3, Meet = 40, Stability = 70, ArmorPenetration = 12 };

        var scaled = monster.AtLevel(50);
        var combatant = CombatantState.From(scaled);

        Assert.Equal((3, 40, 70, 12), (scaled.Element, scaled.Meet, scaled.Stability, scaled.ArmorPenetration));
        Assert.Equal((3, 70, 150), (combatant.Element, combatant.Stability, combatant.PhysicalCriticalDamage));
    }

    // 內容直接填的戰鬥值與四項能力、SP、護甲、魔法傷害都乘；沒填的戰鬥值維持沒填
    [Fact]
    public void Quantities_given_by_the_content_are_scaled()
    {
        var monster = Monster() with
        {
            ManaPoints = 10, MagicAttack = 10, Defense = 10, MagicDefense = 10, Strength = 10, Intelligence = 10, Spirit = 10,
            Hit = 10, Evasion = 10, PhysicalCritical = 10, MagicCritical = 10, PhysicalCriticalResistance = 10,
            MagicCriticalResistance = 10, MagicResistance = 10,
        };

        var scaled = monster.AtLevel(10);

        Assert.All(
            [scaled.ManaPoints, scaled.MagicAttack, scaled.Defense, scaled.MagicDefense, scaled.Strength, scaled.Intelligence, scaled.Spirit,
                scaled.Hit, scaled.Evasion, scaled.PhysicalCritical, scaled.MagicCritical, scaled.PhysicalCriticalResistance,
                scaled.MagicCriticalResistance, scaled.MagicResistance],
            value => Assert.Equal(16, value));
        Assert.Null(scaled.StatusResistance);
    }

    // 經驗與金錢只由 RewardFormulas 照等級放大（經驗還要乘大區倍率、最後才四捨五入一次），這裡維持內容的值
    [Fact]
    public void Rewards_are_left_to_the_reward_formulas()
    {
        var scaled = (Monster() with { Money = 40 }).AtLevel(20);

        Assert.Equal((13, 40), (scaled.Experience, scaled.Money));
    }

    // 寵物可以升到比遭遇列更高的等級，載入檢查擋不到：超過整數上限時停在上限
    [Fact]
    public void Values_beyond_the_integer_limit_stop_at_the_limit() =>
        Assert.Equal(int.MaxValue, MonsterLevel.Scale(200_000, MonsterLevel.MaximumLevel));

    // 規格 monster-levels「a content value that is a whole number SHALL be met unchanged at level 1」
    [Fact]
    public void Whole_numbers_are_unchanged_at_level_one()
    {
        var monster = Monster() with { Hit = 10 };

        Assert.Equal(monster, monster.AtLevel(1) with { Skills = monster.Skills });
    }
}
