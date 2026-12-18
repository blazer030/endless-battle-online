using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 規格 missions「Board details for the mission board screen」：用正式內容轉成回應
public class MissionResponseTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));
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
        Assert.StartsWith("感謝您的努力", Respond(Mission("mission-1"), MissionState.Completed).CompletionMessage);
        Assert.Null(Respond(Mission("mission-3"), MissionState.Completed).CompletionMessage);
        Assert.Null(Respond(Mission("mission-1")).CompletionMessage);
        Assert.Null(Respond(Mission("mission-1"), MissionState.Active).CompletionMessage);
    }

    [Fact]
    public void ItemCategories_ForRewardsAndDeliveries()
    {
        var response = Respond(Mission("mission-1"));

        Assert.Equal(("item-342", ItemCategory.Material), (Assert.Single(response.Rewards.Items).ItemId, response.Rewards.Items[0].Category));
        Assert.Equal(("item-331", ItemCategory.Material), (Assert.Single(response.Deliver).ItemId, response.Deliver[0].Category));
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
        var limited = Mission("mission-1") with { Requirements = new MissionRequirements("job-6", 2) };

        var requirements = Respond(limited).Requirements;

        Assert.Equal(("戰士", "女", (string?)null), (requirements.JobName, requirements.SexName, requirements.BirthName));
        Assert.Equal(((string?)null, (string?)null, (string?)null), (Respond(Mission("mission-1")).Requirements.JobName, Respond(Mission("mission-1")).Requirements.SexName, Respond(Mission("mission-1")).Requirements.BirthName));
    }

    [Fact]
    public void FirstDailyLevel_FromTheRealContent()
    {
        var hero = TestCharacters.Default(1, "測試者", 1, 1, Now) with { JobId = "job-6" };
        var board = MissionBoard.Build(hero, Content.AllMissions, [], new Dictionary<string, int>(), Now);

        Assert.Equal(50, MissionEndpoints.ToResponse(board, Content).FirstDailyLevel);
    }

    // 怪物在任務自己的地點有列時，擊殺目標標那個地點，不看第一列在哪裡
    [Fact]
    public void KillPlace_IsTheMissionsOwnPlaceWhenTheMonsterIsMetThere()
    {
        var content = ShippedContentWithFirstEncounter("""{"placeId": 1, "subPlace": 1, "monsterId": "monster-212", "minimumLevel": 1, "maximumLevel": 1},""");

        var kill = Assert.Single(Respond(content, content.GetMission("mission-2"), null, []).Kills);

        Assert.Equal((4, content.GetPlace(4).Name), (kill.PlaceId, kill.PlaceName));
    }

    // 複製正式內容、在遭遇表最前面插一列後載入
    private static JsonGameContent ShippedContentWithFirstEncounter(string row)
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(Path.Combine(BackendPaths.BackendDirectory, "content"), "*.json"))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var path = Path.Combine(directory.FullName, "encounters.json");
            File.WriteAllText(path, File.ReadAllText(path).Replace("\"encounters\": [", "\"encounters\": [\n    " + row, StringComparison.Ordinal));
            return JsonGameContent.Load(directory.FullName);
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }
}
