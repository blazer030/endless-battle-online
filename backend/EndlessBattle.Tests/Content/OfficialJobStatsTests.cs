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

    // job-bonuses 設計「12 個職業的示意數字」去掉 combat-stat-weights 折進權重的戰鬥值補正：全部是百分比，依表上的順序
    public static TheoryData<string, string> Bonuses => new()
    {
        { "job-6", "Strength +10, PhysicalArmor +10" },
        { "job-7", "Intelligence +10" },
        { "job-8", "Agility +10" },
        { "job-9", "Spirit +10" },
        { "job-10", "Strength +15, Spirit -10" },
        { "job-11", "Strength +5, PhysicalArmor +20, MagicArmor +10" },
        { "job-12", "Intelligence +15, PhysicalArmor -10" },
        { "job-13", "Intelligence +10, MagicArmor +10" },
        // combat-weight-defaults：刺客拿掉物理護甲 −10%，物理暴擊傷害維持 175（見 CriticalDamages）
        { "job-14", "Agility +15" },
        { "job-15", "Agility +10, Strength +5" },
        { "job-16", "Spirit +10" },
        { "job-17", "Spirit +10, Strength +5" },
    };

    [Theory]
    [MemberData(nameof(Bonuses))]
    public void OfficialJobs_HaveTheDesignedBonuses(string jobId, string bonuses)
    {
        var job = Content.GetJob(jobId);

        Assert.All(job.Bonuses, bonus => Assert.Equal(JobBonusKind.Percent, bonus.Kind));
        Assert.Equal(bonuses, string.Join(", ", job.Bonuses.Select(bonus => $"{bonus.Target} {bonus.Value:+0;-0}")));
    }

    // combat-stat-weights 設計「暫定的權重表」：只列跟預設不同的戰鬥值，兩種護甲一律列出；S／I／A／P＝力量／智力／敏捷／精神。
    // combat-weight-defaults：物理暴擊抵抗與魔法暴擊全部改成新預設，所以不再列出
    public static TheoryData<string, string> Weights => new()
    {
        { "job-6", "hit S0.3 A0.7; physicalArmor S0.2; magicArmor P0.1" },
        { "job-7", "physicalArmor S0.03 A0.03; magicArmor I0.1 P0.1" },
        { "job-8", "evasion A1.1; physicalArmor A0.12; magicArmor P0.1" },
        { "job-9", "statusResistance P1.1; physicalArmor S0.03 A0.03; magicArmor P0.2" },
        { "job-10", "hit S0.3 A0.7; physicalCritical S0.3 A0.85; physicalArmor S0.22; magicArmor P0.1" },
        { "job-11", "hit S0.3 A0.7; evasion A0.9; physicalArmor S0.4; magicArmor P0.3" },
        { "job-12", "physicalArmor S0.04 A0.04; magicArmor I0.2 P0.1" },
        { "job-13", "magicResistance I0.3 P0.9; physicalArmor S0.05 A0.05; magicArmor P0.4" },
        { "job-14", "physicalCritical A1.2; physicalArmor A0.15; magicArmor P0.1" },
        { "job-15", "hit S0.2 A0.9; physicalArmor S0.15 A0.15; magicArmor P0.15" },
        { "job-16", "evasion A0.8 P0.35; magicCriticalResistance P1.1; physicalArmor A0.15; magicArmor P0.25" },
        { "job-17", "hit A0.7 P0.3; statusResistance P1.15; physicalArmor S0.2; magicArmor P0.25" },
    };

    // combat-weight-defaults「12 個職業全部改成新預設」（之後新增的職業也是）：物理暴擊抵抗只看力量 1、魔法暴擊只看智力 1；術士與魔導師的魔法護甲仍摻智力
    [Fact]
    public void CombatWeights_CriticalValuesUseTheNewDefaults()
    {
        var jobs = Content.AllJobs.Where(job => job.Tier == 1 || job.Tier == 2).ToList();

        Assert.Superset(OfficialJobIds, jobs.Select(job => job.Id).ToHashSet());
        Assert.All(jobs, job => Assert.Equal(
            (new StatWeights(1, 0, 0, 0), new StatWeights(0, 1, 0, 0)),
            (job.CombatWeights.PhysicalCriticalResistance, job.CombatWeights.MagicCritical)));
        Assert.All(new[] { "job-7", "job-12" }, id => Assert.True(Content.GetJob(id).CombatWeights.MagicArmor.Intelligence > 0));
    }

    [Theory]
    [MemberData(nameof(Weights))]
    public void CombatWeights_MatchTheDesignTable(string jobId, string weights)
    {
        var job = Content.GetJob(jobId).CombatWeights;
        var fallback = CombatWeights.Default;
        (string Key, StatWeights Job, StatWeights Default)[] rows =
        [
            ("hit", job.Hit, fallback.Hit),
            ("evasion", job.Evasion, fallback.Evasion),
            ("physicalCritical", job.PhysicalCritical, fallback.PhysicalCritical),
            ("magicCritical", job.MagicCritical, fallback.MagicCritical),
            ("physicalCriticalResistance", job.PhysicalCriticalResistance, fallback.PhysicalCriticalResistance),
            ("magicCriticalResistance", job.MagicCriticalResistance, fallback.MagicCriticalResistance),
            ("magicResistance", job.MagicResistance, fallback.MagicResistance),
            ("statusResistance", job.StatusResistance, fallback.StatusResistance),
            ("physicalArmor", job.PhysicalArmor, fallback.PhysicalArmor),
            ("magicArmor", job.MagicArmor, fallback.MagicArmor),
        ];

        Assert.Equal(weights, string.Join("; ", rows.Where(row => row.Job != row.Default).Select(row => $"{row.Key} {Describe(row.Job)}")));
    }

    private static string Describe(StatWeights weights) =>
        string.Join(" ", new[] { ("S", weights.Strength), ("I", weights.Intelligence), ("A", weights.Agility), ("P", weights.Spirit) }
            .Where(part => part.Item2 > 0)
            .Select(part => $"{part.Item1}{part.Item2.ToString(System.Globalization.CultureInfo.InvariantCulture)}"));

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

    private static readonly JobBonusTarget[] Ratings =
    [
        JobBonusTarget.Hit, JobBonusTarget.Evasion, JobBonusTarget.PhysicalCritical, JobBonusTarget.MagicCritical,
        JobBonusTarget.PhysicalCriticalResistance, JobBonusTarget.MagicCriticalResistance, JobBonusTarget.MagicResistance, JobBonusTarget.StatusResistance,
    ];

    // 規格 combat-stat-weights「Jobs define combat weights」最後一句：職業補正不以戰鬥值為目標，熟練度獎勵加在戰鬥值的固定值都是 10
    [Fact]
    public void NoJobBonusTargetsARating() =>
        Assert.All(Content.AllJobs, job => Assert.DoesNotContain(job.Bonuses, bonus => Ratings.Contains(bonus.Target)));

    [Fact]
    public void RatingLevelBonusesAreTen() =>
        Assert.All(
            Content.AllJobs.SelectMany(job => job.ProficiencyLevelBonuses).Select(entry => entry.Bonus).Where(bonus => bonus.Kind == JobBonusKind.Flat && Ratings.Contains(bonus.Target)),
            bonus => Assert.Equal(10, bonus.Value));

    // 規格 job-proficiency-levels「Job content carries level costs and proficiency requirements」的「The official content」：
    // 每個職業的門檻都是 4,000／6,000／9,000／13,000／18,000；一階沒有條件，二階要 parentId 那個職業 Lv 3
    // 規格 job-mastery-rewards「Official content」：戰士五級都是力量 +10（固定值）
    [Fact]
    public void Load_OfficialJobsCarryLevelBonuses()
    {
        Assert.Equal(Enumerable.Repeat(new JobBonus(JobBonusTarget.Strength, JobBonusKind.Flat, 10), 5), Content.GetJob("job-6").ProficiencyLevelBonuses.Select(entry => entry.Bonus));
        Assert.All(Content.AllJobs, job => Assert.Equal(5, job.ProficiencyLevelBonuses.Count));
    }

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
