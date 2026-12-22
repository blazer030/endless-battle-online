using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.World;

// 規格 region-liberation「The liberation mission of the next star is always in progress」
public class LiberationTrackingTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 23, 3, 0, 0, TimeSpan.Zero);

    // 第 N 星要打倒 N 隻 monster-1（N 級以上）與 1 隻 monster-2；第 5 星另外要繳交
    private static readonly AreaDefinition Central = new("central", "中央大陸", [1, 2])
    {
        Stars =
        [
            AreaStar.First,
            .. Enumerable.Range(2, 4).Select(star => new AreaStar(star * 10, 1, new LiberationMission(
                $"解放 {star} 星",
                [new LiberationKill("monster-1", star, MinimumMonsterLevel: star), new LiberationKill("monster-2", 1)],
                star == 5 ? [new ItemQuantity("key", 5)] : []))),
        ],
    };

    private static readonly AreaDefinition OneStar = new("plain", "一星大區", [9]);

    private static ActiveMission Tracked(params AreaStars[] stored) => Assert.Single(LiberationTracker.Track([Central, OneStar], stored));

    private static KillResult Kill(ActiveMission mission, string monsterId, int placeId = 1) =>
        KillCounter.Apply([mission], new Kill(monsterId, MonsterLevel: 50, placeId, Now));

    [Fact]
    public void A_new_character_is_on_the_mission_of_the_second_star()
    {
        var mission = Tracked();

        Assert.Equal(("liberation:central", "解放 2 星"), (mission.MissionId, mission.Title));
        Assert.Equal([new MissionTarget("monster-1", 2, 0, MinimumMonsterLevel: 2), new MissionTarget("monster-2", 1, 0)], mission.Targets);
        Assert.Equal((null, false, false), (mission.ExpiresAt, mission.RequiresDelivery, mission.SkillTooLow));
        Assert.Equal("central", LiberationTracker.AreaIdOf(mission));
    }

    [Fact]
    public void The_mission_after_the_liberated_stars_continues_from_its_progress()
    {
        var mission = Tracked(new AreaStars("central", Unlocked: 4, Selected: 1, [3]));

        Assert.Equal("解放 5 星", mission.Title);
        Assert.Equal([3, 0], mission.Targets.Select(target => target.Progress));
        Assert.True(mission.RequiresDelivery);
    }

    // 全部解放、內容減少星數後上限超過、只要繳交，都不追蹤
    [Fact]
    public void An_area_without_open_kills_is_not_tracked()
    {
        var deliveryOnly = Central with { Stars = [AreaStar.First, new AreaStar(10, 1, new LiberationMission("交鑰匙", [], [new ItemQuantity("key", 1)]))] };
        var twoStars = Central with { Stars = Central.Stars.Take(2).ToList() };

        Assert.Empty(LiberationTracker.Track([Central], [new AreaStars("central", 5, 5, [])]));
        Assert.Empty(LiberationTracker.Track([twoStars], [new AreaStars("central", 4, 1, [])]));
        Assert.Empty(LiberationTracker.Track([deliveryOnly], []));
        Assert.Empty(LiberationTracker.Track([Central], [new AreaStars("central", 1, 1, [2, 1])]));
    }

    // 滿了的目標不再計數；全部滿了之後哪隻都不算
    [Fact]
    public void Full_targets_stop_counting()
    {
        var almost = Tracked(new AreaStars("central", 1, 1, [2, 0]));

        Assert.Empty(Kill(almost, "monster-1").Advanced);
        var full = Assert.Single(Kill(almost, "monster-2").Advanced);
        Assert.True(full.TargetsFull);
        Assert.Empty(Kill(full, "monster-2").Advanced);
    }

    // 「Kills in another area do not count」：只算在這個大區的地點打的
    [Theory]
    [InlineData(1, true)]
    [InlineData(2, true)]
    [InlineData(9, false)]
    public void Only_the_places_of_the_area_count(int placeId, bool counted) =>
        Assert.Equal(counted ? 1 : 0, Kill(Tracked(), "monster-1", placeId).Advanced.Count);

    [Fact]
    public void A_mission_of_the_board_belongs_to_no_area() =>
        Assert.Null(LiberationTracker.AreaIdOf(new ActiveMission("mission-1", "任務", [], Now, null)));
}
