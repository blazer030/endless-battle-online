using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Jobs;

public class JobChangeTests
{
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly JobGrowth Growth = new(new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1));

    private static readonly JobDamage Damage = new(new StatWeights(1.5, 0, 0.3, 0), StatWeights.None, 55);

    private static readonly int[] LevelCosts = [4000, 6000, 9000, 13000, 18000];

    private static readonly JobDefinition Warrior = Job("job-6", "戰士", null, []);
    private static readonly JobDefinition Sorcerer = Job("job-7", "術士", null, []);
    private static readonly JobDefinition Thief = Job("thief", "盜賊", null, []);
    private static readonly JobDefinition Berserker = Job("job-10", "劍士", "job-6", [new ProficiencyRequirement("job-6", 3)]);
    private static readonly JobDefinition Knight = Job("job-11", "騎士", "job-6", [new ProficiencyRequirement("job-6", 3)]);

    // 兩個條件（戰士 Lv 3、術士 Lv 2）加力量需求
    private static readonly JobDefinition Compound = Job("compound", "複合職業", "job-6", [new ProficiencyRequirement("job-6", 3), new ProficiencyRequirement("job-7", 2)])
        with { StatRequirements = [new StatRequirement(BaseStat.Strength, 60)] };

    // 條件職業有自己的門檻（每級 1,000 點）；要它 Lv 3 的職業照常是 4,000／6,000…
    private static readonly JobDefinition Apprentice = Job("apprentice", "學徒", null, []) with { ProficiencyLevelCosts = [1000, 1000, 1000, 1000, 1000] };
    private static readonly JobDefinition Journeyman = Job("journeyman", "工匠", "apprentice", [new ProficiencyRequirement("apprentice", 3)]);

    // 條件的內容順序（術士在前）與 jobId 的字母順序（job-6 在前）相反
    private static readonly JobDefinition SorcererFirst = Job("sorcerer-first", "術士優先", "job-7", [new ProficiencyRequirement("job-7", 3), new ProficiencyRequirement("job-6", 3)]);

    private static readonly IReadOnlyList<JobDefinition> Jobs = [Warrior, Sorcerer, Thief, Berserker, Knight, Compound, Apprentice, Journeyman, SorcererFirst];

    private static JobDefinition Job(string id, string name, string? parentId, IReadOnlyList<ProficiencyRequirement> requirements) =>
        new(id, name, parentId is null ? 1 : 2, parentId, [], BaseStat.Strength, Growth, null, Damage)
        {
            ProficiencyLevelCosts = LevelCosts,
            ProficiencyRequirements = requirements,
        };

    private static JobDefinition JobOf(string id) => Jobs.Single(job => job.Id == id);

    private static Character Character(string jobId = "job-6", int level = 1, int str = 12) =>
        TestCharacters.Default(1, "測試者", 1, 1, Now) with { JobId = jobId, Level = level, Base = new BaseStats(str, 12, 12, 10) };

    // 沒有裝備、沒有補正與等級獎勵時，調整後的能力就是 Base
    private static JobChangeCheck Evaluate(Character character, JobDefinition target, params JobProficiency[] proficiency) =>
        JobChange.Evaluate(character, character.Base, target, proficiency, JobOf);

    [Fact]
    public void Evaluate_TierOne_AlwaysEligible()
    {
        var check = Evaluate(Character(level: 1), Thief);

        Assert.True(check.Eligible);
        Assert.Empty(check.Reasons);
    }

    // 規格 job-change 例子表「rejection reasons」（JOB_UNKNOWN 由服務層判斷，見 JobServiceTests）
    [Fact]
    public void Evaluate_SameJob_Rejected()
    {
        var check = Evaluate(Character("job-6"), Warrior, new JobProficiency("job-6", 50_000));

        Assert.False(check.Eligible);
        Assert.Equal(["SAME_JOB"], check.Reasons);
    }

    [Fact]
    public void Evaluate_RequiredJobBelowLevel_Rejected()
    {
        var check = Evaluate(Character("job-7", level: 1), Knight);

        Assert.False(check.Eligible);
        Assert.Equal(["PROFICIENCY_LEVEL_TOO_LOW:job-6"], check.Reasons);
    }

    [Fact]
    public void Evaluate_ReportsEachUnmetRequirementThenStats()
    {
        var check = Evaluate(Character("job-6", str: 59), Compound, new JobProficiency("job-6", 19_000), new JobProficiency("job-7", 4_000));

        Assert.False(check.Eligible);
        Assert.Equal(["PROFICIENCY_LEVEL_TOO_LOW:job-7", "STAT_TOO_LOW:strength"], check.Reasons);
    }

    // 規格 job-change「rejection reasons」的順序：SAME_JOB 在前，再來是沒達到的熟練度條件
    [Fact]
    public void Evaluate_SameJobComesBeforeProficiency()
    {
        var check = Evaluate(Character("job-10"), Berserker, new JobProficiency("job-6", 3_500));

        Assert.Equal(["SAME_JOB", "PROFICIENCY_LEVEL_TOO_LOW:job-6"], check.Reasons);
    }

    // 沒達到的熟練度條件照內容順序，不照 jobId
    [Fact]
    public void Evaluate_UnmetRequirementsFollowContentOrder()
    {
        var check = Evaluate(Character("job-7"), SorcererFirst);

        Assert.Equal(["PROFICIENCY_LEVEL_TOO_LOW:job-7", "PROFICIENCY_LEVEL_TOO_LOW:job-6"], check.Reasons);
    }

    // 條件職業的等級用它自己的門檻算：學徒每級 1,000 點，3,000 點是 Lv 3（用工匠的門檻會是 Lv 0）
    [Fact]
    public void Evaluate_RequiredJobUsesItsOwnLevelCosts()
    {
        var check = Evaluate(Character("apprentice"), Journeyman, new JobProficiency("apprentice", 3_000));

        Assert.Equal([new ProficiencyRequirementCheck("apprentice", 3, 3, true)], check.Requirements);
        Assert.True(check.Eligible);
    }

    // 角色等級不是條件：1 等戰士、戰士 19,000 點（Lv 3）就能轉劍士；18,999 點（Lv 2）不行
    [Theory]
    [InlineData(19_000, true)]
    [InlineData(18_999, false)]
    public void Evaluate_OnlyTheProficiencyLevelCounts(long points, bool eligible) =>
        Assert.Equal(eligible, Evaluate(Character(level: 1), Berserker, new JobProficiency("job-6", points)).Eligible);

    // 職業清單用：每個條件報告需要的等級、角色目前的等級與有沒有達成
    [Fact]
    public void Evaluate_ReportsEachRequirementWithTheCharactersLevel()
    {
        var check = Evaluate(Character(str: 60), Compound, new JobProficiency("job-6", 12_450));

        Assert.False(check.Current);
        Assert.Equal(
            [new ProficiencyRequirementCheck("job-6", 3, 2, false), new ProficiencyRequirementCheck("job-7", 2, 0, false)],
            check.Requirements);
        Assert.Equal([new StatCheck(BaseStat.Strength, 60, true)], check.Stats);
    }

    // 四個能力名稱各自對應 Base 的欄位：minimum 比該能力高 1 點就不足
    [Theory]
    [InlineData(BaseStat.Strength, "strength", 13)]
    [InlineData(BaseStat.Intelligence, "intelligence", 13)]
    [InlineData(BaseStat.Agility, "agility", 13)]
    [InlineData(BaseStat.Spirit, "spirit", 11)]
    public void Evaluate_ComparesEachBaseStatByName(BaseStat stat, string code, int minimum)
    {
        var target = Thief with { Id = "other", StatRequirements = [new StatRequirement(stat, minimum)] };
        var character = Character(level: 1, str: 12);

        Assert.Equal([$"STAT_TOO_LOW:{code}"], Evaluate(character, target).Reasons);
        Assert.True(Evaluate(character, target with { StatRequirements = [new StatRequirement(stat, minimum - 1)] }).Eligible);
    }

    // 規格 job-change「Job change conditions」：能力條件比調整後的能力（裝備、等級獎勵與補正都算），不是 Base；自己 46、調整後 61 過 60
    [Theory]
    [InlineData(61, true)]
    [InlineData(56, false)]
    public void Evaluate_ComparesTheAdjustedStats(int adjustedStrength, bool eligible)
    {
        var target = Thief with { Id = "strong", StatRequirements = [new StatRequirement(BaseStat.Strength, 60)] };
        var character = Character(str: 46);

        var check = JobChange.Evaluate(character, character.Base with { Strength = adjustedStrength }, target, [], JobOf);

        Assert.Equal(eligible, check.Eligible);
        Assert.Equal([new StatCheck(BaseStat.Strength, 60, eligible)], check.Stats);
    }

    [Fact]
    public void Apply_ChangesOnlyJobId()
    {
        var character = Character();

        Assert.Equal(character with { JobId = "thief" }, JobChange.Apply(character, Thief));
    }

    // 規格 Maximums stay after a job change：戰士基礎 HP 上限 2000 轉騎士後仍是 2000，下一級照騎士的 60～90 成長
    [Fact]
    public void JobChange_KeepsBaseMaximums()
    {
        var none = new StatRange(0, 0);
        var knight = new JobDefinition(
            "knight", "騎士", 2, "warrior", [], BaseStat.Strength,
            new JobGrowth(none, none, none, none, MaxHealthPoints: new(60, 90), MaxManaPoints: new(4, 6)), null, Damage);

        var changed = JobChange.Apply(Character() with { BaseMaxHealthPoints = 2000 }, knight);
        var levelled = LevelUp.Apply(changed with { Experience = changed.NextLevelExperience + 1 }, knight, (_, _) => EquipmentBonus.Zero, new ScriptedRandom(0.0), atSeconds: 0.0, proficiency: 0, jobExperienceMultiplier: 1, masterySkillName: null);

        Assert.Equal(2000, changed.BaseMaxHealthPoints);
        Assert.Equal(2060, levelled.Character.BaseMaxHealthPoints);
    }
}
