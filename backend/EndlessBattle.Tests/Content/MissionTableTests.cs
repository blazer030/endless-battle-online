using EndlessBattle.Domain.Missions;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 釘住正式內容檔裡的原版任務與任務怪；每日任務的目標池與報酬池照抄原版 mission/wog_mission_<id>.php
public class MissionTableTests
{
    private static readonly JsonGameContent Content =
        JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 原版每隻怪只在一個地點（全域是 0）：遭遇列的地點只有一個
    private static int PlaceOf(string monsterId) =>
        Content.AllEncounters.Where(row => row.MonsterId == monsterId).Select(row => row.PlaceId).Distinct().Single();

    private static IEnumerable<MissionDefinition> Regular => Content.AllMissions.Where(mission => !mission.Daily);

    private static IEnumerable<MissionDefinition> Dailies => Content.AllMissions.Where(mission => mission.Daily);

    private static readonly string[] MedalOrder = ["item-1304", "item-1305", "item-1306", "item-2222", "item-1307"];

    // 懸賞類每日任務取這些地區 meet 0 的一般怪（原版 271～274）；原版報酬是交易所物資，沿用計畫 8 的金錢
    public static TheoryData<string, int[], long[]> BountyPools => new()
    {
        { "mission-271", [3, 4], [400, 500, 600] },
        { "mission-272", [5, 6], [2400, 3000, 3600] },
        { "mission-273", [7, 13], [1000, 1250, 1500] },
        { "mission-274", [8, 16], [800, 1000, 1200] },
    };

    // 原本給薩佈雷 5 格、愛德華 6 格背包的兩個任務改給背包擴充券 ×1
    [Fact]
    public void MissionTable_BagRewardsAreTickets()
    {
        Assert.Equal(
            [new ItemQuantity("bag-expansion-ticket", 1), new ItemQuantity("item-429", 1)],
            Content.GetMission("mission-138").Rewards.Items);
        Assert.Equal([new ItemQuantity("bag-expansion-ticket", 1)], Content.GetMission("mission-208").Rewards.Items);
    }

    [Fact]
    public void MissionTable_RegularMissionsAreOriginal()
    {
        // 少的 25 個是移除的任務（規格 missions「The official missions grant no skill for now」），另外 2 個是沒有捕捉之後移除的 268、341；
        // 中央大陸怪物重做再移出 42 個（規格 central-continent-monsters）
        Assert.Equal(309 - 42, Regular.Count());
        Assert.All(Regular, mission =>
        {
            Assert.False(CustomContent.IsCustom(mission.Id));
            Assert.Equal(MissionDefinition.ExperiencePerLevel * mission.Level, mission.Experience);
            foreach (var kill in mission.Kills)
            {
                Assert.Equal(PlaceOf(kill.MonsterId), mission.PlaceId);
            }
        });
    }

    [Fact]
    public void MissionTable_HasEightDailies()
    {
        Assert.Equal(
            ["mission-222", "mission-223", "mission-224", "mission-225", "mission-271", "mission-272", "mission-273", "mission-274"],
            Dailies.Select(mission => mission.Id));

        var patrol = Content.GetMission("mission-222");
        Assert.Equal(("全國冒險者工會", "[每日]治安維持任務", 50), (patrol.Giver, patrol.Title, patrol.Level));
        Assert.Equal(
            [
                new KillTarget("monster-1001", 6), new KillTarget("monster-1003", 6), new KillTarget("monster-19", 6),
                new KillTarget("monster-104", 6), new KillTarget("monster-1021", 5), new KillTarget("monster-1015", 5),
                new KillTarget("monster-36", 4), new KillTarget("monster-57", 4),
            ],
            patrol.DailyKills);
        Assert.Equal(8, Content.GetMission("mission-224").DailyKills.Count);
        Assert.All(Dailies, mission => Assert.True(mission.DailyKills.Count > 0 ^ mission.DailyPets.Count > 0));
    }

    [Fact]
    public void MissionTable_HuntDailiesPayWogMedals()
    {
        Assert.Equivalent(
            MedalOrder.Select(medal => new MissionReward(0, [new ItemQuantity(medal, 1)])).ToArray(),
            Content.GetMission("mission-222").DailyRewards,
            strict: true);
        Assert.Equivalent(
            MedalOrder.Select(medal => new MissionReward(0, [new ItemQuantity("item-260", 3), new ItemQuantity(medal, 2)])).ToArray(),
            Content.GetMission("mission-224").DailyRewards,
            strict: true);
    }

    // 原版 223／225：交出攜帶中的寵物，目標池是地區 1～4／5～8 meet 0 的一般怪；報酬的寶石箱沒有匯入，只剩勳章
    [Theory]
    [InlineData("mission-223", 1, 4)]
    [InlineData("mission-225", 5, 8)]
    public void MissionTable_PetDailiesUseMeetZeroMonsters(string missionId, int firstPlace, int lastPlace)
    {
        var mission = Content.GetMission(missionId);

        var expected = Content.AllMonsters.Where(monster => !CustomContent.IsCustom(monster.Id))
            .Where(monster => PlaceOf(monster.Id) >= firstPlace && PlaceOf(monster.Id) <= lastPlace && monster.Meet == 0 && monster.MissionId is null)
            .Select(monster => monster.Id)
            .ToList();
        Assert.NotEmpty(expected);
        Assert.Equal(expected, mission.DailyPets);
        Assert.Empty(mission.DailyKills);
        Assert.Equivalent(
            MedalOrder.Select(medal => new MissionReward(0, [new ItemQuantity(medal, 1)])).ToArray(),
            mission.DailyRewards,
            strict: true);
    }

    // 寵物獎勵保留原版物種，level 是寵物等級 1（原版倍率 530 列在 gaps.md）
    [Fact]
    public void MissionTable_PetRewardKeepsOriginalSpecies()
    {
        var mission = Content.GetMission("mission-312");

        Assert.Equal(("野獸之力高級接待 狼獸塔洛斯", "血之監視者", 4500), (mission.Giver, mission.Title, mission.Level));
        Assert.Equal(new PetReward("monster-417", 1), mission.Rewards.Pet);
    }

    [Theory]
    [MemberData(nameof(BountyPools))]
    public void MissionTable_BountyPoolsAreMeetZeroTimesFiveToSeven(string missionId, int[] placeIds, long[] money)
    {
        var mission = Content.GetMission(missionId);
        var expectedKills = Content.AllMonsters.Where(monster => !CustomContent.IsCustom(monster.Id))
            .Where(monster => placeIds.Contains(PlaceOf(monster.Id)) && monster.Meet == 0 && monster.MissionId is null)
            .SelectMany(monster => new[] { 5, 6, 7 }.Select(count => new KillTarget(monster.Id, count)))
            .ToList();

        Assert.NotEmpty(expectedKills);
        Assert.Equal(expectedKills, mission.DailyKills);
        Assert.Equal(money, mission.DailyRewards.Select(reward => reward.Money));
        Assert.All(mission.DailyRewards, reward => Assert.Empty(reward.Items));
    }

    [Fact]
    public void MissionTable_MissionMonstersBelongToOneMission()
    {
        var missionMonsters = Content.AllMonsters.Where(monster => monster.MissionId is not null).ToList();

        // 少的 monster-473、monster-475、monster-476、monster-479、monster-480、monster-481、monster-483、monster-485、monster-490、monster-435 是移除的 mission-319、
        // mission-324、mission-322、mission-329（兩隻）、mission-330、mission-333、mission-336、mission-339、mission-268 的任務怪；
        // 中央大陸怪物重做再移出 8 隻（規格 central-continent-monsters）
        Assert.Equal(96 - 8, missionMonsters.Count);
        Assert.All(missionMonsters, monster =>
        {
            var owner = Content.GetMission(monster.MissionId!);
            Assert.False(owner.Daily);
            Assert.True(!monster.Npc || owner.Kills.Any(kill => kill.MonsterId == monster.Id));
            Assert.DoesNotContain(Dailies.SelectMany(mission => mission.DailyKills), kill => kill.MonsterId == monster.Id);
        });
        Assert.Equal(("mission-2", 4), (Content.GetMonster("monster-212").MissionId, PlaceOf("monster-212")));
    }
}
