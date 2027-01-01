using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Rest;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace EndlessBattle.Tests.Api;

// 新戰士：Base str 15 → at 15、沒穿裝備 df 0。商店在 Task 4，測試直接把道具寫進背包表
public class InventoryEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<(HttpClient Client, long CharacterId)> CreateCharacterAsync(WebApplicationFactory<Program> factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("背包");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await client.EnterAdventureAsync();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    private async Task<long> GiveAsync(long characterId, string itemId, int quantity = 1)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, itemId, quantity), CancellationToken);
    }

    private async Task SetBagExpansionsAsync(long characterId, string json)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(update => update.SetProperty(character => character.BagExpansions, json), CancellationToken);
    }

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 使用密藥的回應帶出道具與開始時刻，形狀同密藥清單
    [Fact]
    public async Task Use_ElixirResponseCarriesTheItem()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var elixir = await GiveAsync(characterId, "test-exp-elixir");
        var now = factory.Clock.UtcNow;

        var buff = (await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = elixir }, CancellationToken))).GetProperty("buff");

        Assert.Equal("test-exp-elixir", buff.GetProperty("itemId").GetString());
        Assert.Equal("測試經驗密藥", buff.GetProperty("itemName").GetString());
        Assert.Equal(now, buff.GetProperty("startsAt").GetDateTimeOffset());
    }

    // 規格 Using an item reports the adventure it settled：離開 2 小時後喝密藥，回應帶那 2 小時的離開期間報告與結算摘要，形狀同 /api/adventure/offline
    [Fact]
    public async Task Use_ElixirAfterTwoHours_ReportsTheTimeAway()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var elixir = await GiveAsync(characterId, "test-exp-elixir");
        factory.Clock.Advance(TimeSpan.FromHours(2));

        var settled = (await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = elixir }, CancellationToken))).GetProperty("offline");

        Assert.Equal(7200, settled.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        var summary = settled.GetProperty("summary");
        Assert.True(summary.GetProperty("fights").GetInt32() > 0);
        Assert.True(summary.GetProperty("experience").GetInt64() > 0 || summary.GetProperty("money").GetInt64() > 0);
        Assert.True(summary.GetProperty("rests").GetInt32() > 0);
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(me.GetProperty("level").GetInt32(), settled.GetProperty("character").GetProperty("level").GetInt32());
        // 已經結算過：接著進冒險頁不會再有那 2 小時
        var entered = await ReadAsync(await client.PostAsync("/api/adventure/offline", null, CancellationToken));
        Assert.Equal(0, entered.GetProperty("summary").GetProperty("fights").GetInt32());
    }

    // 只給道具的魔石寶箱不先結算
    [Fact]
    public async Task Use_StoneBox_ReportsNoTimeAway()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var box = await GiveAsync(characterId, "test-stone-box");
        factory.Clock.Advance(TimeSpan.FromHours(2));

        var body = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = box }, CancellationToken));

        Assert.Equal(JsonValueKind.Null, body.GetProperty("offline").ValueKind);
    }

    // 剛結算過（剛建好角色）就用經驗膠囊：報告裡沒有戰鬥
    [Fact]
    public async Task Use_CapsuleRightAfterSettling_ReportsNoBattles()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");

        var settled = (await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken))).GetProperty("offline");

        Assert.Equal(0, settled.GetProperty("summary").GetProperty("fights").GetInt32());
        Assert.Equal(0, settled.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
    }

    // 規格 job-proficiency-levels「sources of a level-up」：經驗 600 的新戰士用 500 經驗膠囊升一級 → 戰士熟練度 400 寫進資料庫；
    // 規格 elixir-buffs「A level-up from an experience capsule」：熟練密藥 ×1.5 生效時 → 600；
    // 「Elixir and lodging of the same kind multiply」：修練廂房 ×1.10 → 440，密藥加廂房 → 660
    [Theory]
    [InlineData(false, false, 400)]
    [InlineData(true, false, 600)]
    [InlineData(false, true, 440)]
    [InlineData(true, true, 660)]
    public async Task Use_CapsuleLevelUpAddsProficiency(bool elixir, bool lodging, long expected)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, 600), CancellationToken);
        }

        if (elixir)
        {
            using var scope = factory.Services.CreateScope();
            await scope.ServiceProvider.GetRequiredService<IBuffRepository>().SaveAsync(
                characterId, new CharacterBuff(BuffKind.JobExperience, 1.5, factory.Clock.UtcNow.AddMinutes(-1), factory.Clock.UtcNow.AddHours(1)), CancellationToken);
        }

        if (lodging)
        {
            using var scope = factory.Services.CreateScope();
            await scope.ServiceProvider.GetRequiredService<ILodgingRepository>().SaveBookingAsync(
                characterId, new Lodging("training-chamber", factory.Clock.UtcNow.AddMinutes(-1), factory.Clock.UtcNow.AddHours(1)), null,
                factory.Clock.UtcNow.AddDays(-1), CancellationToken);
        }

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        Assert.Equal(1, result.GetProperty("levelsGained").GetInt32());
        Assert.Equal(expected, result.GetProperty("levelUp").GetProperty("proficiency").GetInt64());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        var warrior = me.GetProperty("jobProficiency").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "warrior");
        Assert.Equal(expected, warrior.GetProperty("proficiency").GetInt64());
    }

    // 規格 job-proficiency-levels「Proficiency points stop at the total」：現職已練滿（50,000）用膠囊升級 → 回報熟練度 0、資料庫不變
    [Fact]
    public async Task 已練滿的職業用膠囊升級熟練度不變()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, 600), CancellationToken);
        }

        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, "warrior", 50_000, CancellationToken);
        }

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        Assert.Equal(0, result.GetProperty("levelUp").GetProperty("proficiency").GetInt64());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        var warrior = me.GetProperty("jobProficiency").EnumerateArray().Single(job => job.GetProperty("jobId").GetString() == "warrior");
        Assert.Equal(50_000, warrior.GetProperty("proficiency").GetInt64());
        await using var after = database.CreateDbContext();
        Assert.Equal(50_000, await after.CharacterJobProficiencies.Where(row => row.CharacterId == characterId && row.JobId == "warrior").Select(row => row.Proficiency).SingleAsync(CancellationToken));
    }

    // 設計「API 欄位」：心得書拿掉後使用道具的回應不再帶 skillPoints
    [Fact]
    public async Task 回應沒有技能點欄位()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        Assert.True(result.TryGetProperty("levelsGained", out _));
        Assert.False(result.TryGetProperty("skillPoints", out _));
    }

    // 規格 level-up-popup「A capsule after unsettled battles」：未結算的戰鬥升一級（下一級門檻 1、經驗 1,685），
    // 結算後經驗約 1,684＋獎勵、Lv 2 門檻 2,184，膠囊 +500 再升一級；兩段各自一份回報、接在一起
    [Fact]
    public async Task 膠囊的回報與結算的回報分開()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, 1_685).SetProperty(character => character.NextExp, 1), CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(10));

        var body = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        var settled = body.GetProperty("offline").GetProperty("levelUp");
        var used = body.GetProperty("levelUp");
        Assert.Equal((1, 2), (settled.GetProperty("levelBefore").GetInt32(), settled.GetProperty("levelAfter").GetInt32()));
        Assert.Equal((2, 3), (used.GetProperty("levelBefore").GetInt32(), used.GetProperty("levelAfter").GetInt32()));
        Assert.Equal(body.GetProperty("levelsGained").GetInt32(), used.GetProperty("levelAfter").GetInt32() - used.GetProperty("levelBefore").GetInt32());
        Assert.Equal((400L, 400L), (settled.GetProperty("proficiency").GetInt64(), used.GetProperty("proficiency").GetInt64()));
    }

    // 規格 level-up-popup「Responses that gain levels carry a level-up report」：熟練度 3,800 時未結算的戰鬥升一級（+400 → 4,200，跨過 Lv1 門檻 4,000），
    // 膠囊在結算之後才讀熟練度 → 膠囊回報的熟練度等級從結算後的 Lv1 起算
    [Fact]
    public async Task 膠囊回報的熟練度等級從結算後起算()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, 1_685).SetProperty(character => character.NextExp, 1), CancellationToken);
        }

        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, "warrior", 3_800, CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(10));

        var body = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        var settled = body.GetProperty("offline").GetProperty("levelUp");
        var used = body.GetProperty("levelUp");
        Assert.Equal((0, 1), (settled.GetProperty("proficiencyLevelBefore").GetInt32(), settled.GetProperty("proficiencyLevelAfter").GetInt32()));
        Assert.Equal((1, 1), (used.GetProperty("proficiencyLevelBefore").GetInt32(), used.GetProperty("proficiencyLevelAfter").GetInt32()));
    }

    // 規格 region-eggs「A full stable」：已有 50 隻寵物時用蛋 → 400 PETS_FULL，蛋還在、仍是 50 隻
    [Fact]
    public async Task Use_EggWithAFullStableIsRefused()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var egg = await GiveAsync(characterId, "test-pet-egg");
        using var scope = factory.Services.CreateScope();
        var pets = scope.ServiceProvider.GetRequiredService<IPetRepository>();
        for (var index = 0; index < 50; index++)
        {
            await pets.AddAsync(characterId, TestPets.Create(carried: false), CancellationToken);
        }

        var response = await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = egg }, CancellationToken);

        Assert.Equal(["PETS_FULL"], await ReasonsOf400Async(response));
        await using var context = database.CreateDbContext();
        Assert.Equal(1, await context.CharacterInventories.Where(row => row.Id == egg).Select(row => row.Quantity).SingleAsync(CancellationToken));
        Assert.Equal(50, (await pets.ListAsync(characterId, CancellationToken)).Count);
    }

    // 規格 region-eggs「An egg reports what hatched」：回應帶存進獸欄那隻的物種、名字、等級與個性，以及物種的稀有度，沒有 petName
    [Fact]
    public async Task Use_EggReportsTheHatchedPet()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var egg = await GiveAsync(characterId, "test-pet-egg");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = egg }, CancellationToken));

        using var scope = factory.Services.CreateScope();
        var stored = Assert.Single(await scope.ServiceProvider.GetRequiredService<IPetRepository>().ListAsync(characterId, CancellationToken));
        var hatched = result.GetProperty("hatchedPet");
        Assert.Equal(stored.MonsterId, hatched.GetProperty("monsterId").GetString());
        Assert.Equal(stored.Name, hatched.GetProperty("name").GetString());
        Assert.Equal(stored.Level, hatched.GetProperty("level").GetInt32());
        Assert.Equal(stored.Personality.ToString(), hatched.GetProperty("personality").GetString());
        var species = factory.Services.GetRequiredService<IGameContent>().GetMonster(stored.MonsterId);
        Assert.Equal(species.Rarity.ToString(), hatched.GetProperty("rarity").GetString());
        Assert.False(result.TryGetProperty("petName", out _));
    }

    // 規格 region-eggs「Other items report no pet」
    [Fact]
    public async Task Use_CapsuleReportsNoPet()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        Assert.Equal(JsonValueKind.Null, result.GetProperty("hatchedPet").ValueKind);
    }

    // 規格 item-use「A use that grants nothing」
    [Fact]
    public async Task Use_Capsule_ObtainsNothing()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var capsule = await GiveAsync(characterId, "test-exp-capsule");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = capsule }, CancellationToken));

        Assert.Equal(JsonValueKind.Array, result.GetProperty("obtained").ValueKind);
        Assert.Empty(result.GetProperty("obtained").EnumerateArray());
    }

    // 規格 item-use「A large stone box grants two stones」：大魔石寶箱抽出兩顆不重複的魔石，依抽出順序各一項；
    // 抽取本身由 Domain 測，這裡測回應怎麼組（同一種合併、加總數量）
    [Fact]
    public void Obtained_ListsEachDrawnItemInOrder()
    {
        var content = TestGameContent.Instance;

        var obtained = InventoryEndpoints.ToObtained(["test-random-stone", "test-stone"], content);

        Assert.Equal(
            [("test-random-stone", "測試隨機魔石", ItemCategory.Stone, 1), ("test-stone", "測試攻擊魔石", ItemCategory.Stone, 1)],
            obtained.Select(item => (item.ItemId, item.Name, item.Category, item.Quantity)));
        var merged = Assert.Single(InventoryEndpoints.ToObtained(["test-stone", "test-stone"], content));
        Assert.Equal(2, merged.Quantity);
    }

    [Fact]
    public async Task Inventory_WeaponWithSkill_ReturnsWeaponSkill()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-burst-blade");
        await GiveAsync(characterId, "test-sword");

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));

        var items = Category(inventory, "Weapon").GetProperty("items").EnumerateArray().ToList();
        var skill = items.Single(item => item.GetProperty("itemId").GetString() == "test-burst-blade").GetProperty("weaponSkill");
        Assert.Equal(("burst", "爆氣", 2, 100), (skill.GetProperty("skillId").GetString(), skill.GetProperty("name").GetString(), skill.GetProperty("level").GetInt32(), skill.GetProperty("rate").GetInt32()));
        Assert.Equal(JsonValueKind.Null, items.Single(item => item.GetProperty("itemId").GetString() == "test-sword").GetProperty("weaponSkill").ValueKind);
    }

    // 規格 bag-actions：contentOrder 是道具在內容清單的位置（從 0 起）
    [Fact]
    public async Task Inventory_ItemsCarryContentOrder()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-refine-stone");
        await GiveAsync(characterId, "test-power-ring");

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));

        Assert.Equal(3, BagItem(inventory, "test-refine-stone").GetProperty("contentOrder").GetInt32());
        Assert.Equal(10, BagItem(inventory, "test-power-ring").GetProperty("contentOrder").GetInt32());
    }

    // 規格 bag-actions：Refine stone that rolls maximum health points
    [Fact]
    public async Task Inventory_RefineStoneRangesIncludeMaximumHealthPoints()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-health-refine-stone");

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));

        var ranges = BagItem(inventory, "test-health-refine-stone").GetProperty("refineRanges").EnumerateArray()
            .Select(range => (range.GetProperty("stat").GetString(), range.GetProperty("minimum").GetInt32(), range.GetProperty("maximum").GetInt32()))
            .ToList();
        Assert.Equal([("maxHealthPoints", 25, 50)], ranges);
    }

    // 規格 region-eggs「The bag tells which place an egg belongs to」：蛋帶地點名（測試寵物蛋是測試平原的），其他道具是 null
    [Fact]
    public async Task Inventory_EggCarriesItsPlaceName()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-pet-egg");
        await GiveAsync(characterId, "test-supply");

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));

        Assert.Equal("測試平原", BagItem(inventory, "test-pet-egg").GetProperty("eggPlaceName").GetString());
        Assert.Equal(JsonValueKind.Null, BagItem(inventory, "test-supply").GetProperty("eggPlaceName").ValueKind);
    }

    // 規格 bag-actions：密藥、魔石、精鍊石各自帶效果數值，其他效果欄位是 null 或空；鑰匙沒有效果
    [Fact]
    public async Task Inventory_EffectFieldsFollowItemKind()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        foreach (var itemId in new[] { "test-exp-elixir", "test-stone", "test-random-stone", "test-refine-stone", "test-key", "test-sword" })
        {
            await GiveAsync(characterId, itemId);
        }

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));

        var elixir = BagItem(inventory, "test-exp-elixir").GetProperty("elixir");
        Assert.Equal(("Experience", 1.5, 3600), (elixir.GetProperty("kind").GetString(), elixir.GetProperty("multiplier").GetDouble(), elixir.GetProperty("seconds").GetInt32()));

        var fixedStone = BagItem(inventory, "test-stone").GetProperty("stone");
        Assert.False(fixedStone.GetProperty("random").GetBoolean());
        Assert.Equal(5, fixedStone.GetProperty("fixed").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(JsonValueKind.Null, fixedStone.GetProperty("minimum").ValueKind);
        Assert.Equal(JsonValueKind.Null, fixedStone.GetProperty("maximum").ValueKind);

        var randomStone = BagItem(inventory, "test-random-stone").GetProperty("stone");
        Assert.True(randomStone.GetProperty("random").GetBoolean());
        Assert.Equal(1, randomStone.GetProperty("minimum").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(5, randomStone.GetProperty("maximum").GetProperty("physicalAttack").GetInt32());

        var ranges = BagItem(inventory, "test-refine-stone").GetProperty("refineRanges").EnumerateArray()
            .Select(range => (range.GetProperty("stat").GetString(), range.GetProperty("minimum").GetInt32(), range.GetProperty("maximum").GetInt32()))
            .ToList();
        Assert.Equal([("physicalAttack", 1, 2), ("physicalArmor", 1, 2)], ranges);

        Assert.False(BagItem(inventory, "test-key").TryGetProperty("key", out _));

        var sword = BagItem(inventory, "test-sword");
        Assert.Equal(JsonValueKind.Null, sword.GetProperty("elixir").ValueKind);
        Assert.Equal(JsonValueKind.Null, sword.GetProperty("stone").ValueKind);
        Assert.Empty(sword.GetProperty("refineRanges").EnumerateArray());
    }

    private static JsonElement BagItem(JsonElement inventory, string itemId) =>
        inventory.GetProperty("bag").EnumerateArray()
            .SelectMany(category => category.GetProperty("items").EnumerateArray())
            .Single(item => item.GetProperty("itemId").GetString() == itemId);

    private static JsonElement Category(JsonElement inventory, string category) =>
        inventory.GetProperty("bag").EnumerateArray().Single(bag => bag.GetProperty("category").GetString() == category);

    [Fact]
    public async Task Get_ShowsBagAndLoadout()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        await GiveAsync(characterId, "test-supply", 5);

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        Assert.Equal(12, inventory.GetProperty("bag").GetArrayLength());
        var weapons = Category(inventory, "Weapon");
        Assert.Equal(15, weapons.GetProperty("capacity").GetInt32());
        var item = Assert.Single(weapons.GetProperty("items").EnumerateArray());
        Assert.Equal(sword, item.GetProperty("inventoryId").GetInt64());
        Assert.Equal("測試鐵劍", item.GetProperty("name").GetString());
        Assert.Equal(8, item.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(10, item.GetProperty("requires").GetProperty("strength").GetInt32());
        Assert.Equal(5, Category(inventory, "Consumable").GetProperty("items")[0].GetProperty("quantity").GetInt32());
        Assert.Empty(inventory.GetProperty("equipment").EnumerateArray());
        Assert.Equal(0, inventory.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
    }

    // 規格 bag-actions「Bag and loadout」：穿著的護甲不在身體類、在 equipment 的 Body，加成算進 bonus
    [Fact]
    public async Task Get_ShowsWornArmorInTheLoadoutOnly()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        var armor = await GiveAsync(characterId, "test-armor");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = armor }, CancellationToken));

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        Assert.Empty(Category(inventory, "Body").GetProperty("items").EnumerateArray());
        Assert.Equal(sword, Assert.Single(Category(inventory, "Weapon").GetProperty("items").EnumerateArray()).GetProperty("inventoryId").GetInt64());
        var worn = Assert.Single(inventory.GetProperty("equipment").EnumerateArray());
        Assert.Equal("Body", worn.GetProperty("slot").GetString());
        Assert.Equal(armor, worn.GetProperty("item").GetProperty("inventoryId").GetInt64());
        Assert.Equal(4, inventory.GetProperty("bonus").GetProperty("physicalArmor").GetInt32());
    }

    // 規格「Battle values and item bonuses use the new names in the APIs」：加成用 physicalAttack、physicalArmor、magicArmor、armorPenetration
    [Fact]
    public async Task GetInventory_BonusesUseTheNewNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-sword");
        await GiveAsync(characterId, "test-armor");

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var sword = BagItem(inventory, "test-sword").GetProperty("bonus");
        var armor = BagItem(inventory, "test-armor").GetProperty("bonus");
        Assert.Equal(8, sword.GetProperty("physicalAttack").GetInt32());
        Assert.Equal(4, armor.GetProperty("physicalArmor").GetInt32());
        Assert.Equal(0, armor.GetProperty("magicArmor").GetInt32());
        Assert.Equal(0, armor.GetProperty("armorPenetration").GetInt32());
        Assert.All(new[] { sword, armor, inventory.GetProperty("bonus") }, bonus =>
            Assert.DoesNotContain(new[] { "attack", "defense", "magicDefense" }, name => bonus.TryGetProperty(name, out _)));
    }

    // 規格 Scenario「An equipped rating bonus reaches the stats」：敏捷 10 的戰士穿上物理暴擊 +40 的鐵甲 → 50；
    // 正式內容與 TestContent 不填戰鬥值，這裡在暫存的內容資料夾裡改測試鐵甲
    [Fact]
    public async Task EquippedRatingBonus_ReachesTheStats()
    {
        using var directories = new AdminContentDirectories();
        var itemsFile = Path.Combine(directories.Official, "items.json");
        var items = File.ReadAllText(itemsFile);
        const string armorBonus = """{"id": "test-armor", "name": "測試鐵甲", "category": "Body", "bonus": {"physicalArmor": 4}""";
        Assert.Contains(armorBonus, items);
        File.WriteAllText(itemsFile, items.Replace(armorBonus, armorBonus.Replace("\"physicalArmor\": 4", "\"physicalArmor\": 4, \"physicalCritical\": 40")));
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(directories.Configure(factory));
        var armor = await GiveAsync(characterId, "test-armor");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = armor }, CancellationToken));

        var stats = (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("stats");
        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        Assert.Equal(50, stats.GetProperty("physicalCritical").GetInt32());
        var worn = Assert.Single(inventory.GetProperty("equipment").EnumerateArray()).GetProperty("item");
        Assert.Equal(40, worn.GetProperty("bonus").GetProperty("physicalCritical").GetInt32());
    }

    // 規格 combat-stat-weights Scenario「The inventory carries the current job's weights」：十個鍵、每個都有四個能力，沒用的是 0；沒有 ratingPerStat
    [Fact]
    public async Task Inventory_CarriesCombatWeights_NotRatingPerStat()
    {
        using var directories = new AdminContentDirectories();
        WarriorHitWeights.Apply(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(directories.Configure(factory));

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var weights = inventory.GetProperty("combatWeights");
        Assert.Equal(
            [
                "hit", "evasion", "physicalCritical", "magicCritical", "physicalCriticalResistance", "magicCriticalResistance", "magicResistance",
                "statusResistance", "physicalArmor", "magicArmor",
            ],
            weights.EnumerateObject().Select(weight => weight.Name));
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"strength":0.3,"intelligence":0,"agility":0.7,"spirit":0}"""),
            JsonNode.Parse(weights.GetProperty("hit").GetRawText())));
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"strength":0.2,"intelligence":0,"agility":0,"spirit":0}"""),
            JsonNode.Parse(weights.GetProperty("physicalArmor").GetRawText())));
        Assert.False(inventory.TryGetProperty("ratingPerStat", out _));
    }

    // 規格 Scenario「Inventory carries the job's damage settings」：測試戰士權重 力量 1.2＋敏捷 0.4，沒寫的權重是 0；不帶穩定度
    [Fact]
    public async Task GetInventory_CarriesTheJobDamageSettings()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        Assert.Equal(
            """{"physicalWeights":{"strength":1.2,"intelligence":0,"agility":0.4,"spirit":0},"magicWeights":{"strength":0,"intelligence":0,"agility":0,"spirit":0}}""",
            inventory.GetProperty("jobDamage").GetRawText());
    }

    // 每類容量＝基本格數（材料 40、其他 15）＋該類擴充：勳章 10 → 25、武器 5 → 20
    [Fact]
    public async Task Get_ReportsCapacityPerCategory()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBagExpansionsAsync(characterId, """{"Medal": 10, "Weapon": 5}""");

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var capacities = inventory.GetProperty("bag").EnumerateArray()
            .ToDictionary(bag => bag.GetProperty("category").GetString()!, bag => bag.GetProperty("capacity").GetInt32());
        Assert.Equal((25, 20, 40), (capacities["Medal"], capacities["Weapon"], capacities["Material"]));
        Assert.All(capacities.Where(pair => pair.Key is not ("Medal" or "Weapon" or "Material")), pair => Assert.Equal(15, pair.Value));
    }

    private async Task<int> VersionAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await context.Characters.Where(character => character.Id == characterId).Select(character => character.Version).SingleAsync(CancellationToken);
    }

    private static async Task<IReadOnlyList<string>> ReasonsOf400Async(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        return problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()!).ToList();
    }

    private static IReadOnlyDictionary<string, int> Capacities(JsonElement inventory) =>
        inventory.GetProperty("bag").EnumerateArray()
            .ToDictionary(bag => bag.GetProperty("category").GetString()!, bag => bag.GetProperty("capacity").GetInt32());

    // 3 張擴充券擴勳章兩次：勳章 25、券剩 1 張、其他跟使用前一樣
    [Fact]
    public async Task Expand_AddsTicketAmountToCategory()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var ticket = await GiveAsync(characterId, "test-bag-expansion", 3);
        var before = Capacities(await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken));

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/expand", new { inventoryId = ticket, category = "Medal" }, CancellationToken));
        var inventory = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/expand", new { inventoryId = ticket, category = "Medal" }, CancellationToken));

        var capacities = Capacities(inventory);
        Assert.Equal(25, capacities["Medal"]);
        Assert.Equal(before.Where(pair => pair.Key != "Medal"), capacities.Where(pair => pair.Key != "Medal"));
        var stack = Category(inventory, "Consumable").GetProperty("items").EnumerateArray().Single(item => item.GetProperty("inventoryId").GetInt64() == ticket);
        Assert.Equal(1, stack.GetProperty("quantity").GetInt32());
    }

    // 規格的四種拒絕，加上不在 12 類裡的數字分類：回 400 與原因，背包、容量、版本都不變
    [Fact]
    public async Task Expand_RefusesWithReason()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var ticket = await GiveAsync(characterId, "test-bag-expansion", 2);
        var supply = await GiveAsync(characterId, "test-supply", 3);
        var before = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        var version = await VersionAsync(characterId);

        object[] requests =
        [
            new { inventoryId = 999999, category = "Medal" },
            new { inventoryId = supply, category = "Medal" },
            new { inventoryId = ticket, category = "Pocket" },
            new { inventoryId = ticket },
            new { inventoryId = ticket, category = 99 },
        ];
        var reasons = new List<IReadOnlyList<string>>();
        foreach (var request in requests)
        {
            reasons.Add(await ReasonsOf400Async(await client.PostAsJsonAsync("/api/inventory/expand", request, CancellationToken)));
        }

        Assert.Equal([["ITEM_NOT_FOUND"], ["NOT_USABLE"], ["REQUEST_INVALID"], ["REQUEST_INVALID"], ["REQUEST_INVALID"]], reasons);
        var after = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        Assert.Equal(before.GetRawText(), after.GetRawText());
        Assert.Equal(version, await VersionAsync(characterId));
    }

    // 擴充券從「使用」用：400 NOT_USABLE，數量不變
    [Fact]
    public async Task Use_RefusesBagExpansionTicket()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var ticket = await GiveAsync(characterId, "test-bag-expansion", 2);

        var response = await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = ticket }, CancellationToken);

        Assert.Equal(["NOT_USABLE"], await ReasonsOf400Async(response));
        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        Assert.Equal(2, Category(inventory, "Consumable").GetProperty("items")[0].GetProperty("quantity").GetInt32());
    }

    [Fact]
    public async Task Get_ReturnsRefineStoneLevel_OnlyForRefineStones()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-sword");
        await GiveAsync(characterId, "test-refine-stone-2", 3);

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var stone = Assert.Single(Category(inventory, "RefineStone").GetProperty("items").EnumerateArray());
        Assert.Equal(2, stone.GetProperty("refineStoneLevel").GetInt32());
        var sword = Assert.Single(Category(inventory, "Weapon").GetProperty("items").EnumerateArray());
        Assert.Equal(JsonValueKind.Null, sword.GetProperty("refineStoneLevel").ValueKind);
    }

    [Fact]
    public async Task Get_ReturnsStoneNamesWithSockets()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, sword, 0, StatBonus.Zero, [new SocketedStone(1, "test-stone", StatBonus.Zero with { Attack = 5 })], 1, CancellationToken);
        }

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var item = Assert.Single(Category(inventory, "Weapon").GetProperty("items").EnumerateArray());
        var socket = Assert.Single(item.GetProperty("sockets").EnumerateArray());
        Assert.Equal("test-stone", socket.GetProperty("stoneId").GetString());
        Assert.Equal("測試攻擊魔石", socket.GetProperty("stoneName").GetString());
    }

    // 規格 forge「A stone changed after socketing」：存的是 +2，內容現在是 +5
    [Fact]
    public async Task Get_FixedStoneInASocketFollowsTheContent()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveSocketedSwordAsync(characterId, new SocketedStone(1, "test-stone", StatBonus.Zero with { Attack = 2 }));

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var item = Assert.Single(Category(inventory, "Weapon").GetProperty("items").EnumerateArray());
        var socket = Assert.Single(item.GetProperty("sockets").EnumerateArray());
        Assert.Equal(5, socket.GetProperty("rolled").GetProperty("physicalAttack").GetInt32());
    }

    // 規格 forge「A stone missing from the content」：背包照樣讀得到
    [Fact]
    public async Task Get_ReadsAnItemWhoseStoneLeftTheContent()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveSocketedSwordAsync(characterId, new SocketedStone(1, "removed-stone", StatBonus.Zero with { Attack = 500 }));
        await using (var context = database.CreateDbContext())
        {
            await new EquipmentRepository(context, TestGameContent.Instance).SetSlotAsync(characterId, EquipmentSlot.Weapon, sword, CancellationToken);
        }

        var response = await client.GetAsync("/api/inventory", CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var inventory = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(8, inventory.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
    }

    // 規格 forge「The kind is in the responses」
    [Fact]
    public async Task The_kind_is_in_the_responses()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-magic-armor-stone");
        await GiveSocketedSwordAsync(
            characterId,
            new SocketedStone(1, "test-stone", StatBonus.Zero with { Attack = 5 }),
            new SocketedStone(2, "test-attack-stone-1", StatBonus.Zero with { Attack = 3 }));

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var stone = Assert.Single(Category(inventory, "Stone").GetProperty("items").EnumerateArray());
        Assert.Equal("magicArmor", stone.GetProperty("stone").GetProperty("kind").GetString());
        var sockets = Assert.Single(Category(inventory, "Weapon").GetProperty("items").EnumerateArray()).GetProperty("sockets");
        Assert.Equal([null, "physicalAttack"], sockets.EnumerateArray().Select(socket => socket.GetProperty("kind").GetString()));
    }

    private async Task<long> GiveSocketedSwordAsync(long characterId, params SocketedStone[] sockets)
    {
        var sword = await GiveAsync(characterId, "test-sword");
        await using var context = database.CreateDbContext();
        await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
            characterId, sword, 0, StatBonus.Zero, sockets, sockets.Length, CancellationToken);
        return sword;
    }

    // 規格 Supply items use complete names：測試補給藥劑回復 50 HP、25 MP
    [Fact]
    public async Task Inventory_SupplyItemUsesCompleteNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await GiveAsync(characterId, "test-supply");

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var supply = Category(inventory, "Consumable").GetProperty("items").EnumerateArray().Single(item => item.GetProperty("itemId").GetString() == "test-supply");
        Assert.Equal(50, supply.GetProperty("supplyHealthPoints").GetInt32());
        Assert.Equal(25, supply.GetProperty("supplyManaPoints").GetInt32());
        Assert.False(supply.TryGetProperty("supplyHp", out _));
        Assert.False(supply.TryGetProperty("supplySp", out _));
    }

    // 測試鐵劍內容：bonus at 8、requires str 10；鑲上的魔石擲出 at 5
    [Fact]
    public async Task Inventory_ItemBonusUsesCompleteNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, sword, 0, StatBonus.Zero, [new SocketedStone(1, "test-stone", StatBonus.Zero with { Attack = 5 })], 1, CancellationToken);
        }

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var item = Assert.Single(Category(inventory, "Weapon").GetProperty("items").EnumerateArray());
        Assert.Equal(8, item.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
        Assert.False(item.GetProperty("bonus").TryGetProperty("at", out _));
        Assert.Equal(10, item.GetProperty("requires").GetProperty("strength").GetInt32());
        Assert.False(item.GetProperty("requires").TryGetProperty("str", out _));
        Assert.True(item.GetProperty("refineBonus").TryGetProperty("maxHealthPoints", out _));
        var socket = Assert.Single(item.GetProperty("sockets").EnumerateArray());
        Assert.Equal(5, socket.GetProperty("rolled").GetProperty("physicalAttack").GetInt32());
        Assert.True(inventory.GetProperty("bonus").TryGetProperty("magicArmor", out _));
    }

    // 測試戰士力量 15、敏捷 10（物理上限 22）：鐵劍物理攻擊 8 → 22×1.08＝24；怪力戒指 str +50 → 有效 str 65、（65×1.2＋10×0.4）×1.08＝89；裸點仍是 15
    [Fact]
    public async Task Equip_ChangesEffectiveStatsInMe()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        var ring = await GiveAsync(characterId, "test-power-ring");

        var equipped = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken));
        var slot = Assert.Single(equipped.GetProperty("equipment").EnumerateArray());
        Assert.Equal("Weapon", slot.GetProperty("slot").GetString());
        Assert.Empty(Category(equipped, "Weapon").GetProperty("items").EnumerateArray());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(24, me.GetProperty("stats").GetProperty("physicalDamage").GetInt32());

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = ring }, CancellationToken));

        me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(65, me.GetProperty("stats").GetProperty("strength").GetInt32());
        Assert.Equal(89, me.GetProperty("stats").GetProperty("physicalDamage").GetInt32());
        Assert.Equal(15, me.GetProperty("baseStats").GetProperty("strength").GetInt32());
    }

    [Fact]
    public async Task Equip_Returns400_WithStatReason()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var heavy = await GiveAsync(characterId, "test-heavy-sword");

        var response = await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = heavy }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["STAT_TOO_LOW:strength"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    // 測試護符要求精神 99，新角色的精神是 10
    [Fact]
    public async Task Equip_BlockedBySpirit_ReportsStatTooLowSpirit()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var charm = await GiveAsync(characterId, "test-charm");

        var response = await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = charm }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Contains("STAT_TOO_LOW:spirit", problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    // 穿上劍再脫下，回到背包；補給欄不存在（Supply 是不認得的欄位）；用掉一瓶力量藥水 → 裸點 str 15 + 1 = 16
    [Fact]
    public async Task Unequip_And_Use_RoundTrip()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");
        var potion = await GiveAsync(characterId, "test-str-potion");

        var equipped = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken));
        Assert.Equal("Weapon", Assert.Single(equipped.GetProperty("equipment").EnumerateArray()).GetProperty("slot").GetString());

        var unknown = await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Supply" }, CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, unknown.StatusCode);
        Assert.Equal("REQUEST_INVALID", (await unknown.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("reasons")[0].GetString());

        var unequipped = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Weapon" }, CancellationToken));
        Assert.Empty(unequipped.GetProperty("equipment").EnumerateArray());
        Assert.Equal("test-sword", Category(unequipped, "Weapon").GetProperty("items")[0].GetProperty("itemId").GetString());

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = potion }, CancellationToken));
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(16, me.GetProperty("baseStats").GetProperty("strength").GetInt32());
    }

    // 測試生命護符 HP 上限 +500 → hpMax 350 + 500 = 850；在身上時 hp 850，卸下後上限回到 350，hp 不能超過
    [Fact]
    public async Task Me_ClampsHpAfterUnequip()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var amulet = await GiveAsync(characterId, "test-life-amulet");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken));
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Hp, 850), CancellationToken);
        }

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Accessory" }, CancellationToken));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(350, me.GetProperty("stats").GetProperty("maxHealthPoints").GetInt32());
        Assert.Equal(350, me.GetProperty("healthPoints").GetInt32());
    }

    // 卸下護符後目前 HP 存成 350；再穿回去上限回到 850，目前 HP 不跟著補
    [Fact]
    public async Task Unequip_StoresTheLoweredHealthPoints()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var amulet = await GiveAsync(characterId, "test-life-amulet");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken));
        await SetHealthPointsAsync(characterId, 850);

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Accessory" }, CancellationToken));
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal((850, 350), (me.GetProperty("stats").GetProperty("maxHealthPoints").GetInt32(), me.GetProperty("healthPoints").GetInt32()));
    }

    // 換裝：力量戒指換掉護符後上限 350、目前 HP 存成 350；再換回護符，目前 HP 仍是 350
    [Fact]
    public async Task Equip_StoresTheLoweredHealthPointsOfASwap()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var amulet = await GiveAsync(characterId, "test-life-amulet");
        var ring = await GiveAsync(characterId, "test-power-ring");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken));
        await SetHealthPointsAsync(characterId, 850);

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = ring }, CancellationToken));
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal((850, 350), (me.GetProperty("stats").GetProperty("maxHealthPoints").GetInt32(), me.GetProperty("healthPoints").GetInt32()));
    }

    // 規格 Scenario「Swapping away the item that carried a requirement」：敏捷 48＋疾風戒指 5 讓疾行靴（敏捷 50、物理護甲 20）有效；
    // 換上沒有敏捷的生命護符成功，靴子變失效，物理護甲從 22（基本護甲 2＋靴子 20）變 2
    [Fact]
    public async Task Equip_SwapAwayTheRingThatCarriedTheBoots()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBaseStatsAsync(characterId, strength: 12, agility: 48);
        var ring = await GiveAsync(characterId, "test-agile-ring");
        var boots = await GiveAsync(characterId, "test-swift-boots");
        var amulet = await GiveAsync(characterId, "test-life-amulet");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = ring }, CancellationToken));
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = boots }, CancellationToken));
        var before = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        var response = await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = amulet }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var after = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal((22, 2), (before.GetProperty("stats").GetProperty("physicalArmor").GetInt32(), after.GetProperty("stats").GetProperty("physicalArmor").GetInt32()));
    }

    // 規格 Example「the check ignores the replaced item」：力量 46 穿著力量 +5 的劍，換需求力量 50 的巨劍被拒，因為舊劍會離開欄位
    [Fact]
    public async Task Equip_TheReplacedSwordDoesNotCountForTheNewOne()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBaseStatsAsync(characterId, strength: 46, agility: 12);
        var strong = await GiveAsync(characterId, "test-strong-sword");
        var great = await GiveAsync(characterId, "test-great-sword");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = strong }, CancellationToken));

        var response = await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = great }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["STAT_TOO_LOW:strength"], await response.ReadReasonsAsync());
    }

    // 規格 job-mastery-rewards「APIs report level bonuses and mastery skills」：能力需求看調整後的力量；自己 46＋戰士 Lv 1 的 10＝56，穿得上需要 50 的巨劍
    [Fact]
    public async Task Equip_LevelBonusLetsACharacterMeetARequirement()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBaseStatsAsync(characterId, strength: 46, agility: 12);
        var great = await GiveAsync(characterId, "test-great-sword");
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, "warrior", 4_000, CancellationToken);
        }

        var response = await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = great }, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    // 背包回應帶出所有職業已達到的熟練度獎勵，讓前端預覽與伺服器同值：巨劍只靠戰士 Lv 1 的力量 +10 才有效
    [Fact]
    public async Task Inventory_CarriesReachedLevelBonuses()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBaseStatsAsync(characterId, strength: 46, agility: 12);
        var great = await GiveAsync(characterId, "test-great-sword");
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, "warrior", 4_000, CancellationToken);
        }
        (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = great }, CancellationToken)).EnsureSuccessStatusCode();

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var sword = Assert.Single(inventory.GetProperty("equipment").EnumerateArray());
        Assert.True(sword.GetProperty("active").GetBoolean());
        Assert.Equal(20, inventory.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
        Assert.Equal(
            [("Strength", "Flat", 10)],
            inventory.GetProperty("proficiencyLevelBonuses").EnumerateArray()
                .Select(bonus => (bonus.GetProperty("target").GetString(), bonus.GetProperty("kind").GetString(), bonus.GetProperty("value").GetInt32())));
    }

    // 規格 Scenario「Inactive item in the inventory response」：卸下疾風戒指後疾行靴需求不足，仍在身上但 active 為 false，加成總和不含它
    [Fact]
    public async Task Inventory_ListsInactiveEquipment()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBaseStatsAsync(characterId, strength: 12, agility: 48);
        var ring = await GiveAsync(characterId, "test-agile-ring");
        var boots = await GiveAsync(characterId, "test-swift-boots");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = ring }, CancellationToken));
        var wearing = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = boots }, CancellationToken));

        var inventory = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Accessory" }, CancellationToken));

        var wornBoots = Assert.Single(wearing.GetProperty("equipment").EnumerateArray(), item => item.GetProperty("slot").GetString() == "Foot");
        Assert.True(wornBoots.GetProperty("active").GetBoolean());
        var inactiveBoots = Assert.Single(inventory.GetProperty("equipment").EnumerateArray());
        Assert.Equal(("Foot", false), (inactiveBoots.GetProperty("slot").GetString(), inactiveBoots.GetProperty("active").GetBoolean()));
        Assert.Equal(0, inventory.GetProperty("bonus").GetProperty("physicalArmor").GetInt32());
    }

    // 背包回應帶目前職業的補正：測試哨兵是力量 −10%、物理護甲 +20%、迴避 −3
    [Fact]
    public async Task Inventory_CarriesTheCurrentJobBonuses()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);
        (await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "sentinel" }, CancellationToken)).EnsureSuccessStatusCode();

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        Assert.Equal(
            [("Strength", "Percent", -10), ("PhysicalArmor", "Percent", 20), ("Evasion", "Flat", -3)],
            inventory.GetProperty("jobBonuses").EnumerateArray()
                .Select(bonus => (bonus.GetProperty("target").GetString(), bonus.GetProperty("kind").GetString(), bonus.GetProperty("value").GetInt32())));
    }

    private async Task SetBaseStatsAsync(long characterId, int strength, int agility)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, strength).SetProperty(character => character.BaseAgi, agility), CancellationToken);
    }

    private async Task SetHealthPointsAsync(long characterId, int healthPoints)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Hp, healthPoints), CancellationToken);
    }

    [Fact]
    public async Task Inventory_RequiresAuthentication()
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().GetAsync("/api/inventory", CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Inventory_Returns404_WithoutCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync("/api/inventory", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // 規格 bag-actions「Unequipping an item」：未知欄位；6 是拿掉藥水欄位前的 Supply
    [Theory]
    [InlineData(6)]
    [InlineData(99)]
    [InlineData("6")]
    public async Task Unequip_RejectsUndefinedNumericSlots(object slot)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var response = await client.PostAsJsonAsync("/api/inventory/unequip", new { slot }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["REQUEST_INVALID"], await response.ReadReasonsAsync());
    }

    [Fact]
    public async Task Unequip_Returns400_ForUnknownSlot()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var response = await client.PostAsJsonAsync("/api/inventory/unequip", new { slot = "Tail" }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    // 規格 item-use「A stone box grants one stone」：測試魔石寶箱的候選只有測試攻擊魔石；回傳抽到的道具與更新後的背包，其餘結果欄位為空值
    [Fact]
    public async Task Use_StoneBox_ReportsTheStoneItGranted()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var box = await GiveAsync(characterId, "test-stone-box");

        var result = await ReadAsync(await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = box }, CancellationToken));

        var obtained = Assert.Single(result.GetProperty("obtained").EnumerateArray());
        Assert.Equal(
            ("test-stone", "測試攻擊魔石", "Stone", 1),
            (obtained.GetProperty("itemId").GetString(), obtained.GetProperty("name").GetString(),
                obtained.GetProperty("category").GetString(), obtained.GetProperty("quantity").GetInt32()));
        Assert.Equal(JsonValueKind.Null, result.GetProperty("hatchedPet").ValueKind);
        Assert.Equal(JsonValueKind.Null, result.GetProperty("buff").ValueKind);
        Assert.Equal(0, result.GetProperty("levelsGained").GetInt32());
        var stone = Assert.Single(Category(result.GetProperty("inventory"), "Stone").GetProperty("items").EnumerateArray());
        Assert.Equal("test-stone", stone.GetProperty("itemId").GetString());
        Assert.Empty(Category(result.GetProperty("inventory"), "Consumable").GetProperty("items").EnumerateArray());
    }

    // 直接寫入資料庫，模擬內容檔移除了這個道具 id
    private async Task<long> InsertRawInventoryAsync(long characterId, string itemId, string? sockets = null)
    {
        await using var context = database.CreateDbContext();
        await context.Database.ExecuteSqlRawAsync(
            "INSERT INTO character_inventory (character_id, item_id, quantity, sockets, holes) VALUES ({0}, {1}, 1, IF({2} = '', NULL, CAST({2} AS JSON)), 1)",
            [characterId, itemId, sockets ?? ""], CancellationToken);
        return await context.CharacterInventories.Where(row => row.CharacterId == characterId).MaxAsync(row => row.Id, CancellationToken);
    }

    // 背包、裝備欄（武器）、倉庫都有已移除的道具，劍上鑲著已移除的魔石：各畫面照常 200，那些列不出現
    [Fact]
    public async Task RemovedItem_DoesNotBreakInventoryMeOrAdvance()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await InsertRawInventoryAsync(characterId, "removed-item");
        var weapon = await InsertRawInventoryAsync(characterId, "removed-item");
        await InsertRawInventoryAsync(characterId, "test-sword", """[{"hole": 1, "stoneId": "removed-stone", "rolled": {"at": 3}}]""");
        await using (var context = database.CreateDbContext())
        {
            await context.Database.ExecuteSqlRawAsync(
                "INSERT INTO character_equipment (character_id, slot, inventory_id) VALUES ({0}, 'Weapon', {1})",
                [characterId, weapon], CancellationToken);
        }

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));
        Assert.Empty(inventory.GetProperty("equipment").EnumerateArray());
        var sword = Assert.Single(inventory.GetProperty("bag").EnumerateArray().SelectMany(category => category.GetProperty("items").EnumerateArray()));
        Assert.Equal("test-sword", sword.GetProperty("itemId").GetString());
        Assert.Empty(sword.GetProperty("sockets").EnumerateArray());
        await ReadAsync(await client.GetAsync("/api/characters/me", CancellationToken));
        factory.Clock.Advance(TimeSpan.FromSeconds(60));
        await ReadAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));
    }

    // test-sword 原有 1 孔、test-axe 原有 0 孔：精鍊、鑲嵌、多打的孔都算強化過
    [Fact]
    public async Task Inventory_MarksEnhancedEquipment()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var fresh = await GiveAsync(characterId, "test-sword");
        var refined = await GiveAsync(characterId, "test-sword");
        var socketed = await GiveAsync(characterId, "test-sword");
        var drilled = await GiveAsync(characterId, "test-axe");
        await using (var context = database.CreateDbContext())
        {
            var repository = new InventoryRepository(context, TestGameContent.Instance);
            await repository.UpdateEnhancementAsync(characterId, fresh, 0, StatBonus.Zero, [], 1, CancellationToken);
            await repository.UpdateEnhancementAsync(characterId, refined, 1, StatBonus.Zero with { Attack = 2 }, [], 1, CancellationToken);
            await repository.UpdateEnhancementAsync(
                characterId, socketed, 0, StatBonus.Zero, [new SocketedStone(1, "test-stone", StatBonus.Zero with { Attack = 5 })], 1, CancellationToken);
            await repository.UpdateEnhancementAsync(characterId, drilled, 0, StatBonus.Zero, [], 1, CancellationToken);
        }

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));

        var enhanced = Category(inventory, "Weapon").GetProperty("items").EnumerateArray()
            .ToDictionary(item => item.GetProperty("inventoryId").GetInt64(), item => item.GetProperty("enhanced").GetBoolean());
        Assert.Equal(
            new Dictionary<long, bool> { [fresh] = false, [refined] = true, [socketed] = true, [drilled] = true },
            enhanced);
    }

    // spec game-api-contract：Unreadable body
    [Fact]
    public async Task Equip_UnreadableBody_RequestInvalid()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        using var body = new StringContent("not json", System.Text.Encoding.UTF8, "application/json");

        var response = await client.PostAsync("/api/inventory/equip", body, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["REQUEST_INVALID"], await response.ReadReasonsAsync());
    }

    // 預設只有 Development 會把讀不懂的內容丟成例外；正式環境也要經過 ApplicationExceptionHandler 才有代碼
    [Fact]
    public async Task Production_ThrowsOnBadRequest()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        await using var production = factory.WithWebHostBuilder(builder => builder.UseEnvironment("Production"));

        Assert.True(production.Services.GetRequiredService<IOptions<RouteHandlerOptions>>().Value.ThrowOnBadRequest);
    }

    // spec game-api-contract：No character yet
    [Fact]
    public async Task Inventory_WithoutCharacter_CharacterNotFound()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync("/api/inventory", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(["CHARACTER_NOT_FOUND"], await response.ReadReasonsAsync());
    }
}
