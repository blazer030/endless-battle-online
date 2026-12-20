using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-elemental-swordsman：元素劍士（job-18）教的三招（正式內容）；奧義元素共鳴見 ElementalSwordsmanJobTests
public class ElementalSwordsmanSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static readonly long[] FiveLevelMoney = [5000, 40000, 180000, 520000, 1200000];

    // 規格「元素斬 by level」
    [Theory]
    [InlineData(1, 16, 5, 90)]
    [InlineData(2, 17, 5, 94)]
    [InlineData(3, 19, 5, 99)]
    [InlineData(4, 20, 5, 103)]
    [InlineData(5, 21, 5, 108)]
    [InlineData(6, 23, 4, 112)]
    [InlineData(7, 24, 4, 117)]
    [InlineData(8, 25, 4, 121)]
    [InlineData(9, 27, 4, 126)]
    [InlineData(10, 28, 4, 130)]
    public void Skill791_HasTheValuesOfEveryLevel(int number, int skillPoints, int cooldown, double percent)
    {
        var skill = Content.GetSkill("skill-791");
        var level = skill.LevelAt(number);

        Assert.Equal(("元素斬", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal(number >= 5 ? [new ElementAdvantageEffect(20, Rounds: 0)] : [], level.Effects);
        var strike = Assert.Single(level.Strikes);
        Assert.Equal((StrikeSource.BothDamage, (double?)null, (double?)percent, (double?)percent, 1, (DamageType?)null),
            (strike.Source, strike.Percent, strike.PhysicalPercent, strike.MagicPercent, strike.Hits, strike.DamageType));
        Assert.Equal(number == 10 ? [(StrikeModifierKind.TrueDamageShare, (double?)30)] : [], strike.Modifiers.Select(modifier => (modifier.Kind, modifier.Percent)));
    }

    // 規格「元素汲取 by level」
    [Theory]
    [InlineData(1, 6, 10)]
    [InlineData(2, 6, 12)]
    [InlineData(3, 6, 13)]
    [InlineData(4, 6, 15)]
    [InlineData(5, 6, 17)]
    [InlineData(6, 5, 18)]
    [InlineData(7, 5, 20)]
    [InlineData(8, 5, 22)]
    [InlineData(9, 5, 23)]
    [InlineData(10, 5, 25)]
    public void Skill792_HasTheValuesOfEveryLevel(int number, int cooldown, double restore)
    {
        var skill = Content.GetSkill("skill-792");
        var level = skill.LevelAt(number);
        SkillEffect[] expected =
        [
            new RestoreEffect(SkillResource.SkillPoints, Scaling: null, PercentOfDamage: null, Rounds: 0) { PercentOfMaximum = restore },
            .. number >= 5 ? new SkillEffect[] { new NextHitEffect(30, AlwaysCritical: number == 10) } : [],
        ];

        Assert.Equal(("元素汲取", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.SkillPointsBelow, 50)], level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Equal(expected, level.Effects);
        Assert.Empty(level.Strikes);
    }

    // 規格「元素護體 by level」
    [Theory]
    [InlineData(1, 5)]
    [InlineData(2, 7)]
    [InlineData(3, 9)]
    [InlineData(4, 12)]
    [InlineData(5, 15)]
    public void Skill793_HasTheValuesOfEveryLevel(int number, double reduction)
    {
        var skill = Content.GetSkill("skill-793");
        var level = skill.LevelAt(number);

        Assert.Equal(("元素護體", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((FiveLevelMoney[number - 1], 0), (level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Equal(
            [
                new DefenseElementEffect(new RandomElement(ExcludeDisadvantaged: number == 5), Rounds: 0),
                new DamageReductionEffect(SkillAttackKind.Any, reduction, Rounds: 0),
            ],
            level.Effects);
        Assert.Empty(level.Strikes);
    }

    // 規格「The job pages and the skill pages name 元素劍士」的四招說明
    [Theory]
    [InlineData("skill-791", "劍鋒纏上元素魔力，斬擊與魔法在同一瞬間落下。")]
    [InlineData("skill-792", "魔力見底時向四周的元素借力，順勢灌進下一劍。")]
    [InlineData("skill-793", "讓元素在身邊流轉成一層護壁，每一刻的屬性都不相同。")]
    [InlineData("skill-613", "與元素的呼吸合而為一，每一劍都帶著不同的屬性。")]
    public void The_skills_have_the_descriptions_of_the_table(string skillId, string description) =>
        Assert.Equal(description, Content.GetSkill(skillId).Description);

    // 規格「job-18 is 元素劍士」：職業與技能的關聯恰好是這三招
    [Fact]
    public void Job18_TeachesExactlyTheThreeSkills() =>
        Assert.Equal(["skill-791", "skill-792", "skill-793"], Content.SkillsOf("job-18").Select(skill => skill.Id));
}
