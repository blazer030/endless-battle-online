using System.Net.Http.Json;
using System.Net;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// API 主機的時鐘停在 2026-01-01T00:00Z（台北 08:00，週期 2025-12-31），下一次每日重置是 01:00Z
public class MissionEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Theory]
    [InlineData("test-pet-delivery")]
    [InlineData("test-daily-pet")]
    public async Task Complete_LockedCarriedPetRemainsOnActiveMission(string missionId)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var available = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));
        var species = Mission(available, "available", missionId).GetProperty("deliverPet").GetProperty("monsterId").GetString()!;
        await GivePetAsync(factory, client, species, carried: true, locked: true);
        await GivePetAsync(factory, client, species, carried: false);
        var accepted = await ReadAsync(await PostAsync(client, "accept", missionId));
        var active = Mission(accepted, "active", missionId);
        Assert.True(active.GetProperty("deliverPet").GetProperty("carried").GetBoolean());
        Assert.True(active.GetProperty("deliverPet").GetProperty("locked").GetBoolean());
        await client.EnterAdventureAsync();
        var settled = await ReadAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));
        var summary = Assert.Single(settled.GetProperty("activeMissions").EnumerateArray());
        Assert.True(summary.GetProperty("deliverPet").GetProperty("carried").GetBoolean());
        Assert.True(summary.GetProperty("deliverPet").GetProperty("locked").GetBoolean());
        Assert.False(summary.GetProperty("ready").GetBoolean());
        Assert.False(active.GetProperty("ready").GetBoolean());

        var response = await PostAsync(client, "complete", missionId);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["PET_LOCKED"], await response.ReadReasonsAsync());
        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));
        Assert.False(Mission(board, "active", missionId).GetProperty("ready").GetBoolean());
        var pets = await ReadAsync(await client.GetAsync("/api/pets", CancellationToken));
        Assert.Equal(2, pets.GetProperty("pets").GetArrayLength());
    }

    private static async Task<HttpClient> CreateCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("任務")))).EnsureSuccessStatusCode();
        return client;
    }

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static Task<HttpResponseMessage> PostAsync(HttpClient client, string action, string missionId) =>
        client.PostAsJsonAsync($"/api/missions/{action}", new { missionId }, CancellationToken);

    // 直接寫入擊殺進度：計數要靠冒險推進，這裡跳過
    private static async Task SetProgressAsync(EndlessBattleApiFactory factory, HttpClient client, string missionId, params int[] progress)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await scope.ServiceProvider.GetRequiredService<IMissionRepository>()
            .UpdateProgressAsync(character!.Id, missionId, progress, CancellationToken);
    }

    // 直接寫入寵物：取得寵物要靠捕捉，這裡跳過
    private static async Task GivePetAsync(EndlessBattleApiFactory factory, HttpClient client, string monsterId, bool carried, bool locked = false)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await scope.ServiceProvider.GetRequiredService<IPetRepository>()
            .AddAsync(character!.Id, TestPets.Create(monsterId: monsterId, carried: carried) with { Locked = locked }, CancellationToken);
    }

    private static JsonElement Mission(JsonElement board, string list, string missionId) =>
        board.GetProperty(list).EnumerateArray().Single(mission => mission.GetProperty("id").GetString() == missionId);

    private static List<string?> Ids(JsonElement board, string list) =>
        board.GetProperty(list).EnumerateArray().Select(mission => mission.GetProperty("id").GetString()).ToList();

    [Fact]
    public async Task Missions_GetBoard()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));

        Assert.Contains("test-hunt", Ids(board, "available"));
        Assert.Contains("test-daily", Ids(board, "available"));
        Assert.Empty(Ids(board, "active"));
        Assert.Equal(3, board.GetProperty("activeLimit").GetInt32());
        Assert.Equal(new DateTimeOffset(2026, 1, 1, 1, 0, 0, TimeSpan.Zero), board.GetProperty("nextDailyReset").GetDateTimeOffset());
        var hunt = board.GetProperty("available").EnumerateArray().Single(mission => mission.GetProperty("id").GetString() == "test-hunt");
        Assert.Equal("測試平原", hunt.GetProperty("placeName").GetString());
        var kill = Assert.Single(hunt.GetProperty("kills").EnumerateArray());
        Assert.Equal(("測試雪精", "測試平原", 3, 0), (
            kill.GetProperty("monsterName").GetString(), kill.GetProperty("placeName").GetString(),
            kill.GetProperty("count").GetInt32(), kill.GetProperty("progress").GetInt32()));
        Assert.Equal(190, hunt.GetProperty("rewards").GetProperty("experience").GetInt64());
    }

    // 規格 Mission rewards use complete names
    [Fact]
    public async Task Missions_RewardUsesCompleteNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));

        Assert.All(board.GetProperty("available").EnumerateArray(), mission =>
        {
            var rewards = mission.GetProperty("rewards");
            Assert.True(rewards.TryGetProperty("experience", out _));
            Assert.False(rewards.TryGetProperty("exp", out _));
        });
    }

    [Fact]
    public async Task Complete_ResponseUsesExperience()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));

        Assert.Equal(190, completion.GetProperty("experience").GetInt64());
        Assert.False(completion.TryGetProperty("exp", out _));
    }

    [Fact]
    public async Task Missions_AcceptThenAbandon()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);

        var accepted = await ReadAsync(await PostAsync(client, "accept", "test-delivery"));

        Assert.Equal(["test-delivery"], Ids(accepted, "active"));
        Assert.DoesNotContain("test-delivery", Ids(accepted, "available"));
        var active = accepted.GetProperty("active")[0];
        Assert.False(active.GetProperty("ready").GetBoolean());
        var deliver = Assert.Single(active.GetProperty("deliver").EnumerateArray());
        Assert.Equal(("test-ore", 3, 0), (deliver.GetProperty("itemId").GetString(), deliver.GetProperty("quantity").GetInt32(), deliver.GetProperty("owned").GetInt32()));

        var abandoned = await ReadAsync(await PostAsync(client, "abandon", "test-delivery"));

        Assert.Empty(Ids(abandoned, "active"));
        Assert.Contains("test-delivery", Ids(abandoned, "available"));
    }

    // 規格 missions「Sources of a delivery item」：測試礦石在商店 2 賣、測試洞窟（2，建議 6～15）的掉落表有它，
    // 測試平原（1，建議 1～10）的測試寒狼也掉；safe-refine-stone 哪裡都拿不到
    private static readonly JsonGameContent SourcesContent = EditedTestContent.Load(
        ("items.json", file =>
        {
            var ore = file["items"]!.AsArray().Single(item => item!["id"]!.GetValue<string>() == "test-ore")!;
            (ore["shopLevel"], ore["price"], ore["shopSellable"]) = (2, 1200, true);
        }),
        ("world.json", file => file["places"]!.AsArray().Single(place => place!["id"]!.GetValue<int>() == 2)!["drops"] =
            new JsonArray(new JsonObject { ["itemId"] = "test-ore", ["dropRarity"] = 1 })),
        ("missions.json", file => file["missions"]!.AsArray().Add(JsonNode.Parse(
            """{ "id": "test-nowhere", "giver": "村長", "title": "找不到的東西", "description": "說明", "completionMessage": "", "level": 1, "placeId": 1, "daily": false, "deliver": [{ "itemId": "safe-refine-stone", "quantity": 1 }], "rewards": { "money": 0 } }"""))));

    private static JsonElement SourcesOf(JsonElement mission) =>
        Assert.Single(mission.GetProperty("deliver").EnumerateArray()).GetProperty("sources");

    [Fact]
    public async Task Missions_DeliveryItemCarriesItsSources()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = SourcesContent };
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));

        var sources = SourcesOf(Mission(board, "available", "test-delivery"));
        Assert.Equal(
            [(1, "測試平原"), (2, "測試洞窟")],
            sources.GetProperty("drops").EnumerateArray().Select(drop => (drop.GetProperty("placeId").GetInt32(), drop.GetProperty("placeName").GetString())));
        Assert.Equal((2, 1200L), (sources.GetProperty("shop").GetProperty("level").GetInt32(), sources.GetProperty("shop").GetProperty("price").GetInt64()));
        Assert.Equal("test-exchange-ore", sources.GetProperty("honour").GetProperty("exchangeId").GetString());
    }

    [Fact]
    public async Task Missions_DeliveryItemNobodyGives_CarriesEmptySources()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = SourcesContent };
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));

        var sources = SourcesOf(Mission(board, "available", "test-nowhere"));
        Assert.All(["drops", "recipeIds", "boxes"], (string list) => Assert.Empty(sources.GetProperty(list).EnumerateArray()));
        Assert.All(["shop", "honour"], (string name) => Assert.Equal(JsonValueKind.Null, sources.GetProperty(name).ValueKind));
    }

    // 規格 missions「The board after completing carries the same fields」；接取與放棄回的看板也一樣
    [Fact]
    public async Task Actions_ReturnABoardWithSources()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = SourcesContent };
        var client = await CreateCharacterAsync(factory);
        static int Drops(JsonElement board, string list) => SourcesOf(Mission(board, list, "test-delivery")).GetProperty("drops").GetArrayLength();

        Assert.Equal(2, Drops(await ReadAsync(await PostAsync(client, "accept", "test-delivery")), "active"));
        Assert.Equal(2, Drops(await ReadAsync(await PostAsync(client, "accept", "test-hunt")), "active"));
        await SetProgressAsync(factory, client, "test-hunt", 3);
        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));
        Assert.Equal(2, Drops(completion.GetProperty("board"), "active"));
        Assert.Equal(2, Drops(await ReadAsync(await PostAsync(client, "abandon", "test-delivery")), "available"));
    }

    // 規格 missions「Egg places of a delivery pet」：測試寒狼在測試洞窟（2）也遇得到，遭遇列放在最前面也照地點的順序列；
    // 測試守衛遇得到但不可孵
    private static readonly JsonGameContent EggContent = EditedTestContent.Load(
        ("encounters.json", file => file["encounters"]!.AsArray().Insert(0, JsonNode.Parse(
            """{ "placeId": 2, "subPlace": 1, "monsterId": "test-wolf", "minimumLevel": 1, "maximumLevel": 1 }"""))),
        ("monsters.json", file => file["monsters"]!.AsArray()
            .Single(monster => monster!["id"]!.GetValue<string>() == "test-guardian")!["hatchable"] = false),
        ("missions.json", file => file["missions"]!.AsArray().Add(JsonNode.Parse(
            """{ "id": "test-no-egg", "giver": "村長", "title": "孵不出來的", "description": "說明", "completionMessage": "", "level": 1, "placeId": 1, "daily": false, "deliverPet": "test-guardian", "rewards": { "money": 0 } }"""))));

    private static List<(int, string?)> EggPlacesOf(JsonElement mission) =>
        mission.GetProperty("deliverPet").GetProperty("eggPlaces").EnumerateArray()
            .Select(place => (place.GetProperty("placeId").GetInt32(), place.GetProperty("placeName").GetString())).ToList();

    [Fact]
    public async Task Missions_DeliveryPetCarriesThePlacesOfItsEggs()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = EggContent };
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));

        Assert.Equal([(1, "測試平原"), (2, "測試洞窟")], EggPlacesOf(Mission(board, "available", "test-pet-delivery")));
        Assert.Empty(EggPlacesOf(Mission(board, "available", "test-no-egg")));
    }

    [Fact]
    public async Task Missions_FourthAcceptReturnsTooMany()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        foreach (var missionId in new[] { "test-hunt", "test-sprite-bounty", "test-delivery" })
        {
            (await PostAsync(client, "accept", missionId)).EnsureSuccessStatusCode();
        }

        var response = await PostAsync(client, "accept", "test-chief-hunt");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["TOO_MANY"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    private static async Task LearnAsync(EndlessBattleApiFactory factory, HttpClient client, string skillId, int level)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>()
            .UpsertAsync(character!.Id, new LearnedSkill(skillId, level), CancellationToken);
    }

    [Fact]
    public async Task Accept_WithoutRequiredSkill_Succeeds()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await PostAsync(client, "accept", "test-skill-gate"));

        var requiredSkill = Mission(board, "active", "test-skill-gate").GetProperty("requiredSkill");
        Assert.Equal(("burst", 2, false), (
            requiredSkill.GetProperty("skillId").GetString(), requiredSkill.GetProperty("level").GetInt32(), requiredSkill.GetProperty("met").GetBoolean()));
        Assert.False(string.IsNullOrEmpty(requiredSkill.GetProperty("name").GetString()));
    }

    [Theory]
    [InlineData(0, false)]
    [InlineData(1, false)]
    [InlineData(2, true)]
    [InlineData(3, true)]
    public async Task Complete_SkillBelowRequired_ReturnsSkillTooLow(int learned, bool completes)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        if (learned > 0)
        {
            await LearnAsync(factory, client, "burst", learned);
        }

        (await PostAsync(client, "accept", "test-skill-gate")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-skill-gate", 1);

        var response = await PostAsync(client, "complete", "test-skill-gate");

        var board = await client.GetFromJsonAsync<JsonElement>("/api/missions", CancellationToken);
        if (completes)
        {
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            Assert.Equal(["test-skill-gate"], Ids(board, "completed"));
            return;
        }

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("SKILL_TOO_LOW", await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.Equal(["test-skill-gate"], Ids(board, "active"));
    }

    [Fact]
    public async Task Complete_RegularPetMission_RemovesCarriedPet()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        await GivePetAsync(factory, client, "test-wolf", carried: true);
        (await PostAsync(client, "accept", "test-pet-delivery")).EnsureSuccessStatusCode();
        var before = await ReadAsync(await client.GetAsync("/api/characters/me", CancellationToken));

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-pet-delivery"));

        Assert.Equal(["test-pet-delivery"], Ids(completion.GetProperty("board"), "completed"));
        var character = await ReadAsync(await client.GetAsync("/api/characters/me", CancellationToken));
        Assert.Equal(before.GetProperty("money").GetInt64() + 50, character.GetProperty("money").GetInt64());
        var pets = await client.GetFromJsonAsync<JsonElement>("/api/pets", CancellationToken);
        Assert.Empty(pets.GetProperty("pets").EnumerateArray());
    }

    [Fact]
    public async Task Complete_RegularPetMission_StabledPetFails()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        await GivePetAsync(factory, client, "test-wolf", carried: false);
        (await PostAsync(client, "accept", "test-pet-delivery")).EnsureSuccessStatusCode();

        var response = await PostAsync(client, "complete", "test-pet-delivery");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("PET_MISSING", await response.Content.ReadAsStringAsync(CancellationToken));
        var pets = await client.GetFromJsonAsync<JsonElement>("/api/pets", CancellationToken);
        Assert.Single(pets.GetProperty("pets").EnumerateArray());
        var board = await client.GetFromJsonAsync<JsonElement>("/api/missions", CancellationToken);
        Assert.Equal(["test-pet-delivery"], Ids(board, "active"));
    }

    [Fact]
    public async Task Complete_MultiKillMission_RequiresEveryTarget()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        (await PostAsync(client, "accept", "test-double-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-double-hunt", 2, 0);

        var unfinished = await PostAsync(client, "complete", "test-double-hunt");
        Assert.Equal(HttpStatusCode.BadRequest, unfinished.StatusCode);
        Assert.Contains("OBJECTIVE_INCOMPLETE", await unfinished.Content.ReadAsStringAsync(CancellationToken));
        var board = await client.GetFromJsonAsync<JsonElement>("/api/missions", CancellationToken);
        var active = board.GetProperty("active").EnumerateArray().Single(mission => mission.GetProperty("id").GetString() == "test-double-hunt");
        Assert.Equal(
            [("test-sprite", 2, 2), ("test-wolf", 1, 0)],
            active.GetProperty("kills").EnumerateArray().Select(kill => (
                kill.GetProperty("monsterId").GetString(), kill.GetProperty("count").GetInt32(), kill.GetProperty("progress").GetInt32())));

        await SetProgressAsync(factory, client, "test-double-hunt", 2, 1);
        var completion = await ReadAsync(await PostAsync(client, "complete", "test-double-hunt"));

        Assert.Equal(["test-double-hunt"], Ids(completion.GetProperty("board"), "completed"));
    }

    // 規格 job-proficiency-levels「sources of a level-up」：經驗 900 完成 test-hunt（+190）升一級 → 戰士熟練度 400 寫進資料庫
    [Fact]
    public async Task Complete_LevelUpAddsProficiency()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { Experience = 900 }, CancellationToken);
        }

        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));

        Assert.Equal(1, completion.GetProperty("levelsGained").GetInt32());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        var warrior = me.GetProperty("jobProficiency").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "warrior");
        Assert.Equal(400, warrior.GetProperty("proficiency").GetInt64());
    }

    // 規格 job-proficiency-levels「Proficiency points stop at the total」：現職已練滿（50,000）完成任務升級 → 回報熟練度 0、資料庫不變
    [Fact]
    public async Task 已練滿的職業完成任務升級熟練度不變()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        long characterId;
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { Experience = 900 }, CancellationToken);
            characterId = character.Id;
            await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(character.Id, "warrior", 50_000, CancellationToken);
        }

        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));

        Assert.Equal(1, completion.GetProperty("levelsGained").GetInt32());
        Assert.Equal(0, completion.GetProperty("levelUp").GetProperty("proficiency").GetInt64());
        using var after = factory.Services.CreateScope();
        var stored = await after.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().ListAsync(characterId, CancellationToken);
        Assert.Equal(50_000, stored.Single(entry => entry.JobId == "warrior").Proficiency);
    }

    // 規格 elixir-buffs「Elixir and lodging of the same kind multiply」：熟練密藥 ×1.5 生效中完成任務升一級 → 熟練度 600
    [Fact]
    public async Task 密藥生效中完成任務升級熟練度乘倍率()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        long characterId;
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { Experience = 900 }, CancellationToken);
            characterId = character.Id;
            await scope.ServiceProvider.GetRequiredService<IBuffRepository>().SaveAsync(
                characterId, new CharacterBuff(BuffKind.JobExperience, 1.5, factory.Clock.UtcNow.AddMinutes(-1), factory.Clock.UtcNow.AddHours(1)), CancellationToken);
        }

        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));

        Assert.Equal(600, completion.GetProperty("levelUp").GetProperty("proficiency").GetInt64());
        using var after = factory.Services.CreateScope();
        var stored = await after.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().ListAsync(characterId, CancellationToken);
        Assert.Equal(600, stored.Single(entry => entry.JobId == "warrior").Proficiency);
    }

    // 規格 level-up-popup：任務獎勵升一級（經驗 900＋190）→ 回報 Lv 1 → 2、熟練度 400、熟練度 Lv 0 → 0
    [Fact]
    public async Task 獎勵升級帶回報()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { Experience = 900 }, CancellationToken);
        }

        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));

        var levelUp = completion.GetProperty("levelUp");
        Assert.Equal(
            (1, 2, "warrior", 400L, 0, 0),
            (levelUp.GetProperty("levelBefore").GetInt32(), levelUp.GetProperty("levelAfter").GetInt32(), levelUp.GetProperty("jobId").GetString(),
                levelUp.GetProperty("proficiency").GetInt64(), levelUp.GetProperty("proficiencyLevelBefore").GetInt32(),
                levelUp.GetProperty("proficiencyLevelAfter").GetInt32()));
        Assert.Equal(completion.GetProperty("levelsGained").GetInt32(), levelUp.GetProperty("levelAfter").GetInt32() - levelUp.GetProperty("levelBefore").GetInt32());
    }

    [Fact]
    public async Task Missions_CompleteReturnsRewardsAndCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var before = await ReadAsync(await client.GetAsync("/api/characters/me", CancellationToken));
        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-hunt"));

        var character = completion.GetProperty("character");
        Assert.Equal(before.GetProperty("money").GetInt64() + 50, character.GetProperty("money").GetInt64());
        Assert.Equal(190, character.GetProperty("experience").GetInt64());
        Assert.Equal("謝謝你。", completion.GetProperty("completionMessage").GetString());
        Assert.Equal((190L, 50L, 0), (
            completion.GetProperty("experience").GetInt64(), completion.GetProperty("money").GetInt64(), completion.GetProperty("levelsGained").GetInt32()));
        Assert.Empty(completion.GetProperty("items").EnumerateArray());
        Assert.Equal(JsonValueKind.Null, completion.GetProperty("skill").ValueKind);
        Assert.False(completion.GetProperty("skillGranted").GetBoolean());
        Assert.Equal(["test-hunt"], Ids(completion.GetProperty("board"), "completed"));
    }

    // 規格 missions「Board details for the mission board screen」：只有已完成的委託帶完成台詞
    [Fact]
    public async Task Missions_CompletedCarriesCompletionMessage()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-hunt", 3);

        var board = (await ReadAsync(await PostAsync(client, "complete", "test-hunt"))).GetProperty("board");

        var completed = Assert.Single(board.GetProperty("completed").EnumerateArray());
        Assert.Equal("謝謝你。", completed.GetProperty("completionMessage").GetString());
        Assert.All(board.GetProperty("available").EnumerateArray(), mission =>
            Assert.Equal(JsonValueKind.Null, mission.GetProperty("completionMessage").ValueKind));
    }

    [Fact]
    public async Task Complete_ResponseItemsCarryCategory()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        (await PostAsync(client, "accept", "test-stone-reward")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-stone-reward", 1);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-stone-reward"));

        Assert.Equal("Stone", Assert.Single(completion.GetProperty("items").EnumerateArray()).GetProperty("category").GetString());
        var completed = Assert.Single(completion.GetProperty("board").GetProperty("completed").EnumerateArray());
        Assert.Equal("Stone", Assert.Single(completed.GetProperty("rewards").GetProperty("items").EnumerateArray()).GetProperty("category").GetString());
    }

    [Fact]
    public async Task Missions_CompleteIncompleteReturnsReason()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        (await PostAsync(client, "accept", "test-hunt")).EnsureSuccessStatusCode();

        var response = await PostAsync(client, "complete", "test-hunt");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["OBJECTIVE_INCOMPLETE"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    [Fact]
    public async Task Missions_RequireLogin()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/missions", CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Missions_PetDailyShowsSpecies()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);

        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));

        var available = Mission(board, "available", "test-daily-pet");
        Assert.Empty(available.GetProperty("kills").EnumerateArray());
        var deliverPet = available.GetProperty("deliverPet");
        var species = deliverPet.GetProperty("monsterId").GetString()!;
        var names = new Dictionary<string, string> { ["test-sprite"] = "測試雪精", ["test-wolf"] = "測試寒狼" };
        Assert.Equal(names[species], deliverPet.GetProperty("name").GetString());
        Assert.False(deliverPet.GetProperty("carried").GetBoolean());
        Assert.False(deliverPet.GetProperty("locked").GetBoolean());
        Assert.Equal(JsonValueKind.Null, Mission(board, "available", "test-hunt").GetProperty("deliverPet").ValueKind);

        await GivePetAsync(factory, client, species, carried: true);
        var accepted = await ReadAsync(await PostAsync(client, "accept", "test-daily-pet"));

        var active = Mission(accepted, "active", "test-daily-pet");
        Assert.True(active.GetProperty("deliverPet").GetProperty("carried").GetBoolean());
        Assert.True(active.GetProperty("ready").GetBoolean());
    }

    [Fact]
    public async Task Missions_CompleteReturnsPetReward()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateCharacterAsync(factory);
        var board = await ReadAsync(await client.GetAsync("/api/missions", CancellationToken));
        var rewardPet = Mission(board, "available", "test-pet-reward").GetProperty("rewards").GetProperty("pet");
        Assert.Equal(("test-wolf", "測試寒狼", 2), (
            rewardPet.GetProperty("monsterId").GetString(), rewardPet.GetProperty("name").GetString(), rewardPet.GetProperty("level").GetInt32()));
        (await PostAsync(client, "accept", "test-pet-reward")).EnsureSuccessStatusCode();
        await SetProgressAsync(factory, client, "test-pet-reward", 1);

        var completion = await ReadAsync(await PostAsync(client, "complete", "test-pet-reward"));

        Assert.Equal("測試寒狼", completion.GetProperty("pet").GetProperty("name").GetString());
        var pets = await ReadAsync(await client.GetAsync("/api/pets", CancellationToken));
        var pet = Assert.Single(pets.GetProperty("pets").EnumerateArray());
        Assert.Equal(("test-wolf", false), (pet.GetProperty("monsterId").GetString(), pet.GetProperty("carried").GetBoolean()));
    }
}
