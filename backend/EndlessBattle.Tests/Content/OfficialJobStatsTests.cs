using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 character-stats 的職業表：主能力、每級 HP／SP 成長、初階職業的起始 HP／SP
public class OfficialJobStatsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    public static TheoryData<string, BaseStat, int, int, int, int, int?, int?> Jobs => new()
    {
        { "job-6", BaseStat.Strength, 40, 60, 2, 4, 350, 60 },
        { "job-7", BaseStat.Intelligence, 25, 40, 8, 12, 250, 120 },
        { "job-8", BaseStat.Agility, 30, 45, 3, 6, 300, 70 },
        { "job-9", BaseStat.Spirit, 30, 45, 6, 10, 300, 100 },
        { "job-10", BaseStat.Strength, 45, 70, 2, 4, null, null },
        { "job-11", BaseStat.Strength, 60, 90, 4, 6, null, null },
        { "job-12", BaseStat.Intelligence, 25, 45, 12, 18, null, null },
        { "job-13", BaseStat.Intelligence, 35, 55, 10, 14, null, null },
        { "job-14", BaseStat.Agility, 35, 55, 4, 8, null, null },
        { "job-15", BaseStat.Agility, 45, 65, 3, 6, null, null },
        { "job-16", BaseStat.Spirit, 30, 50, 8, 12, null, null },
        { "job-17", BaseStat.Spirit, 40, 60, 6, 10, null, null },
    };

    [Theory]
    [MemberData(nameof(Jobs))]
    public void OfficialJobs_HaveMainStatHealthAndManaGrowth(
        string jobId, BaseStat mainStat, int healthMinimum, int healthMaximum, int manaMinimum, int manaMaximum, int? startingHealth, int? startingMana)
    {
        var job = Content.GetJob(jobId);

        Assert.Equal(mainStat, job.MainStat);
        Assert.Equal(new StatRange(healthMinimum, healthMaximum), job.Growth.MaxHealthPoints);
        Assert.Equal(new StatRange(manaMinimum, manaMaximum), job.Growth.MaxManaPoints);
        Assert.Equal(startingHealth, job.Starting?.MaxHealthPoints);
        Assert.Equal(startingMana, job.Starting?.MaxManaPoints);
    }

    [Fact]
    public void OfficialJobs_EveryFirstTierJobHasStartingValues() =>
        Assert.All(Content.AllJobs, job => Assert.Equal(job.Tier == 1, job.Starting is not null));

    // design「數字（使用者同意先用）」的四項成長：力量／智力／敏捷／精神，各是 [min, max]
    public static TheoryData<string, int[]> Growth => new()
    {
        { "job-6", [2, 3, 0, 1, 1, 1, 1, 1] },
        { "job-7", [0, 1, 2, 3, 1, 1, 1, 1] },
        { "job-8", [1, 1, 0, 1, 2, 3, 1, 1] },
        { "job-9", [1, 1, 1, 1, 0, 1, 2, 3] },
        { "job-10", [3, 5, 0, 1, 1, 3, 1, 2] },
        { "job-11", [3, 4, 1, 2, 1, 2, 1, 2] },
        { "job-12", [0, 1, 3, 5, 1, 2, 2, 2] },
        { "job-13", [1, 2, 3, 4, 1, 1, 2, 2] },
        { "job-14", [1, 3, 0, 1, 3, 5, 1, 2] },
        { "job-15", [2, 3, 0, 1, 3, 4, 1, 2] },
        { "job-16", [0, 1, 1, 2, 2, 2, 3, 5] },
        { "job-17", [2, 2, 1, 2, 1, 1, 3, 4] },
    };

    [Theory]
    [MemberData(nameof(Growth))]
    public void OfficialJobs_GrowthMatchesTheTable(string jobId, int[] ranges)
    {
        var growth = Content.GetJob(jobId).Growth;

        Assert.Equal(
            [new StatRange(ranges[0], ranges[1]), new StatRange(ranges[2], ranges[3]), new StatRange(ranges[4], ranges[5]), new StatRange(ranges[6], ranges[7])],
            new[] { growth.Strength, growth.Intelligence, growth.Agility, growth.Spirit });
    }

    // job-bonuses 設計「12 個職業的示意數字」：全部是百分比，依表上的順序
    public static TheoryData<string, string> Bonuses => new()
    {
        { "job-6", "Strength +10, PhysicalArmor +10" },
        { "job-7", "Intelligence +10, MagicCritical +10" },
        { "job-8", "Agility +10, Evasion +10" },
        { "job-9", "Spirit +10, StatusResistance +10" },
        { "job-10", "Strength +15, PhysicalCritical +15, Spirit -10" },
        { "job-11", "Strength +5, PhysicalArmor +20, MagicArmor +10, Evasion -10" },
        { "job-12", "Intelligence +15, MagicCritical +15, PhysicalArmor -10" },
        { "job-13", "Intelligence +10, MagicResistance +20, MagicArmor +10" },
        { "job-14", "Agility +15, PhysicalCritical +20, PhysicalArmor -10" },
        { "job-15", "Agility +10, Strength +5, Hit +10" },
        { "job-16", "Spirit +10, Evasion +15, MagicCriticalResistance +10" },
        { "job-17", "Spirit +10, Strength +5, StatusResistance +15" },
    };

    [Theory]
    [MemberData(nameof(Bonuses))]
    public void OfficialJobs_HaveTheDesignedBonuses(string jobId, string bonuses)
    {
        var job = Content.GetJob(jobId);

        Assert.All(job.Bonuses, bonus => Assert.Equal(JobBonusKind.Percent, bonus.Kind));
        Assert.Equal(bonuses, string.Join(", ", job.Bonuses.Select(bonus => $"{bonus.Target} {bonus.Value:+0;-0}")));
    }

    // 規格 job-proficiency-levels「Job content carries level costs and proficiency requirements」的「The official content」：
    // 每個職業的門檻都是 4,000／6,000／9,000／13,000／18,000；一階沒有條件，二階要 parentId 那個職業 Lv 3
    // 規格 job-mastery-rewards「Official content」：戰士五級都是力量 +10（固定值）
    [Fact]
    public void Load_OfficialJobsCarryLevelBonuses()
    {
        Assert.Equal(Enumerable.Repeat(new JobBonus(JobBonusTarget.Strength, JobBonusKind.Flat, 10), 5), Content.GetJob("job-6").ProficiencyLevelBonuses);
        Assert.All(Content.AllJobs, job => Assert.Equal(5, job.ProficiencyLevelBonuses.Count));
    }

    // 規格同一條：12 個職業都有奧義、都只有一級；戰士的是被動
    [Fact]
    public void Load_OfficialJobsCarryMasterySkills()
    {
        var masteries = Content.AllJobs.Select(job => Content.GetSkill(job.MasterySkillId ?? throw new InvalidOperationException($"{job.Id} 沒有奧義"))).ToList();

        Assert.Equal(12, masteries.Count);
        Assert.All(masteries, skill => Assert.Equal(1, skill.MaxLevel));
        Assert.Equal(SkillType.Passive, Content.GetSkill(Content.GetJob("job-6").MasterySkillId!).Type);
    }

    // 規格同一條：職業內容不再有 unlockLevel、proficiencyRequired（正式與測試內容都是）
    [Theory]
    [InlineData("content")]
    [InlineData("EndlessBattle.Tests/TestContent")]
    public void JobsFiles_HaveNoRemovedFields(string directory)
    {
        var text = File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, directory, "jobs.json"));

        Assert.DoesNotContain("\"unlockLevel\"", text, StringComparison.Ordinal);
        Assert.DoesNotContain("\"proficiencyRequired\"", text, StringComparison.Ordinal);
    }

    [Fact]
    public void Load_OfficialJobsCarryProficiencyRequirements()
    {
        Assert.Empty(Content.GetJob("job-6").ProficiencyRequirements);
        Assert.Equal([new ProficiencyRequirement("job-6", 3)], Content.GetJob("job-10").ProficiencyRequirements);
        Assert.All(Content.AllJobs, job =>
        {
            Assert.Equal([4000, 6000, 9000, 13000, 18000], job.ProficiencyLevelCosts);
            Assert.Equal(job.ParentId is null ? [] : [new ProficiencyRequirement(job.ParentId, 3)], job.ProficiencyRequirements);
        });
    }
}
