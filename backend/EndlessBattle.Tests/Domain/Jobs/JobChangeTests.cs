using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Jobs;

public class JobChangeTests
{
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JobGrowth Growth = new(new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1));

    private static readonly JobDefinition Thief = new("thief", "盜賊", 1, null, 1, 0, [], BaseStat.Strength, Growth, null);
    private static readonly JobDefinition Berserker = new("berserker", "狂戰士", 2, "warrior", 30, 3500, [new StatRequirement(BaseStat.Strength, 60)], BaseStat.Strength, Growth, null);

    private static Character Warrior(int level = 30, int str = 60) =>
        TestCharacters.Default(1, "測試者", 1, 1, Now) with { Level = level, Base = new BaseStats(str, 12, 12, 10, 12, 10, 10) };

    private static IReadOnlyList<JobProficiency> Ch(long proficiency) => [new JobProficiency("warrior", proficiency, 0)];

    [Fact]
    public void Evaluate_TierOne_AlwaysEligible()
    {
        var check = JobChange.Evaluate(Warrior(level: 1), Thief, []);

        Assert.True(check.Eligible);
        Assert.Empty(check.Reasons);
    }

    [Theory]
    [InlineData(29, 3500, 60, new[] { "LEVEL_TOO_LOW" })]
    [InlineData(30, 3499, 60, new[] { "PARENT_PROFICIENCY_TOO_LOW" })]
    [InlineData(30, 3500, 59, new[] { "STAT_TOO_LOW:strength" })]
    [InlineData(1, 0, 1, new[] { "LEVEL_TOO_LOW", "PARENT_PROFICIENCY_TOO_LOW", "STAT_TOO_LOW:strength" })]
    public void Evaluate_RequiresLevelParentProficiencyAndStats(int level, long proficiency, int str, string[] expected)
    {
        var check = JobChange.Evaluate(Warrior(level, str), Berserker, Ch(proficiency));

        Assert.False(check.Eligible);
        Assert.Equal(expected, check.Reasons);
    }

    // 七個能力名稱各自對應 Base 的欄位：minimum 比該能力高 1 點就不足
    [Theory]
    [InlineData(BaseStat.Strength, "strength", 13)]
    [InlineData(BaseStat.Intelligence, "intelligence", 13)]
    [InlineData(BaseStat.Life, "life", 13)]
    [InlineData(BaseStat.Vitality, "vitality", 11)]
    [InlineData(BaseStat.Agility, "agility", 13)]
    [InlineData(BaseStat.Charisma, "charisma", 11)]
    [InlineData(BaseStat.Faith, "faith", 11)]
    public void Evaluate_ComparesEachBaseStatByName(BaseStat stat, string code, int minimum)
    {
        var target = Thief with { Id = "other", StatRequirements = [new StatRequirement(stat, minimum)] };
        var character = Warrior(level: 1, str: 12);

        Assert.Equal([$"STAT_TOO_LOW:{code}"], JobChange.Evaluate(character, target, []).Reasons);
        Assert.True(JobChange.Evaluate(character, target with { StatRequirements = [new StatRequirement(stat, minimum - 1)] }, []).Eligible);
    }

    // 職業清單用：每個條件各自報告有沒有達成
    [Fact]
    public void Evaluate_ReportsEachCondition()
    {
        var check = JobChange.Evaluate(Warrior(level: 29, str: 59), Berserker, Ch(3500));

        Assert.False(check.Current);
        Assert.False(check.LevelMet);
        Assert.True(check.ParentProficiencyMet);
        Assert.Equal([new StatCheck(BaseStat.Strength, 60, false)], check.Stats);
    }

    [Fact]
    public void Evaluate_NoParent_ParentProficiencyMet() =>
        Assert.True(JobChange.Evaluate(Warrior(level: 1), Thief, []).ParentProficiencyMet);

    [Fact]
    public void Evaluate_MissingProficiencyRow_CountsAsZero()
    {
        var check = JobChange.Evaluate(Warrior(), Berserker, []);

        Assert.Equal(["PARENT_PROFICIENCY_TOO_LOW"], check.Reasons);
    }

    [Fact]
    public void Evaluate_SameJob_Rejected()
    {
        var check = JobChange.Evaluate(Warrior(), new JobDefinition("warrior", "戰士", 1, null, 1, 0, [], BaseStat.Strength, Growth, null), []);

        Assert.False(check.Eligible);
        Assert.Equal(["SAME_JOB"], check.Reasons);
    }

    [Fact]
    public void Evaluate_EligibleWhenAllMet()
    {
        var check = JobChange.Evaluate(Warrior(), Berserker, Ch(3500));

        Assert.True(check.Eligible);
        Assert.Empty(check.Reasons);
    }

    [Fact]
    public void Apply_ChangesOnlyJobId()
    {
        var character = Warrior();

        Assert.Equal(character with { JobId = "thief" }, JobChange.Apply(character, Thief));
    }

    [Theory]
    [InlineData(0, 0)]
    [InlineData(-5, 0)]
    [InlineData(3499, 99)]
    [InlineData(3500, 100)]
    [InlineData(7000, 100)]
    public void Percent_CapsAtHundred(long proficiency, int expected) =>
        Assert.Equal(expected, JobProficiencyDisplay.Percent(proficiency));

    // 規格 Maximums stay after a job change：戰士基礎 HP 上限 2000 轉騎士後仍是 2000，下一級照騎士的 60～90 成長
    [Fact]
    public void JobChange_KeepsBaseMaximums()
    {
        var none = new StatRange(0, 0);
        var knight = new JobDefinition(
            "knight", "騎士", 2, "warrior", 30, 3500, [], BaseStat.Strength,
            new JobGrowth(none, none, none, none, none, none, none, MaxHealthPoints: new(60, 90), MaxManaPoints: new(4, 6)), null);

        var changed = JobChange.Apply(Warrior() with { BaseMaxHealthPoints = 2000 }, knight);
        var levelled = LevelUp.Apply(changed with { Experience = changed.NextLevelExperience + 1 }, knight, new ScriptedRandom(0.0), atSeconds: 0.0);

        Assert.Equal(2000, changed.BaseMaxHealthPoints);
        Assert.Equal(2060, levelled.Character.BaseMaxHealthPoints);
    }
}
