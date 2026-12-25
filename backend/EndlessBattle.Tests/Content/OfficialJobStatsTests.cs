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

    // 原版的 12 個職業與之後新增的二轉職業；只斷言包含，新增職業時不用改總數
    private static readonly HashSet<string> OfficialJobIds = [.. Enumerable.Range(6, 13).Select(number => $"job-{number}")];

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

    // combat-stat-weights 設計「暴擊傷害是每個職業自己的數值」的暫定值：物理／魔法
    public static TheoryData<string, int, int> CriticalDamages => new()
    {
        { "job-6", 150, 130 }, { "job-7", 150, 130 }, { "job-8", 150, 130 }, { "job-9", 150, 130 },
        { "job-10", 170, 130 }, { "job-11", 140, 130 }, { "job-12", 150, 150 }, { "job-13", 150, 130 },
        { "job-14", 175, 130 }, { "job-15", 160, 130 }, { "job-16", 150, 140 }, { "job-17", 150, 130 },
    };

    [Theory]
    [MemberData(nameof(CriticalDamages))]
    public void CriticalDamage_MatchesTheDesign(string jobId, int physical, int magic) =>
        Assert.Equal(new JobCriticalDamage(physical, magic), Content.GetJob(jobId).CriticalDamage);

    // 規格 job-mastery-rewards「Official content」：每個職業五級都有獎勵；補正與獎勵的目標、方式、值都合規則。數值是內容，不在這裡釘
    [Fact]
    public void Load_OfficialJobsCarryValidBonusesForEveryLevel() =>
        Assert.All(Content.AllJobs, job =>
        {
            Assert.Equal([1, 2, 3, 4, 5], job.ProficiencyLevelBonuses.Select(entry => entry.Level).Distinct());
            Assert.Null(JobLevelBonus.FindProblem(job.ProficiencyLevelBonuses));
            Assert.Null(JobBonus.FindProblem(job.Bonuses));
        });

    // 規格同一條：每個職業都有奧義、都只有一級；戰士的是被動
    [Fact]
    public void Load_OfficialJobsCarryMasterySkills()
    {
        var masteries = Content.AllJobs.Select(job => Content.GetSkill(job.MasterySkillId ?? throw new InvalidOperationException($"{job.Id} 沒有奧義"))).ToList();

        Assert.Superset(OfficialJobIds, Content.AllJobs.Select(job => job.Id).ToHashSet());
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

    // 規格 job-proficiency-levels「Job content carries level costs and proficiency requirements」：一階沒有條件；二階的第一筆是上一階 Lv 3；
    // 由兩個一階職業轉來的二階職業在上一階之後再要求另一個職業 Lv 3，逐個列在這張表，不在表裡的二階恰好一筆
    private static readonly Dictionary<string, ProficiencyRequirement[]> MoreThanOneRequirement = new()
    {
        ["job-11"] = [new ProficiencyRequirement("job-6", 3), new ProficiencyRequirement("job-9", 3)],
        ["job-13"] = [new ProficiencyRequirement("job-7", 3), new ProficiencyRequirement("job-9", 3)],
        ["job-15"] = [new ProficiencyRequirement("job-8", 3), new ProficiencyRequirement("job-6", 3)],
        ["job-17"] = [new ProficiencyRequirement("job-9", 3), new ProficiencyRequirement("job-8", 3)],
        ["job-18"] = [new ProficiencyRequirement("job-6", 3), new ProficiencyRequirement("job-7", 3)],
        ["job-19"] = [new ProficiencyRequirement("job-7", 3), new ProficiencyRequirement("job-8", 3)],
    };

    [Fact]
    public void Load_OfficialJobsCarryProficiencyRequirements()
    {
        Assert.Empty(Content.GetJob("job-6").ProficiencyRequirements);
        Assert.Equal([new ProficiencyRequirement("job-6", 3)], Content.GetJob("job-10").ProficiencyRequirements);
        Assert.All(Content.AllJobs, job =>
        {
            Assert.Equal([4000, 6000, 9000, 13000, 18000], job.ProficiencyLevelCosts);
            if (job.ParentId is null)
            {
                Assert.Empty(job.ProficiencyRequirements);
                return;
            }

            Assert.Equal(new ProficiencyRequirement(job.ParentId, 3), job.ProficiencyRequirements[0]);
            Assert.Equal(MoreThanOneRequirement.GetValueOrDefault(job.Id) ?? [new ProficiencyRequirement(job.ParentId, 3)], job.ProficiencyRequirements);
        });
    }
}
