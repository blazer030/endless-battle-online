using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Api;

// test-sword 1 孔、精鍊上限 4；test-refine-stone Lv1；test-refine-stone-2 Lv2；test-stone 固定 at +5。
// API 主機的亂數是固定種子，成敗不寫死，只驗證兩種結果各自應有的狀態
public class ForgeEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<(HttpClient Client, long CharacterId)> CreateCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("鍛造");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    [Theory]
    [InlineData("/api/forge/recipes")]
    [InlineData("/api/forge/refine-stones")]
    [InlineData("/api/forge/stone-recipes")]
    public async Task Lists_Return404_WhenNoCharacter(string path)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync(path, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    private async Task<long> GiveAsync(long characterId, string itemId, int quantity = 1, int holes = 0, bool locked = false)
    {
        await using var context = database.CreateDbContext();
        var entry = TestItems.Entry(0, itemId, quantity) with { Holes = holes, Locked = locked };
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, entry, CancellationToken);
    }

    private async Task<IReadOnlyList<InventoryEntry>> EntriesAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).ListAsync(characterId, CancellationToken);
    }

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static async Task<IEnumerable<string?>> ReasonsAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        return problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()).ToList();
    }

    private static JsonElement Items(JsonElement inventory, string category) =>
        inventory.GetProperty("bag").EnumerateArray().Single(bag => bag.GetProperty("category").GetString() == category).GetProperty("items");

    [Fact]
    public async Task Refine_ConsumesStoneAndReportsOutcome()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword", holes: 1);
        var stone = await GiveAsync(characterId, "test-refine-stone");
        var wrongLevel = await GiveAsync(characterId, "test-refine-stone-2");

        Assert.Equal(
            ["WRONG_STONE_LEVEL"],
            await ReasonsAsync(await client.PostAsJsonAsync("/api/forge/refine", new { inventoryId = sword, stoneInventoryId = wrongLevel }, CancellationToken)));
        var notFound = await client.PostAsJsonAsync("/api/forge/refine", new { inventoryId = 999999999, stoneInventoryId = stone }, CancellationToken);
        Assert.Equal(HttpStatusCode.NotFound, notFound.StatusCode);

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/refine", new { inventoryId = sword, stoneInventoryId = stone, useSafeStone = false }, CancellationToken));

        var success = result.GetProperty("success").GetBoolean();
        var inventory = result.GetProperty("inventory");
        Assert.Equal(["test-refine-stone-2"], Items(inventory, "RefineStone").EnumerateArray().Select(item => item.GetProperty("itemId").GetString()));
        var weapon = Assert.Single(Items(inventory, "Weapon").EnumerateArray());
        Assert.Equal(success ? 1 : 0, weapon.GetProperty("refineLevel").GetInt32());
        Assert.Equal(success, weapon.GetProperty("refineBonus").GetProperty("physicalAttack").GetInt32() > 0);
    }

    [Fact]
    public async Task Socket_InsertsStoneAndRejectsOccupiedHole()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword", holes: 1);
        var stone = await GiveAsync(characterId, "test-stone", 2);

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/socket", new { inventoryId = sword, hole = 1, stoneInventoryId = stone }, CancellationToken));

        Assert.True(result.GetProperty("success").GetBoolean());
        var inventory = result.GetProperty("inventory");
        var socket = Assert.Single(Assert.Single(Items(inventory, "Weapon").EnumerateArray()).GetProperty("sockets").EnumerateArray());
        Assert.Equal(1, socket.GetProperty("hole").GetInt32());
        Assert.Equal("test-stone", socket.GetProperty("stoneId").GetString());
        Assert.Equal(5, socket.GetProperty("rolled").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(1, Items(inventory, "Stone")[0].GetProperty("quantity").GetInt32());

        Assert.Equal(
            ["HOLE_OCCUPIED"],
            await ReasonsAsync(await client.PostAsJsonAsync("/api/forge/socket", new { inventoryId = sword, hole = 1, stoneInventoryId = stone }, CancellationToken)));
    }

    // 規格 forge「Another level of the same kind is rejected」：魔石留在背包、孔還是空的
    [Fact]
    public async Task Socket_RejectsAnotherLevelOfTheSameKind()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword", holes: 2);
        var first = await GiveAsync(characterId, "test-attack-stone-1");
        var third = await GiveAsync(characterId, "test-attack-stone-3");
        await ReadAsync(await client.PostAsJsonAsync("/api/forge/socket", new { inventoryId = sword, hole = 1, stoneInventoryId = first }, CancellationToken));

        var response = await client.PostAsJsonAsync("/api/forge/socket", new { inventoryId = sword, hole = 2, stoneInventoryId = third }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["DUPLICATE_STONE"], await ReasonsAsync(response));
        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));
        Assert.Equal(["test-attack-stone-3"], Items(inventory, "Stone").EnumerateArray().Select(item => item.GetProperty("itemId").GetString()));
        var socket = Assert.Single(Assert.Single(Items(inventory, "Weapon").EnumerateArray()).GetProperty("sockets").EnumerateArray());
        Assert.Equal("test-attack-stone-1", socket.GetProperty("stoneId").GetString());
    }

    [Fact]
    public async Task LockedSword_CanBeRefinedAndSocketed()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Random = new SameRollRandomFactory(0.5) };
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword", holes: 1, locked: true);
        var refineStone = await GiveAsync(characterId, "test-refine-stone");
        var stone = await GiveAsync(characterId, "test-stone");

        await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/refine", new { inventoryId = sword, stoneInventoryId = refineStone, useSafeStone = false }, CancellationToken));
        await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/socket", new { inventoryId = sword, hole = 1, stoneInventoryId = stone }, CancellationToken));

        var entry = Assert.Single(await EntriesAsync(characterId));
        Assert.Equal(sword, entry.Id);
        Assert.True(entry.Locked);
        Assert.Equal(1, entry.RefineLevel);
        Assert.Equal("test-stone", Assert.Single(entry.Sockets).StoneId);
    }

    // test-ore ×3 → test-sword ×1，成功率 70
    [Fact]
    public async Task Recipes_EndpointListsAll()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var recipes = (await client.GetFromJsonAsync<JsonElement>("/api/forge/recipes", CancellationToken)).EnumerateArray().ToList();

        Assert.Equal(["test-forge-sword", "test-forge-locked"], recipes.Select(entry => entry.GetProperty("id").GetString()));
        var recipe = recipes[0];
        Assert.Equal("test-forge-sword", recipe.GetProperty("id").GetString());
        Assert.Equal("測試鐵劍", recipe.GetProperty("resultName").GetString());
        Assert.Equal(1, recipe.GetProperty("resultQuantity").GetInt32());
        Assert.Equal(70, recipe.GetProperty("successRate").GetInt32());
        Assert.Equal(1000, recipe.GetProperty("costPerAttempt").GetInt64());
        var material = Assert.Single(recipe.GetProperty("materials").EnumerateArray());
        Assert.Equal(("test-ore", "測試礦石", 3), (material.GetProperty("itemId").GetString(), material.GetProperty("name").GetString(), material.GetProperty("quantity").GetInt32()));
    }

    // 前端沒有道具表，配方要帶成品分類才排得進書籤
    [Fact]
    public async Task Recipes_ReportResultCategory()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var recipes = (await client.GetFromJsonAsync<JsonElement>("/api/forge/recipes", CancellationToken)).EnumerateArray();

        Assert.Equal("Weapon", recipes.Single(recipe => recipe.GetProperty("id").GetString() == "test-forge-sword").GetProperty("resultCategory").GetString());
    }

    [Fact]
    public async Task Recipes_ReportRequiredMissionState()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);

        async Task<JsonElement> ListAsync()
        {
            var recipes = await client.GetFromJsonAsync<JsonElement>("/api/forge/recipes", CancellationToken);
            return recipes.EnumerateArray().Single(recipe => recipe.GetProperty("id").GetString() == "test-forge-locked").GetProperty("requiredMission");
        }

        var locked = await ListAsync();
        Assert.Equal(("test-hunt", "測試討伐", false), (
            locked.GetProperty("id").GetString(), locked.GetProperty("title").GetString(), locked.GetProperty("completed").GetBoolean()));

        await SeedMissionAsync(characterId, MissionState.Active);
        Assert.False((await ListAsync()).GetProperty("completed").GetBoolean());

        await using (var context = database.CreateDbContext())
        {
            await new MissionRepository(context).CompleteAsync(characterId, "test-hunt", DateTimeOffset.UtcNow, CancellationToken);
        }

        Assert.True((await ListAsync()).GetProperty("completed").GetBoolean());
        var open = (await client.GetFromJsonAsync<JsonElement>("/api/forge/recipes", CancellationToken)).EnumerateArray()
            .Single(recipe => recipe.GetProperty("id").GetString() == "test-forge-sword");
        Assert.Equal(JsonValueKind.Null, open.GetProperty("requiredMission").ValueKind);
    }

    private async Task SeedMissionAsync(long characterId, MissionState state)
    {
        await using var context = database.CreateDbContext();
        var now = DateTimeOffset.UtcNow;
        await new MissionRepository(context).AddAsync(
            characterId,
            new MissionRecord("test-hunt", state, [3], null, now, state == MissionState.Completed ? now : null),
            CancellationToken);
    }

    private async Task AssertLockedAsync(HttpClient client)
    {
        Assert.Equal(
            ["MISSION_INCOMPLETE"],
            await ReasonsAsync(await client.PostAsJsonAsync("/api/forge/synthesize", new { recipeId = "test-forge-locked", attempts = 1 }, CancellationToken)));
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(2000, me.GetProperty("money").GetInt64());
        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        Assert.Equal(1, Items(inventory, "Material").EnumerateArray().Single().GetProperty("quantity").GetInt32());
    }

    [Fact]
    public async Task Synthesize_RequiredMissionNotAccepted_Fails()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-ore");

        await AssertLockedAsync(client);
    }

    [Fact]
    public async Task Synthesize_RequiredMissionActive_Fails()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-ore");
        await SeedMissionAsync(characterId, MissionState.Active);

        await AssertLockedAsync(client);
    }

    [Fact]
    public async Task Synthesize_RequiredMissionCompleted_Runs()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-ore");
        await SeedMissionAsync(characterId, MissionState.Completed);

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/synthesize", new { recipeId = "test-forge-locked", attempts = 1 }, CancellationToken));

        Assert.Equal(1, result.GetProperty("successes").GetInt32());
    }

    private EndlessBattleApiFactory ReforgeFactory(double roll) => new(database)
    {
        Random = new SameRollRandomFactory(roll),
        Content = EditedTestContent.Load(("recipes.json", file => file["recipes"]!.AsArray().Add(JsonNode.Parse("""
            {"id":"test-reforge","resultItemId":"test-axe","resultQuantity":1,"materials":[{"itemId":"test-sword","quantity":1}],"successRate":70}
            """)))),
    };

    [Theory]
    [InlineData(0.69, 1)]
    [InlineData(0.70, 0)]
    public async Task Synthesize_ConsumesOnlyTheUnlockedSwordEvenOnFailure(double roll, int successes)
    {
        await using var factory = ReforgeFactory(roll);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var locked = await GiveAsync(characterId, "test-sword", locked: true);
        await GiveAsync(characterId, "test-sword");

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/synthesize", new { recipeId = "test-reforge", attempts = 1 }, CancellationToken));

        Assert.Equal(successes, result.GetProperty("successes").GetInt32());
        Assert.Equal(2000 - 1000L * successes, await MoneyAsync(characterId));
        var entries = await EntriesAsync(characterId);
        var sword = Assert.Single(entries, entry => entry.ItemId == "test-sword");
        Assert.Equal(locked, sword.Id);
        Assert.True(sword.Locked);
        Assert.Equal(Enumerable.Repeat("test-axe", successes), entries.Where(entry => !entry.Locked).Select(entry => entry.ItemId));
    }

    [Fact]
    public async Task Synthesize_RequiresUnlockedSwordsForEveryAttempt()
    {
        await using var factory = ReforgeFactory(0.5);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var locked = await GiveAsync(characterId, "test-sword", locked: true);
        var unlocked = await GiveAsync(characterId, "test-sword");

        var response = await client.PostAsJsonAsync("/api/forge/synthesize", new { recipeId = "test-reforge", attempts = 2 }, CancellationToken);

        Assert.Equal(["MISSING_MATERIALS"], await ReasonsAsync(response));
        Assert.Equal(2000, await MoneyAsync(characterId));
        Assert.Equal([(locked, true), (unlocked, false)], (await EntriesAsync(characterId)).Select(entry => (entry.Id, entry.Locked)));
    }

    [Fact]
    public async Task Synthesize_LockedSwordOccupiesTheLastWeaponSlot()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        for (var slot = 1; slot < InventoryRules.SlotsPerCategory; slot++)
        {
            await GiveAsync(characterId, "test-axe");
        }
        var locked = await GiveAsync(characterId, "test-sword", locked: true);
        var ore = await GiveAsync(characterId, "test-ore", 3);

        var response = await client.PostAsJsonAsync("/api/forge/synthesize", new { recipeId = "test-forge-sword", attempts = 1 }, CancellationToken);

        Assert.Equal(["BAG_FULL"], await ReasonsAsync(response));
        Assert.Equal(2000, await MoneyAsync(characterId));
        var entries = await EntriesAsync(characterId);
        Assert.Equal(InventoryRules.SlotsPerCategory + 1, entries.Count);
        Assert.True(entries.Single(entry => entry.Id == locked).Locked);
        Assert.Equal(3, entries.Single(entry => entry.Id == ore).Quantity);
    }

    // 新角色 2000 金錢：合成 2 次，材料全扣、成功幾次就多幾把劍、扣幾個 1000
    [Fact]
    public async Task Synthesize_EndpointReturnsCounts()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-ore", 6);

        Assert.Equal(
            ["INVALID_QUANTITY"],
            await ReasonsAsync(await client.PostAsJsonAsync("/api/forge/synthesize", new { recipeId = "test-forge-sword", attempts = 0 }, CancellationToken)));
        var unknown = await client.PostAsJsonAsync("/api/forge/synthesize", new { recipeId = "nope", attempts = 1 }, CancellationToken);
        Assert.Equal(HttpStatusCode.NotFound, unknown.StatusCode);

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/synthesize", new { recipeId = "test-forge-sword", attempts = 2 }, CancellationToken));

        var successes = result.GetProperty("successes").GetInt32();
        Assert.InRange(successes, 0, 2);
        Assert.Equal(2, result.GetProperty("attempts").GetInt32());
        Assert.Equal(1000L * successes, result.GetProperty("cost").GetInt64());
        var inventory = result.GetProperty("inventory");
        Assert.Empty(Items(inventory, "Material").EnumerateArray());
        Assert.Equal(successes, Items(inventory, "Weapon").GetArrayLength());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(2000 - 1000L * successes, me.GetProperty("money").GetInt64());
    }

    // 規格「Merging through a refine stone recipe」：0 元、5 顆 Lv1 合 2 次 → 剩 1 顆、多 2 顆 Lv2
    [Fact]
    public async Task Synthesize_merges_through_a_refine_stone_recipe()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-refine-stone", 5);
        await SetMoneyAsync(characterId, 0);

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/synthesize", new { recipeId = "stone-merge-test-refine-stone-2", attempts = 2 }, CancellationToken));

        Assert.Equal((2, 2, 0L), (
            result.GetProperty("successes").GetInt32(), result.GetProperty("attempts").GetInt32(), result.GetProperty("cost").GetInt64()));
        Assert.Equal(
            [("test-refine-stone", 1), ("test-refine-stone-2", 2)],
            Items(result.GetProperty("inventory"), "RefineStone").EnumerateArray()
                .Select(item => (item.GetProperty("itemId").GetString(), item.GetProperty("quantity").GetInt32())));
    }

    // 規格的三個基本石合成情況：500 元（或 300 元）、成功率 90%、花費 200。擲 0.90 → r = 91 失敗，擲 0.89 → r = 90 成功
    [Theory]
    [InlineData(0.90, 0, 0, 500)]
    [InlineData(0.89, 1, 200, 300)]
    public async Task Synthesize_a_combination_takes_the_stones_and_charges_only_a_success(double roll, int successes, long cost, long moneyLeft)
    {
        await using var factory = new EndlessBattleApiFactory(database) { Random = new SameRollRandomFactory(roll) };
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-refine-stone-2");
        await GiveAsync(characterId, "test-arcane-refine-stone-2");
        await SetMoneyAsync(characterId, 500);

        var result = await ReadAsync(await client.PostAsJsonAsync(
            "/api/forge/synthesize", new { recipeId = "stone-combine-test-sun-refine-stone-2", attempts = 1 }, CancellationToken));

        Assert.Equal((successes, 1, cost), (
            result.GetProperty("successes").GetInt32(), result.GetProperty("attempts").GetInt32(), result.GetProperty("cost").GetInt64()));
        Assert.Equal(
            Enumerable.Repeat("test-sun-refine-stone-2", successes),
            Items(result.GetProperty("inventory"), "RefineStone").EnumerateArray().Select(item => item.GetProperty("itemId").GetString()));
        Assert.Equal(moneyLeft, await MoneyAsync(characterId));
    }

    [Fact]
    public async Task Synthesize_a_combination_needs_money_for_every_attempt()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-refine-stone-2", 2);
        await GiveAsync(characterId, "test-arcane-refine-stone-2", 2);
        await SetMoneyAsync(characterId, 300);

        Assert.Equal(
            ["NOT_ENOUGH_MONEY"],
            await ReasonsAsync(await client.PostAsJsonAsync(
                "/api/forge/synthesize", new { recipeId = "stone-combine-test-sun-refine-stone-2", attempts = 2 }, CancellationToken)));

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        Assert.Equal([2, 2], Items(inventory, "RefineStone").EnumerateArray().Select(item => item.GetProperty("quantity").GetInt32()));
        Assert.Equal(300, await MoneyAsync(characterId));
    }

    private sealed class SameRollRandomFactory(double roll) : IRandomSourceFactory
    {
        public IRandomSource Create() => new ScriptedRandom(roll);
    }

    private async Task SetMoneyAsync(long characterId, long money)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Money, money), CancellationToken);
    }

    // 拆石器 24% 回收，成敗不寫死：孔位一律清空、拆石器用掉，回收時魔石回背包
    [Fact]
    public async Task Unsocket_Route()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword", holes: 1);
        var stone = await GiveAsync(characterId, "test-stone");
        await ReadAsync(await client.PostAsJsonAsync("/api/forge/socket", new { inventoryId = sword, hole = 1, stoneInventoryId = stone }, CancellationToken));
        await GiveAsync(characterId, "item-1378");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/forge/unsocket", new { inventoryId = sword, hole = 1 }, CancellationToken));

        var recovered = result.GetProperty("recovered").GetBoolean();
        var inventory = result.GetProperty("inventory");
        Assert.Empty(Assert.Single(Items(inventory, "Weapon").EnumerateArray()).GetProperty("sockets").EnumerateArray());
        Assert.Empty(Items(inventory, "Material").EnumerateArray());
        Assert.Equal(recovered ? ["test-stone"] : [], Items(inventory, "Stone").EnumerateArray().Select(item => item.GetProperty("itemId").GetString()));
    }

    // 拆掉劍上的生命魔石後目前 HP 存成 350；再戴生命護符上限回到 850，目前 HP 不跟著補
    [Fact]
    public async Task Unsocket_StoresTheLoweredHealthPoints()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword", holes: 1);
        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, sword, 0, StatBonus.Zero, [new SocketedStone(1, "test-random-stone", StatBonus.Zero with { MaxHealthPoints = 500 })], 1, CancellationToken);
        }

        var amulet = await GiveAsync(characterId, "test-life-amulet");
        await GiveAsync(characterId, "item-1378");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken));
        await SetHealthPointsAsync(characterId, 850);

        await ReadAsync(await client.PostAsJsonAsync("/api/forge/unsocket", new { inventoryId = sword, hole = 1 }, CancellationToken));
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal((850, 350), (me.GetProperty("stats").GetProperty("maxHealthPoints").GetInt32(), me.GetProperty("healthPoints").GetInt32()));
    }

    private async Task SetHealthPointsAsync(long characterId, int healthPoints)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Hp, healthPoints), CancellationToken);
    }

    // 鑽孔器 8% 成功，成敗不寫死：鑽孔器一律用掉，成功時孔數 +1
    [Fact]
    public async Task Drill_Route()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        await GiveAsync(characterId, "item-3361");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/forge/drill", new { inventoryId = sword }, CancellationToken));

        var success = result.GetProperty("success").GetBoolean();
        var inventory = result.GetProperty("inventory");
        Assert.Equal(success ? 1 : 0, Assert.Single(Items(inventory, "Weapon").EnumerateArray()).GetProperty("holes").GetInt32());
        Assert.Empty(Items(inventory, "Material").EnumerateArray());
    }

    private async Task<long> MoneyAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await context.Characters.Where(character => character.Id == characterId).Select(character => character.Money).SingleAsync(CancellationToken);
    }

    [Theory]
    [InlineData("POST", "/api/forge/refine")]
    [InlineData("POST", "/api/forge/socket")]
    [InlineData("POST", "/api/forge/unsocket")]
    [InlineData("POST", "/api/forge/drill")]
    [InlineData("GET", "/api/forge/recipes")]
    [InlineData("GET", "/api/forge/refine-stones")]
    [InlineData("GET", "/api/forge/stone-recipes")]
    [InlineData("POST", "/api/forge/synthesize")]
    public async Task Forge_RequiresAuthentication(string method, string path)
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().SendAsync(new HttpRequestMessage(new HttpMethod(method), path), CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }
}
