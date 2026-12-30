using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Tests.Domain.Adventure;

// 規格 adventure-catch-up「Gains settled between reports are kept for the next report」：一段一段的收穫合成一份
public class AwayReportTests
{
    private static readonly DateTimeOffset Start = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static AwayReport Report(
        double startSecond = 0,
        int level = 10,
        AdvanceSummary? summary = null,
        IReadOnlyList<AwayItem>? items = null,
        int discarded = 0,
        IReadOnlyList<string>? missionIds = null,
        LevelUpTotals? levelUps = null,
        MercenaryReport? mercenary = null) =>
        new(Start.AddSeconds(startSecond), level, summary ?? AdvanceSummary.Empty, items ?? [], discarded, missionIds ?? [], levelUps, mercenary);

    private static MercenaryFight Fight(int second) => new(Start.AddSeconds(second), "test-bat", MercenaryFightResult.Won, 7, 2, []);

    private static MercenaryReport Mercenary(string id, int fights, int firstSecond, int remaining = 5, bool dismissed = false) => new(
        id, "阿傭", fights, fights, fights * 7, fights * 2, 1, remaining, dismissed,
        Enumerable.Range(0, fights).Select(index => Fight(firstSecond + index)).TakeLast(5).ToList());

    private static LevelUpTotals LevelUps(int before, int after, string jobId = "warrior", long proficiencyBefore = 100, long proficiency = 400) =>
        new(before, after, new BaseStats(2, 1, 1, 0), 40, 6, jobId, proficiencyBefore, proficiency);

    [Fact]
    public void Adding_keeps_the_first_start_and_level()
    {
        var total = Report(startSecond: 0, level: 10).Add(Report(startSecond: 600, level: 12));

        Assert.Equal((Start, 10), (total.StartedAt, total.LevelBefore));
    }

    // 摘要的每個數字都相加
    [Fact]
    public void Adding_sums_every_count_of_the_summary()
    {
        var first = new AdvanceSummary(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16);
        var second = new AdvanceSummary(100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600);

        Assert.Equal(
            new AdvanceSummary(101, 202, 303, 404, 505, 606, 707, 808, 909, 1010, 1111, 1212, 1313, 1414, 1515, 1616),
            Report(summary: first).Add(Report(summary: second)).Summary);
    }

    // 道具照第一次掉落的順序、數量相加；丟棄件數相加；任務取聯集
    [Fact]
    public void Adding_groups_items_and_missions_in_first_seen_order()
    {
        var total = Report(items: [new("ore", 2), new("mushroom", 1)], discarded: 2, missionIds: ["hunt"])
            .Add(Report(items: [new("needle", 1), new("ore", 1)], discarded: 1, missionIds: ["bounty", "hunt"]));

        Assert.Equal([new AwayItem("ore", 3), new AwayItem("mushroom", 1), new AwayItem("needle", 1)], total.Items);
        Assert.Equal(3, total.DiscardedItems);
        Assert.Equal(["hunt", "bounty"], total.MissionIds);
    }

    // 升級：前值留第一次、後值取最後，成長與熟練度相加
    [Fact]
    public void Adding_level_ups_spans_both()
    {
        var total = Report(levelUps: LevelUps(9, 10)).Add(Report(levelUps: LevelUps(10, 12, proficiencyBefore: 500, proficiency: 800)));

        Assert.Equal(new LevelUpTotals(9, 12, new BaseStats(4, 2, 2, 0), 80, 12, "warrior", 100, 1_200), total.LevelUps);
    }

    // 規格「When the character changed job while the report was pending」：等級與成長全算，熟練度只算後面的職業
    [Fact]
    public void Adding_level_ups_of_another_job_keeps_the_later_proficiency()
    {
        var total = Report(levelUps: LevelUps(9, 10)).Add(Report(levelUps: LevelUps(10, 11, "mage", proficiencyBefore: 0, proficiency: 300)));

        Assert.Equal(new LevelUpTotals(9, 11, new BaseStats(4, 2, 2, 0), 80, 12, "mage", 0, 300), total.LevelUps);
    }

    // 有一段捨棄過時間，整份就是超過上限
    [Theory]
    [InlineData(false, false, false)]
    [InlineData(true, false, true)]
    [InlineData(false, true, true)]
    public void Adding_is_capped_when_either_was(bool first, bool second, bool expected)
    {
        Assert.Equal(expected, (Report() with { Capped = first }).Add(Report() with { Capped = second }).Capped);
    }

    [Fact]
    public void Adding_nothing_keeps_what_is_there()
    {
        var levelUps = LevelUps(9, 10);
        var mercenary = Mercenary("guard", 2, firstSecond: 0);

        var before = Report(levelUps: levelUps, mercenary: mercenary).Add(Report());
        var after = Report().Add(Report(levelUps: levelUps, mercenary: mercenary));

        Assert.Equal((levelUps, mercenary), (before.LevelUps, before.Mercenary));
        Assert.Equal((levelUps, mercenary), (after.LevelUps, after.Mercenary));
    }

    // 規格「The mercenary's fights from several passes」：4 場加 3 場 → 7 場、列最後五場；剩餘與解僱取最後一段
    [Fact]
    public void Adding_the_same_mercenary_sums_the_fights()
    {
        var total = Report(mercenary: Mercenary("guard", 4, firstSecond: 0, remaining: 3))
            .Add(Report(mercenary: Mercenary("guard", 3, firstSecond: 4, remaining: 0, dismissed: true))).Mercenary!;

        Assert.Equal((7, 7, 49L, 14L, 2, 0, true), (total.Fights, total.Wins, total.Experience, total.Money, total.LevelsGained, total.Remaining, total.Dismissed));
        Assert.Equal([2, 3, 4, 5, 6], total.Recent.Select(fight => (int)(fight.At - Start).TotalSeconds));
    }

    // 規格「When the mercenary under contract changed」：只留後面那一位的
    [Fact]
    public void Adding_another_mercenary_keeps_the_later_one()
    {
        var later = Mercenary("archer", 1, firstSecond: 9);

        Assert.Equal(later, Report(mercenary: Mercenary("guard", 4, firstSecond: 0)).Add(Report(mercenary: later)).Mercenary);
    }
}
