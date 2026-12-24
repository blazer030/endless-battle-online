using System.Text.Json.Nodes;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 missions「Board details for the mission board screen」：測試內容的任務轉成回應
public class MissionResponseTests
{
    private static readonly JsonGameContent Content = DeliveryMissionContent.Load();
    private static readonly DateTimeOffset Now = new(2026, 11, 15, 3, 0, 0, TimeSpan.Zero);

    private static MissionEntry Entry(MissionDefinition mission, MissionState? state)
    {
        var record = state is { } current ? new MissionRecord(mission.Id, current, [], null, Now.AddHours(-2), current == MissionState.Completed ? Now : null) : null;
        return new MissionEntry(mission, DailyMissions.Resolve(mission, 1, null), record, false, null);
    }

    private static MissionResponse Respond(MissionDefinition mission, MissionState? state = null, params LearnedSkill[] learned) =>
        Respond(Content, mission, state, learned);

    private static MissionResponse Respond(JsonGameContent content, MissionDefinition mission, MissionState? state, LearnedSkill[] learned)
    {
        var entry = Entry(mission, state);
        IReadOnlyList<MissionEntry> available = state is null ? [entry] : [];
        IReadOnlyList<MissionEntry> active = state == MissionState.Active ? [entry] : [];
        IReadOnlyList<MissionEntry> completed = state == MissionState.Completed ? [entry] : [];
        var board = new MissionBoardView(available, active, completed, Now.AddHours(22), new Dictionary<string, int>(), null, learned);
        var response = MissionEndpoints.ToResponse(board, content);
        return Assert.Single([.. response.Available, .. response.Active, .. response.Completed]);
    }

    private static MissionDefinition Mission(string id) => Content.GetMission(id);

    [Fact]
    public void CompletionMessage_OnlyForCompletedMissionsWithAMessage()
    {
        Assert.Equal("感謝您的努力", Respond(Mission(DeliveryMissionContent.WithMessage), MissionState.Completed).CompletionMessage);
        Assert.Null(Respond(Mission(DeliveryMissionContent.WithoutMessage), MissionState.Completed).CompletionMessage);
        Assert.Null(Respond(Mission(DeliveryMissionContent.WithMessage)).CompletionMessage);
        Assert.Null(Respond(Mission(DeliveryMissionContent.WithMessage), MissionState.Active).CompletionMessage);
    }

    [Fact]
    public void ItemCategories_ForRewardsAndDeliveries()
    {
        var response = Respond(Mission(DeliveryMissionContent.WithMessage));

        Assert.Equal(("safe-refine-stone", ItemCategory.Material), (Assert.Single(response.Rewards.Items).ItemId, response.Rewards.Items[0].Category));
        Assert.Equal(("test-ore", ItemCategory.Material), (Assert.Single(response.Deliver).ItemId, response.Deliver[0].Category));
    }

    // 測試內容的 test-order-gate 要求 burst Lv 2
    [Fact]
    public void RequiredSkill_CarriesTheLearnedLevel()
    {
        var content = TestGameContent.Instance;
        var mission = content.GetMission("test-order-gate");

        Assert.Equal((2, (int?)null, false), Shape(Respond(content, mission, MissionState.Active, [])));
        Assert.Equal((2, (int?)1, false), Shape(Respond(content, mission, MissionState.Active, [new LearnedSkill("burst", 1)])));
        Assert.Equal((2, (int?)2, true), Shape(Respond(content, mission, MissionState.Active, [new LearnedSkill("burst", 2)])));

        static (int, int?, bool) Shape(MissionResponse response) =>
            (response.RequiredSkill!.Level, response.RequiredSkill.LearnedLevel, response.RequiredSkill.Met);
    }

    [Fact]
    public void Requirements_CarryNames()
    {
        var limited = Mission(DeliveryMissionContent.WithMessage) with { Requirements = new MissionRequirements("warrior", 2) };

        var requirements = Respond(limited).Requirements;

        Assert.Equal(("測試戰士", "女", (string?)null), (requirements.JobName, requirements.SexName, requirements.BirthName));
        Assert.Equal(((string?)null, (string?)null, (string?)null), (Respond(Mission(DeliveryMissionContent.WithMessage)).Requirements.JobName, Respond(Mission(DeliveryMissionContent.WithMessage)).Requirements.SexName, Respond(Mission(DeliveryMissionContent.WithMessage)).Requirements.BirthName));
    }

    // 內容裡每日任務的最低等級，不看角色幾級
    [Fact]
    public void FirstDailyLevel_IsTheLowestLevelOfTheDailyMissions()
    {
        var hero = TestCharacters.Default(1, "測試者", 1, 1, Now);
        List<MissionDefinition> missions = [Mission("test-hunt"), Mission("test-daily") with { Level = 80 }, Mission("test-daily-pet") with { Level = 50 }];
        var board = MissionBoard.Build(hero, missions, [], new Dictionary<string, int>(), Now);

        Assert.Equal(50, MissionEndpoints.ToResponse(board, Content).FirstDailyLevel);
    }

    // 怪物在任務自己的地點有列時，擊殺目標標那個地點，不看第一列在哪裡
    [Fact]
    public void KillPlace_IsTheMissionsOwnPlaceWhenTheMonsterIsMetThere()
    {
        var content = EditedTestContent.Load(("encounters.json", file => file["encounters"]!.AsArray().Insert(0,
            JsonNode.Parse("""{ "placeId": 2, "subPlace": 1, "monsterId": "test-sprite", "minimumLevel": 1, "maximumLevel": 1 }"""))));

        var kill = Assert.Single(Respond(content, content.GetMission("test-hunt"), null, []).Kills);

        Assert.Equal((1, content.GetPlace(1).Name), (kill.PlaceId, kill.PlaceName));
    }
}
