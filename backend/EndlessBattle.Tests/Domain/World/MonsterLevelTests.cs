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

    // 規格 monster-levels「Values by level」：HP 100、物理傷害 20、敏捷 7、經驗 13 的怪物，倍率 1.05 的（等級 − 1）次方，各自四捨五入
    [Theory]
    [InlineData(1, 100, 20, 7, 13)]
    [InlineData(2, 105, 21, 7, 14)]
    [InlineData(10, 155, 31, 11, 20)]
    [InlineData(20, 253, 51, 18, 33)]
    [InlineData(100, 12524, 2505, 877, 1628)]
    public void Values_by_level(int level, int healthPoints, int physicalDamage, int agility, int experience)
    {
        var scaled = Monster().AtLevel(level);

        Assert.Equal((healthPoints, physicalDamage, agility, experience), (scaled.HealthPoints, scaled.Attack, scaled.Agility, scaled.Experience));
    }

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

    // 規格 monster-levels「Money by level」：money 40 的怪物，Lv 1 是 40、Lv 10 是 62、Lv 20 是 101
    [Theory]
    [InlineData(1, 40)]
    [InlineData(10, 62)]
    [InlineData(20, 101)]
    public void Money_by_level(int level, int money)
    {
        Assert.Equal(money, (Monster() with { Money = 40 }).AtLevel(level).Money);
    }

    // Lv 1 回傳的就是內容的那一筆
    [Fact]
    public void Level_one_is_the_content_itself()
    {
        var monster = Monster();

        Assert.Same(monster, monster.AtLevel(1));
    }
}
