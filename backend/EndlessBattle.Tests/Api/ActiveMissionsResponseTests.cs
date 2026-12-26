using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Missions;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 missions「Adventure settlements carry the active missions」
public class ActiveMissionsResponseTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private EndlessBattleApiFactory CreateFactory() => new(database) { Random = new SequentialSeedRandomFactory(42) };

    // 進過冒險頁、HP 夠多不會被打倒、接好指定任務的角色
    private static async Task<HttpClient> CreateClientWithMissionsAsync(EndlessBattleApiFactory factory, params string[] missionIds)
    {
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        await WithCharacterAsync(factory, client, async (services, character) => await services.GetRequiredService<ICharacterRepository>()
            .UpdateAsync(character with { HealthPoints = 5000, BaseMaxHealthPoints = 5000 }, CancellationToken));
        foreach (var missionId in missionIds)
        {
            (await client.PostAsJsonAsync("/api/missions/accept", new { missionId }, CancellationToken)).EnsureSuccessStatusCode();
        }

        return client;
    }

    private static async Task WithCharacterAsync(
        EndlessBattleApiFactory factory, HttpClient client, Func<IServiceProvider, Character, Task> action)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await action(scope.ServiceProvider, character!);
    }

    // 看著冒險一場一場推進，直到有一場的事件符合條件
    private static async Task<JsonElement> AdvanceUntilAsync(EndlessBattleApiFactory factory, HttpClient client, Func<JsonElement, bool> found)
    {
        for (var attempt = 0; attempt < 60; attempt++)
        {
            var body = await AdventureEndpointsTests.AdvanceAsync(client);
            if (body.GetProperty("events").EnumerateArray().Any(found))
            {
                return body;
            }

            factory.Clock.Advance(TimeSpan.FromSeconds(body.GetProperty("waitSecondsLeft").GetDouble()));
        }

        throw new InvalidOperationException("推進 60 場都沒有遇到");
    }

    private static bool IsType(JsonElement entry, string type) => entry.GetProperty("type").GetString() == type;

    private static JsonElement OnlyMission(JsonElement body) => Assert.Single(body.GetProperty("activeMissions").EnumerateArray());

    // 「Progress made in the same request is included」
    [Fact]
    public async Task Advance_AWonMissionFight_IsAlreadyCounted()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory, "test-hunt");
        await WithCharacterAsync(factory, client, (services, character) =>
            services.GetRequiredService<IMissionRepository>().UpdateProgressAsync(character.Id, "test-hunt", [1], CancellationToken));

        var body = await AdvanceUntilAsync(factory, client, entry => IsType(entry, "mission"));

        var mission = OnlyMission(body);
        Assert.Equal(("test-hunt", "測試討伐", false, false), (
            mission.GetProperty("id").GetString(), mission.GetProperty("title").GetString(),
            mission.GetProperty("daily").GetBoolean(), mission.GetProperty("ready").GetBoolean()));
        Assert.Equal(JsonValueKind.Null, mission.GetProperty("expiresAt").ValueKind);
        var kill = Assert.Single(mission.GetProperty("kills").EnumerateArray());
        Assert.Equal(("test-sprite", "測試雪精", 3, 2), (
            kill.GetProperty("monsterId").GetString(), kill.GetProperty("monsterName").GetString(),
            kill.GetProperty("count").GetInt32(), kill.GetProperty("progress").GetInt32()));
    }

    // 「A mission no event mentions」：打的不是任何委託要的怪物，事件裡沒有任務，回應照樣列出來
    [Fact]
    public async Task Advance_ADeliveryAlreadyInTheBag_IsReadyWithoutAMissionEvent()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory, "test-delivery");
        await StarWorld.GiveAsync(factory, client, "test-ore", 3);

        var body = await AdvanceUntilAsync(factory, client, entry => IsType(entry, "reward"));

        Assert.DoesNotContain(body.GetProperty("events").EnumerateArray(), entry => IsType(entry, "mission"));
        var mission = OnlyMission(body);
        Assert.True(mission.GetProperty("ready").GetBoolean());
        var deliver = Assert.Single(mission.GetProperty("deliver").EnumerateArray());
        Assert.Equal(("test-ore", "測試礦石", 3), (
            deliver.GetProperty("itemId").GetString(), deliver.GetProperty("name").GetString(), deliver.GetProperty("quantity").GetInt32()));
        Assert.True(deliver.GetProperty("owned").GetInt32() >= 3);
    }

    // 「A drop fills a delivery」
    [Fact]
    public async Task Advance_ADropThatFillsADelivery_MakesItReady()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory, "test-delivery");
        await StarWorld.GiveAsync(factory, client, "test-ore", 2);

        var body = await AdvanceUntilAsync(factory, client, entry =>
            IsType(entry, "reward") && entry.GetProperty("drops").EnumerateArray().Any(drop => drop.GetProperty("itemId").GetString() == "test-ore"));

        var mission = OnlyMission(body);
        Assert.Equal(3, Assert.Single(mission.GetProperty("deliver").EnumerateArray()).GetProperty("owned").GetInt32());
        Assert.True(mission.GetProperty("ready").GetBoolean());
    }

    // 寵物與技能的條件也帶得到
    [Fact]
    public async Task Advance_PetAndSkillConditions_AreReported()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory, "test-pet-delivery", "test-skill-gate");

        var missions = (await AdventureEndpointsTests.AdvanceAsync(client)).GetProperty("activeMissions").EnumerateArray().ToList();

        Assert.Equal(["test-pet-delivery", "test-skill-gate"], missions.Select(mission => mission.GetProperty("id").GetString()));
        var pet = missions[0].GetProperty("deliverPet");
        Assert.Equal(("test-wolf", "測試寒狼", false), (
            pet.GetProperty("monsterId").GetString(), pet.GetProperty("name").GetString(), pet.GetProperty("carried").GetBoolean()));
        Assert.Equal(JsonValueKind.Null, missions[0].GetProperty("requiredSkill").ValueKind);
        var skill = missions[1].GetProperty("requiredSkill");
        Assert.Equal(("burst", 2, false), (
            skill.GetProperty("skillId").GetString(), skill.GetProperty("level").GetInt32(), skill.GetProperty("met").GetBoolean()));
        Assert.Equal(JsonValueKind.Null, missions[1].GetProperty("deliverPet").ValueKind);
    }

    // 「No active mission」
    [Fact]
    public async Task Offline_WithoutMissions_ReturnsAnEmptyList()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory);

        var response = await client.PostAsync("/api/adventure/offline", null, CancellationToken);

        var body = await response.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Empty(body.GetProperty("activeMissions").EnumerateArray());
    }

    // 內嵌離開期間結算的回應也帶
    [Fact]
    public async Task Moving_CarriesTheActiveMissionsInItsOfflinePart()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory, "test-hunt");

        var response = await client.PutAsJsonAsync("/api/world/location", new { placeId = 1, subPlace = 2 }, CancellationToken);

        var body = await response.EnsureSuccessStatusCode().Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("test-hunt", OnlyMission(body.GetProperty("offline")).GetProperty("id").GetString());
    }

    // 「An expired daily mission is left out」：時鐘從 00:00Z 起，下一次重置是 01:00Z；只是不列出，紀錄還在
    [Fact]
    public async Task Advance_AfterTheReset_LeavesOutTheDailyMissionWithoutTouchingItsRecord()
    {
        await using var factory = CreateFactory();
        var client = await CreateClientWithMissionsAsync(factory, "test-daily");
        var before = OnlyMission(await AdventureEndpointsTests.AdvanceAsync(client));
        Assert.True(before.GetProperty("daily").GetBoolean());
        Assert.Equal(DateTimeOffset.Parse("2026-01-01T01:00:00Z"), before.GetProperty("expiresAt").GetDateTimeOffset());

        factory.Clock.Advance(TimeSpan.FromMinutes(90));
        var body = await AdventureEndpointsTests.AdvanceAsync(client);

        Assert.Empty(body.GetProperty("activeMissions").EnumerateArray());
        await WithCharacterAsync(factory, client, async (services, character) =>
            Assert.Equal("test-daily", Assert.Single(await services.GetRequiredService<IMissionRepository>().ListAsync(character.Id, CancellationToken)).MissionId));
    }
}
