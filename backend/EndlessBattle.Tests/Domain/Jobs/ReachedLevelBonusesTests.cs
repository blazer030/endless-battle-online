using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Domain.Jobs;

// 規格 job-mastery-rewards「Reached level bonuses of every job apply permanently」例子表「levels reached per job」
public class ReachedLevelBonusesTests
{
    private static readonly JobGrowth Growth = new(new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1), new(0, 1));

    private static readonly JobDamage Damage = new(new StatWeights(1, 0, 0, 0), StatWeights.None, 70);

    private static readonly JobBonus StrengthTen = new(JobBonusTarget.Strength, JobBonusKind.Flat, 10);

    private static readonly JobBonus ArmorTwoPercent = new(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 2);

    private static readonly JobBonus[] Mixed =
    [
        new(JobBonusTarget.Agility, JobBonusKind.Flat, 5),
        new(JobBonusTarget.Evasion, JobBonusKind.Flat, 50),
        new(JobBonusTarget.Agility, JobBonusKind.Percent, 3),
        new(JobBonusTarget.Evasion, JobBonusKind.Flat, 50),
        new(JobBonusTarget.Agility, JobBonusKind.Percent, 3),
    ];

    private static readonly IReadOnlyList<JobDefinition> Jobs =
    [
        Job("job-6", [StrengthTen, StrengthTen, StrengthTen, StrengthTen, StrengthTen]),
        Job("job-11", [ArmorTwoPercent, ArmorTwoPercent, ArmorTwoPercent, ArmorTwoPercent, ArmorTwoPercent]),
        Job("mixed", Mixed),
        Job("mastered", Mixed) with { MasterySkillId = "mastery" },
        Job("cheap", [StrengthTen, StrengthTen, StrengthTen, StrengthTen, StrengthTen]) with { ProficiencyLevelCosts = [1000, 1000, 1000, 1000, 1000] },
    ];

    private static JobDefinition Job(string id, IReadOnlyList<JobBonus> levelBonuses) =>
        new(id, id, 1, null, [], BaseStat.Strength, Growth, null, Damage)
        {
            ProficiencyLevelCosts = [4000, 6000, 9000, 13000, 18000],
            ProficiencyLevelBonuses = levelBonuses.Select((bonus, index) => new JobLevelBonus(index + 1, bonus)).ToList(),
        };

    // 4,000＋6,000＝10,000 點是 Lv 2；4,000＋6,000＋9,000＝19,000 點是 Lv 3；50,000 點是 Lv 5
    public static TheoryData<JobProficiency[], JobBonus[]> Table => new()
    {
        { [new("job-6", 3_999)], [] },
        { [new("job-6", 10_000)], [StrengthTen, StrengthTen] },
        { [new("job-6", 50_000), new("job-11", 4_000)], [StrengthTen, StrengthTen, StrengthTen, StrengthTen, StrengthTen, ArmorTwoPercent] },
        { [new("mixed", 19_000)], [.. Mixed.Take(3)] },
        // 每個職業用自己的門檻：同樣 4,000 點，便宜的職業（每級 1,000）是 Lv 4，job-11 是 Lv 1
        { [new("cheap", 4_000), new("job-11", 4_000)], [StrengthTen, StrengthTen, StrengthTen, StrengthTen, ArmorTwoPercent] },
    };

    [Theory]
    [MemberData(nameof(Table))]
    public void ReachedLevelBonuses_FollowTheTable(JobProficiency[] proficiency, JobBonus[] expected) =>
        Assert.Equal(expected, ReachedLevelBonuses.Of(proficiency, id => Jobs.Single(job => job.Id == id)));

    // 同一張例子表最後兩列：Lv 5 有兩筆時，Lv 4 拿到前四級的四筆、Lv 5 六筆全拿
    [Theory]
    [InlineData(32_000, 4)]
    [InlineData(50_000, 6)]
    public void ReachedLevelBonuses_TakeEveryEntryUpToTheLevel(long points, int expected)
    {
        JobLevelBonus[] entries =
        [
            new(1, new(JobBonusTarget.Strength, JobBonusKind.Percent, 1)),
            new(2, new(JobBonusTarget.Intelligence, JobBonusKind.Percent, 1)),
            new(3, new(JobBonusTarget.Strength, JobBonusKind.Percent, 2)),
            new(4, new(JobBonusTarget.Intelligence, JobBonusKind.Percent, 2)),
            new(5, new(JobBonusTarget.Strength, JobBonusKind.Percent, 2)),
            new(5, new(JobBonusTarget.Intelligence, JobBonusKind.Percent, 2)),
        ];
        var job = Job("two-in-one-level", []) with { ProficiencyLevelBonuses = entries };

        Assert.Equal(entries.Take(expected).Select(entry => entry.Bonus), ReachedLevelBonuses.Of([new("two-in-one-level", points)], _ => job));
    }

    // 規格 job-mastery-rewards「A job at proficiency level 5 grants its mastery skill」：Lv 5（50,000 點）才會，當作已學 Lv 1；沒有奧義的職業不算
    [Theory]
    [InlineData(50_000, true)]
    [InlineData(49_999, false)]
    public void MasteredSkills_NeedProficiencyLevelFive(long points, bool mastered) =>
        Assert.Equal(
            mastered ? [new LearnedSkill("mastery", 1)] : [],
            MasterySkill.Mastered([new("mastered", points), new("job-6", 50_000)], id => Jobs.Single(job => job.Id == id)));
}
