using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Progression;

// 規格 level-up-popup「Responses that gain levels carry a level-up report」：一份回報由同一批升級事件加總
public class LevelUpReportTests
{
    private static readonly StatRange Range = new(1, 1);

    // 戰士：五級門檻 4,000／6,000／9,000／13,000／18,000（合計 50,000），奧義是 mastery（不屈）
    private static readonly JobDefinition Warrior =
        new JobDefinition("warrior", "戰士", Tier: 1, ParentId: null, StatRequirements: [], BaseStat.Strength,
            new JobGrowth(Range, Range, Range, Range, Range, Range), Starting: null, TestJobs.WarriorDamage)
        {
            ProficiencyLevelCosts = [4000, 6000, 9000, 13000, 18000],
            MasterySkillId = "mastery",
        };

    private static string SkillName(string skillId) => skillId == "mastery" ? "不屈" : throw new ArgumentException(skillId);

    private static LevelUpEvent Event(int level, long proficiency, BaseStats? growth = null, int health = 40, int mana = 6) =>
        new(1.0, level, growth ?? new BaseStats(1, 1, 1, 1), health, mana, proficiency, "戰士", 0, 0, null);

    [Fact]
    public void 沒升級是null() =>
        Assert.Null(LevelUpReport.From([], levelBefore: 9, Warrior, proficiencyBefore: 3_500, SkillName));

    // 規格「Three levels in one offline settlement」：Lv 9 的戰士 3,500 點，三級各 400 → 1,200、熟練度 Lv 0 → 1
    [Fact]
    public void 三級的成長與熟練度相加()
    {
        LevelUpEvent[] events =
        [
            Event(10, 400, new BaseStats(2, 0, 1, 1), health: 40, mana: 6),
            Event(11, 400, new BaseStats(2, 1, 2, 0), health: 45, mana: 6),
            Event(12, 400, new BaseStats(2, 0, 1, 1), health: 41, mana: 6),
        ];

        var report = LevelUpReport.From(events, levelBefore: 9, Warrior, proficiencyBefore: 3_500, SkillName);

        Assert.Equal(
            new LevelUpReport(9, 12, new BaseStats(6, 1, 4, 2), 126, 18, "warrior", "戰士", 1_200, 0, 1, null),
            report);
    }

    // 規格「A mission reward at the total」：已經練滿，升級給 0
    [Fact]
    public void 練滿時熟練度為零()
    {
        var report = LevelUpReport.From([Event(50, 0)], levelBefore: 49, Warrior, proficiencyBefore: 50_000, SkillName);

        Assert.Equal((49, 50, 0L), (report!.LevelBefore, report.LevelAfter, report.Proficiency));
    }

    // 3,800 點加 400 → 跨過 4,000 的門檻，熟練度 Lv 0 → 1
    [Fact]
    public void 跨過熟練度等級帶前後等級()
    {
        var report = LevelUpReport.From([Event(10, 400)], levelBefore: 9, Warrior, proficiencyBefore: 3_800, SkillName);

        Assert.Equal((0, 1, (string?)null), (report!.ProficiencyLevelBefore, report.ProficiencyLevelAfter, report.MasterySkillName));
    }

    // 規格「The level that fills the job」：差 300 點練滿 → 300、Lv 4 → 5、奧義不屈
    [Fact]
    public void 這次練滿帶奧義名稱()
    {
        var report = LevelUpReport.From([Event(30, 300)], levelBefore: 29, Warrior, proficiencyBefore: 49_700, SkillName);

        Assert.Equal((300L, 4, 5, "不屈"), (report!.Proficiency, report.ProficiencyLevelBefore, report.ProficiencyLevelAfter, report.MasterySkillName));
    }

    [Fact]
    public void 職業沒有奧義時名稱為null()
    {
        var report = LevelUpReport.From(
            [Event(30, 300)], levelBefore: 29, Warrior with { MasterySkillId = null }, proficiencyBefore: 49_700, SkillName);

        Assert.Equal((4, 5, (string?)null), (report!.ProficiencyLevelBefore, report.ProficiencyLevelAfter, report.MasterySkillName));
    }

    [Fact]
    public void 早已練滿前後都是五()
    {
        var report = LevelUpReport.From([Event(50, 0), Event(51, 0)], levelBefore: 49, Warrior, proficiencyBefore: 50_000, SkillName);

        Assert.Equal((5, 5, (string?)null), (report!.ProficiencyLevelBefore, report.ProficiencyLevelAfter, report.MasterySkillName));
    }
}
