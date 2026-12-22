using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Missions;

public class KillCounterTests
{
    private static readonly DateTimeOffset Now = new(2026, 10, 22, 3, 0, 0, TimeSpan.Zero);

    private static readonly DateTimeOffset Accepted = Now.AddHours(-1);

    private static Kill Killed(string monsterId, DateTimeOffset at) => new(monsterId, MonsterLevel: 1, PlaceId: 1, at);

    // 兩個未達成的任務都要測試雪精：一次擊殺兩邊各 +1（WOG 只算其中一個，裁定全部都算）；
    // 同樣要雪精但已達成的維持不動，目標不同的狼任務不動
    [Fact]
    public void KillCounter_CountsEveryMatchingMission()
    {
        var hunt = TrackedMissions.Single("test-hunt", "測試討伐", "test-sprite", Required: 3, Progress: 0, AcceptedAt: Accepted, ExpiresAt: null);
        var bounty = TrackedMissions.Single("test-sprite-bounty", "測試懸賞", "test-sprite", Required: 2, Progress: 1, AcceptedAt: Accepted, ExpiresAt: null);
        var reached = TrackedMissions.Single("sprite-reached", "已達成", "test-sprite", Required: 2, Progress: 2, AcceptedAt: Accepted, ExpiresAt: null);
        var wolves = TrackedMissions.Single("test-skill-reward", "測試傳授", "test-wolf", Required: 2, Progress: 0, AcceptedAt: Accepted, ExpiresAt: null);

        var result = KillCounter.Apply([hunt, reached, bounty, wolves], Killed("test-sprite", Now));

        TrackedMissions.AssertSame([hunt.WithProgress(1), reached, bounty.WithProgress(2), wolves], result.Missions);
        TrackedMissions.AssertSame([hunt.WithProgress(1), bounty.WithProgress(2)], result.Advanced);
    }

    // 嚴格早於 ExpiresAt 才計入：剛好在重置時刻打完不算，前一刻算
    [Fact]
    public void KillCounter_IgnoresKillsAtOrAfterExpiry()
    {
        var daily = TrackedMissions.Single("test-daily", "測試每日", "test-sprite", Required: 2, Progress: 0, AcceptedAt: Accepted, ExpiresAt: Now);

        var atExpiry = KillCounter.Apply([daily], Killed("test-sprite", Now));
        var justBefore = KillCounter.Apply([daily], Killed("test-sprite", Now.AddTicks(-1)));

        TrackedMissions.AssertSame([daily], atExpiry.Missions);
        Assert.Empty(atExpiry.Advanced);
        TrackedMissions.AssertSame([daily.WithProgress(1)], justBefore.Advanced);
    }

    // 接取之前打完的不算，接取當下（含）起才計入
    [Fact]
    public void KillCounter_IgnoresKillsBeforeAcceptance()
    {
        var hunt = TrackedMissions.Single("test-hunt", "測試討伐", "test-sprite", Required: 3, Progress: 0, AcceptedAt: Now, ExpiresAt: null);

        var before = KillCounter.Apply([hunt], Killed("test-sprite", Now.AddTicks(-1)));
        var atAcceptance = KillCounter.Apply([hunt], Killed("test-sprite", Now));

        TrackedMissions.AssertSame([hunt], before.Missions);
        Assert.Empty(before.Advanced);
        TrackedMissions.AssertSame([hunt.WithProgress(1)], atAcceptance.Advanced);
    }

    // 任務怪也要等接取之後才出現
    [Fact]
    public void KillCounter_MissionMonsterNotSpawnableBeforeAcceptance()
    {
        var chiefHunt = TrackedMissions.Single("test-chief-hunt", "測試首領", "test-sprite-chief", Required: 1, Progress: 0, AcceptedAt: Now, ExpiresAt: null);

        Assert.Empty(KillCounter.SpawnableMissionIds([chiefHunt], Now.AddTicks(-1)));
        Assert.Equal(["test-chief-hunt"], KillCounter.SpawnableMissionIds([chiefHunt], Now));
    }

    // 每日任務以紀錄的週期算到下一個 09:00（01:00 UTC）為止，不看現在時間（前一天的紀錄照樣帶上，交給 ExpiresAt）；
    // 種類不符的紀錄（每日卻沒有週期）略過
    [Fact]
    public void KillCounter_TracksDailyUntilItsPeriodEnds()
    {
        var missions = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent")).AllMissions;
        var yesterday = new DateOnly(2026, 10, 21);
        var daily = missions.Single(mission => mission.Id == "test-daily");
        var kill = DailyMissions.Resolve(daily, characterId: 7, yesterday).Kills[0];
        MissionRecord[] records =
        [
            new("test-daily", MissionState.Active, [1], yesterday, Now.AddDays(-1), null),
            new("test-hunt", MissionState.Active, [2], null, Now, null),
        ];

        var tracked = KillCounter.Track(records, missions, characterId: 7, learned: []);
        var mismatched = KillCounter.Track([records[0] with { DailyPeriod = null }], missions, characterId: 7, learned: []);

        TrackedMissions.AssertSame(
            [
                TrackedMissions.Single("test-daily", "測試每日", kill.MonsterId, kill.Count, 1, Now.AddDays(-1), new DateTimeOffset(2026, 10, 22, 1, 0, 0, TimeSpan.Zero)),
                TrackedMissions.Single("test-hunt", "測試討伐", "test-sprite", 3, 2, Now, null),
            ],
            tracked);
        Assert.Empty(mismatched);
    }

    private static readonly MissionDefinition FakesDefinition = new(
        "mission-29", "公會", "冒牌傳說", "說明", "謝謝", 1, 1, false, [new KillTarget("monster-111", 3), new KillTarget("monster-112", 3)], [],
        new MissionRequirements(), new MissionReward(0, []), [], []);

    private static ActiveMission Fakes(int heroes, int summoners) => new(
        "mission-29", "冒牌傳說",
        [new MissionTarget("monster-111", Required: 3, heroes), new MissionTarget("monster-112", Required: 3, summoners)],
        Accepted, ExpiresAt: null);

    [Fact]
    public void KillCounter_CountsTargetsSeparately()
    {
        var result = KillCounter.Apply([Fakes(heroes: 2, summoners: 1)], Killed("monster-112", Now));

        Assert.Equal([2, 2], result.Missions.Single().Targets.Select(target => target.Progress));
        Assert.Equal([2, 2], result.Advanced.Single().Targets.Select(target => target.Progress));
    }

    [Fact]
    public void KillCounter_FullTargetDoesNotCount()
    {
        var result = KillCounter.Apply([Fakes(heroes: 3, summoners: 1)], Killed("monster-111", Now));

        Assert.Equal([3, 1], result.Missions.Single().Targets.Select(target => target.Progress));
        Assert.Empty(result.Advanced);
    }

    // spec 的任務 29 範例：進度 3、1，先打已滿的目標再打未滿的，變 3、2，還不能回報
    [Fact]
    public void KillCounter_Mission29NotReadyWhileATargetIsShort()
    {
        var afterFullTarget = KillCounter.Apply([Fakes(heroes: 3, summoners: 1)], Killed("monster-111", Now));
        var afterOpenTarget = KillCounter.Apply(afterFullTarget.Missions, Killed("monster-112", Now));

        IReadOnlyList<int> progress = [.. afterOpenTarget.Missions.Single().Targets.Select(target => target.Progress)];
        Assert.Equal([3, 2], progress);
        var record = new MissionRecord("mission-29", MissionState.Active, progress, null, Accepted, null);
        Assert.False(MissionBoard.Ready(DailyMissions.Resolve(FakesDefinition, characterId: 7, period: null), record));
    }

    [Fact]
    public void KillCounter_MissionStaysOpenUntilEveryTargetIsFull()
    {
        Assert.Contains("mission-29", KillCounter.SpawnableMissionIds([Fakes(heroes: 3, summoners: 2)], Now));
        Assert.Empty(KillCounter.SpawnableMissionIds([Fakes(heroes: 3, summoners: 3)], Now));
    }

    [Fact]
    public void KillCounter_TracksEveryTargetWithItsOwnProgress()
    {
        var mission = FakesDefinition;

        var tracked = KillCounter.Track([new MissionRecord("mission-29", MissionState.Active, [3, 1], null, Now, null)], [mission], characterId: 7, learned: []);

        Assert.Equal(
            [new MissionTarget("monster-111", 3, 3), new MissionTarget("monster-112", 3, 1)],
            tracked.Single().Targets);
    }

    // 內容拿掉的任務：進行中的紀錄不追蹤，冒險照常打（規格 missions「The official missions grant no skill for now」）
    [Fact]
    public void KillCounter_SkipsRecordsOfMissionsNoLongerInTheContent()
    {
        var tracked = KillCounter.Track(
            [new MissionRecord("mission-319", MissionState.Active, [0], null, Now, null), new MissionRecord("mission-29", MissionState.Active, [3, 1], null, Now, null)],
            [FakesDefinition], characterId: 7, learned: []);

        Assert.Equal(["mission-29"], tracked.Select(mission => mission.MissionId));
    }

    [Fact]
    public void KillCounter_DoesNotTrackMissionWithEveryTargetFull()
    {
        var mission = FakesDefinition;

        var tracked = KillCounter.Track([new MissionRecord("mission-29", MissionState.Active, [3, 3], null, Now, null)], [mission], characterId: 7, learned: []);

        Assert.Empty(tracked);
    }

    [Theory]
    [InlineData(0, true)]
    [InlineData(1, true)]
    [InlineData(2, false)]
    [InlineData(3, false)]
    public void KillCounter_TracksSkillTooLow(int level, bool tooLow)
    {
        var mission = FakesDefinition with { RequiredSkill = new RequiredSkill("burst", 2) };
        IReadOnlyList<LearnedSkill> learned = level == 0 ? [new LearnedSkill("other", 9)] : [new LearnedSkill("burst", level)];

        var tracked = KillCounter.Track([new MissionRecord("mission-29", MissionState.Active, [0, 0], null, Now, null)], [mission], characterId: 7, learned);

        Assert.Equal(tooLow, tracked.Single().SkillTooLow);
    }

    [Fact]
    public void KillCounter_NoRequiredSkillIsNeverTooLow()
    {
        var tracked = KillCounter.Track([new MissionRecord("mission-29", MissionState.Active, [0, 0], null, Now, null)], [FakesDefinition], characterId: 7, learned: []);

        Assert.False(tracked.Single().SkillTooLow);
    }

    private static readonly MissionDefinition PetMission = new(
        "mission-268", "公會", "捕捉行動", "說明", "謝謝", 1, 1, false, [], [], new MissionRequirements(), new MissionReward(0, []), [], [])
    {
        DeliverPet = "monster-435",
    };

    [Fact]
    public void Track_IncludesPetOnlyMission()
    {
        var tracked = KillCounter.Track([new MissionRecord("mission-268", MissionState.Active, [], null, Now, null)], [PetMission], characterId: 7, learned: []);

        var mission = Assert.Single(tracked);
        Assert.Equal("mission-268", mission.MissionId);
        Assert.Empty(mission.Targets);
    }

    [Fact]
    public void Spawnable_PetMissionOpenUntilFinished()
    {
        var active = KillCounter.Track([new MissionRecord("mission-268", MissionState.Active, [], null, Now, null)], [PetMission], characterId: 7, learned: []);
        var completed = KillCounter.Track([new MissionRecord("mission-268", MissionState.Completed, [], null, Now, Now)], [PetMission], characterId: 7, learned: []);
        // 放棄會刪除紀錄
        var abandoned = KillCounter.Track([], [PetMission], characterId: 7, learned: []);

        Assert.Contains("mission-268", KillCounter.SpawnableMissionIds(active, Now));
        Assert.Empty(KillCounter.SpawnableMissionIds(completed, Now));
        Assert.Empty(KillCounter.SpawnableMissionIds(abandoned, Now));
    }

    [Fact]
    public void Spawnable_FullTargetStillAppearsWhileOtherOpen()
    {
        ActiveMission mission = new(
            "mission-307", "初探血之魔域",
            [new MissionTarget("monster-486", 5, 5), new MissionTarget("monster-487", 5, 0)],
            Accepted, ExpiresAt: null);

        Assert.Contains("mission-307", KillCounter.SpawnableMissionIds([mission], Now));
    }

    [Fact]
    public void Spawnable_ClosedWhenAllTargetsFullWithItemsLeft()
    {
        var mission = FakesDefinition with { Deliver = [new ItemQuantity("test-ore", 1)] };

        var tracked = KillCounter.Track([new MissionRecord("mission-29", MissionState.Active, [3, 3], null, Now, null)], [mission], characterId: 7, learned: []);

        Assert.Empty(KillCounter.SpawnableMissionIds(tracked, Now));
    }

    [Fact]
    public void KillCounter_NonTargetMissionMonsterDoesNotCount()
    {
        var mission = TrackedMissions.Single("mission-267", "消逝的天眼", "monster-438", Required: 8, Progress: 0, AcceptedAt: Accepted, ExpiresAt: null);

        var result = KillCounter.Apply([mission], Killed("monster-434", Now));

        TrackedMissions.AssertSame([mission], result.Missions);
        Assert.Empty(result.Advanced);
    }

    [Fact]
    public void KillCounter_PetObjectiveRequiresDelivery()
    {
        var mission = FakesDefinition with { DeliverPet = "monster-1" };

        var tracked = KillCounter.Track([new MissionRecord("mission-29", MissionState.Active, [], null, Now, null)], [mission], characterId: 7, learned: []);

        Assert.True(tracked.Single().RequiresDelivery);
    }

    // 擊殺加交付的混合任務帶上 RequiresDelivery，戰報才知道擊殺滿了還不能回報
    [Fact]
    public void KillCounter_TracksWhetherDeliveryIsRequired()
    {
        MissionDefinition Mission(string id, IReadOnlyList<ItemQuantity> deliver) => new(
            id, "村長", "標題", "說明", "謝謝", 1, 1, false, [new KillTarget("test-sprite", 3)], deliver,
            new MissionRequirements(), new MissionReward(50, []), [], []);
        MissionRecord[] records =
            [new("mixed", MissionState.Active, [0], null, Now, null), new("kill-only", MissionState.Active, [0], null, Now, null)];

        var tracked = KillCounter.Track(records, [Mission("mixed", [new ItemQuantity("test-ore", 2)]), Mission("kill-only", [])], characterId: 7, learned: []);

        Assert.Equal([("mixed", true), ("kill-only", false)], tracked.Select(mission => (mission.MissionId, mission.RequiresDelivery)));
    }
}
