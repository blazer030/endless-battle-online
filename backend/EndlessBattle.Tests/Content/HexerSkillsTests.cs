using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-hexer-skills：二階職業咒術師（job-19）教的三招（正式內容）
public class HexerSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] TenLevelMoney = [5000, 15000, 40000, 90000, 180000, 320000, 520000, 800000, 1200000, 1800000];

    private static string Effects(IEnumerable<SkillEffect> effects) => string.Join(", ", effects.Select(effect => effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
        DamageOverTimeEffect overTime => $"DamageOverTime {string.Join("+", overTime.Scaling.Select(term => $"{term.Basis}×{term.Ratio}"))} {overTime.Rounds} rounds"
            + (overTime.Layers is { } layers ? $" layers {layers.PerApplication}/{layers.Maximum}" : ""),
        DamageOverTimeBoostEffect boost => $"DamageOverTimeBoost {boost.Percent}% critical {boost.Critical} {boost.Rounds} rounds",
        _ => effect.GetType().Name,
    }));

    // 規格「施毒 by level」
    [Theory]
    [InlineData(1, 14, 1, 5)]
    [InlineData(2, 13, 1, 5)]
    [InlineData(3, 12, 1, 5)]
    [InlineData(4, 11, 1, 5)]
    [InlineData(5, 10, 2, 5)]
    [InlineData(6, 9, 2, 5)]
    [InlineData(7, 8, 2, 5)]
    [InlineData(8, 7, 2, 5)]
    [InlineData(9, 6, 2, 5)]
    [InlineData(10, 5, 2, 10)]
    public void Skill801_HasTheValuesOfEveryLevel(int number, int skillPoints, int perApplication, int maximum)
    {
        var skill = Content.GetSkill("skill-801");
        var level = skill.LevelAt(number);

        Assert.Equal(("施毒", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], 1), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Empty(level.Effects);
        Assert.Null(level.StrikeDelayRounds);
        var strike = Assert.Single(level.Strikes);
        Assert.Equal((StrikeSource.MagicDamage, (double?)70, 1, (DamageType?)DamageType.Magic), (strike.Source, strike.Percent, strike.Hits, strike.DamageType));
        Assert.Empty(strike.Modifiers);
        Assert.Equal($"DamageOverTime MagicDamage×0.1 4 rounds layers {perApplication}/{maximum}", Effects(strike.OnHit));
    }

    // 規格「虛弱印記 by level」
    [Theory]
    [InlineData(1, 22, 8, -10, 3, "")]
    [InlineData(2, 24, 8, -12, 3, "")]
    [InlineData(3, 25, 8, -13, 3, "")]
    [InlineData(4, 27, 8, -15, 4, "")]
    [InlineData(5, 28, 8, -17, 4, ", Opponent HitRating -30% 4 rounds")]
    [InlineData(6, 30, 7, -18, 4, ", Opponent HitRating -30% 4 rounds")]
    [InlineData(7, 31, 7, -20, 4, ", Opponent HitRating -30% 4 rounds")]
    [InlineData(8, 33, 7, -22, 5, ", Opponent HitRating -30% 5 rounds")]
    [InlineData(9, 34, 7, -23, 5, ", Opponent HitRating -30% 5 rounds")]
    [InlineData(10, 36, 7, -25, 5, ", Opponent HitRating -30% 5 rounds, Opponent SkillActivationChance -50% 5 rounds")]
    public void Skill802_HasTheValuesOfEveryLevel(int number, int skillPoints, int cooldown, int percent, int rounds, string rest)
    {
        var skill = Content.GetSkill("skill-802");
        var level = skill.LevelAt(number);

        Assert.Equal(("虛弱印記", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack, 10), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((TenLevelMoney[number - 1], cooldown), (level.Money, level.Cooldown));
        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal($"Opponent PhysicalDamage {percent}% {rounds} rounds, Opponent MagicDamage {percent}% {rounds} rounds{rest}", Effects(level.Effects));
        Assert.Empty(level.Strikes);
    }

    // 規格「厄運 by level」
    [Theory]
    [InlineData(1, 5000, -10, "")]
    [InlineData(2, 40000, -15, "")]
    [InlineData(3, 180000, -20, "")]
    [InlineData(4, 520000, -25, "")]
    [InlineData(5, 1200000, -30, ", DamageOverTimeBoost 15% critical False 0 rounds")]
    public void Skill803_HasTheValuesOfEveryLevel(int number, long money, int percent, string rest)
    {
        var skill = Content.GetSkill("skill-803");
        var level = skill.LevelAt(number);

        Assert.Equal(("厄運", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Equal((money, 0), (level.Money, level.Cooldown));
        Assert.Empty(level.Conditions);
        Assert.Empty(level.Costs);
        Assert.Empty(level.Strikes);
        Assert.Equal($"Opponent StatusResistanceRating {percent}% 0 rounds{rest}", Effects(level.Effects));
    }

    // 規格「The job pages and the skill pages name the hexer」的 description（skill-614 在 HexerJobTests）
    [Theory]
    [InlineData("skill-801", "把調好的毒隨著咒語送進對手體內，一次比一次更深。")]
    [InlineData("skill-802", "在對手身上烙下一道印記，力氣與魔力都從那裡一點一點流走。")]
    [InlineData("skill-803", "咒術師走到哪裡，厄運就跟到哪裡，對手總是差那麼一點沒能撐住。")]
    public void The_three_skills_have_the_descriptions_of_the_table(string skillId, string description) =>
        Assert.Equal(description, Content.GetSkill(skillId).Description);

    // 規格「job-19 teaches three skills」：只教這三招、沒有前置技能，其他職業不教；奧義是蝕骨
    [Fact]
    public void Job19_TeachesExactlyTheThreeSkills()
    {
        Assert.Equal(["skill-801", "skill-802", "skill-803"], Content.SkillsOf("job-19").Select(skill => skill.Id));
        Assert.Equal(["施毒", "虛弱印記", "厄運"], Content.SkillsOf("job-19").Select(skill => skill.Name));
        Assert.All(Content.SkillsOf("job-19"), skill => Assert.Null(skill.Prerequisite));
        Assert.All(Content.AllJobs.Where(job => job.Id != "job-19"),
            job => Assert.DoesNotContain(Content.SkillsOf(job.Id), skill => skill.Id is "skill-801" or "skill-802" or "skill-803"));
        Assert.Equal("蝕骨", Content.GetSkill(Content.GetJob("job-19").MasterySkillId!).Name);
    }

    // 規格「job-19 teaches three skills」的「The old 施毒 is gone」：沒有 skill-434、只有一招叫施毒；黃昏門衛（monster-470）改帶 skill-801，等級 10、發動率 8 照舊
    [Fact]
    public void The_old_poison_is_gone()
    {
        Assert.DoesNotContain(Content.AllSkills, skill => skill.Id == "skill-434");
        Assert.Equal(["skill-801"], Content.AllSkills.Where(skill => skill.Name == "施毒").Select(skill => skill.Id));
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Skills.Any(skill => skill.Skill.Id == "skill-434"));
        Assert.Equal([(10, 8)], Content.GetMonster("monster-470").Skills.Where(skill => skill.Skill.Id == "skill-801").Select(skill => (skill.Level,
            skill.Skill.LevelAt(skill.Level).Conditions.Single(condition => condition.Kind == SkillConditionKind.Chance).Percent)));
    }
}
