using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 rebirth 的兩支端點；角色照「level 180 warrior at 5 percent」表直接寫進資料庫
public class RebirthEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // entered：送過第一次冒險請求，之後的時間才會被結算
    private async Task<(HttpClient Client, long CharacterId)> CreateClientWithCharacterIdAsync(EndlessBattleApiFactory factory, bool entered = false)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("轉生");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        if (entered)
        {
            await client.EnterAdventureAsync();
        }

        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    // HP、SP 補滿（不然結算時先去住宿）；Lv 180：力量 498／448、智力 112／90、敏捷 205／179、精神 214／179、HP 上限 9640／8950、SP 上限 1205／537（現在／本輪成長）
    private async Task SetLevel180WarriorAsync(long characterId, int level = 180)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(character => character.Level, level)
                .SetProperty(character => character.BaseStr, 498).SetProperty(character => character.GrowthStrength, 448)
                .SetProperty(character => character.BaseSmart, 112).SetProperty(character => character.GrowthIntelligence, 90)
                .SetProperty(character => character.BaseAgi, 205).SetProperty(character => character.GrowthAgility, 179)
                .SetProperty(character => character.BaseSpirit, 214).SetProperty(character => character.GrowthSpirit, 179)
                .SetProperty(character => character.MaxHp, 9640).SetProperty(character => character.GrowthMaxHp, 8950)
                .SetProperty(character => character.MaxSp, 1205).SetProperty(character => character.GrowthMaxSp, 537)
                .SetProperty(character => character.Hp, 9640).SetProperty(character => character.Sp, 1205),
                CancellationToken);
    }

    private static (string, int, int, int, int) Ability(JsonElement entry) => (
        entry.GetProperty("ability").GetString()!,
        entry.GetProperty("current").GetInt32(),
        entry.GetProperty("growth").GetInt32(),
        entry.GetProperty("retained").GetInt32(),
        entry.GetProperty("after").GetInt32());

    // 規格「Preview for an eligible character」
    [Fact]
    public async Task Preview_EligibleCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);

        var preview = await client.GetFromJsonAsync<JsonElement>("/api/rebirth", CancellationToken);

        Assert.Equal((180, 100, true, 5), (
            preview.GetProperty("level").GetInt32(),
            preview.GetProperty("requiredLevel").GetInt32(),
            preview.GetProperty("available").GetBoolean(),
            preview.GetProperty("retainPercent").GetInt32()));
        Assert.Equal(
            [(100, 5), (300, 10), (500, 20)],
            preview.GetProperty("tiers").EnumerateArray().Select(tier => (tier.GetProperty("level").GetInt32(), tier.GetProperty("percent").GetInt32())));
        Assert.Equal(
            [
                ("strength", 498, 448, 23, 73),
                ("intelligence", 112, 90, 5, 27),
                ("agility", 205, 179, 9, 35),
                ("spirit", 214, 179, 9, 44),
                ("maxHealthPoints", 9640, 8950, 448, 1138),
                ("maxManaPoints", 1205, 537, 27, 695),
            ],
            preview.GetProperty("abilities").EnumerateArray().Select(Ability));
    }

    // 規格「Preview below level 100」：Lv 62、力量 150 其中 130 是本輪成長
    [Fact]
    public async Task Preview_BelowLevel100()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId, level: 62);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 150).SetProperty(character => character.GrowthStrength, 130), CancellationToken);
        }

        var preview = await client.GetFromJsonAsync<JsonElement>("/api/rebirth", CancellationToken);

        Assert.Equal((62, false, 0), (preview.GetProperty("level").GetInt32(), preview.GetProperty("available").GetBoolean(), preview.GetProperty("retainPercent").GetInt32()));
        var abilities = preview.GetProperty("abilities").EnumerateArray().Select(Ability).ToList();
        Assert.Equal(("strength", 150, 130, 0, 20), abilities[0]);
        Assert.All(abilities, ability => Assert.Equal(0, ability.Item4));
    }

    // 規格「Unauthenticated requests are refused」
    [Fact]
    public async Task Preview_RequiresAuthorization()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/rebirth", CancellationToken)).StatusCode);
    }

    // 規格「Unauthenticated requests are refused」：轉生本身也要登入
    [Fact]
    public async Task Rebirth_RequiresAuthorization()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await RebirthAsync(client)).StatusCode);
    }

    private static Task<HttpResponseMessage> RebirthAsync(HttpClient client) => client.PostAsync("/api/rebirth", null, CancellationToken);

    // 規格「The rebirth is stored」：重新讀存檔是 Lv 1、新的能力、本輪成長歸零、次數 +1
    [Fact]
    public async Task Rebirth_StoresLevelOneCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);

        (await RebirthAsync(client)).EnsureSuccessStatusCode();

        await using var context = database.CreateDbContext();
        var stored = await context.Characters.SingleAsync(character => character.Id == characterId, CancellationToken);
        Assert.Equal((1, 0L), (stored.Level, stored.Exp));
        Assert.Equal((73, 27, 35, 44, 1138, 695), (stored.BaseStr, stored.BaseSmart, stored.BaseAgi, stored.BaseSpirit, stored.MaxHp, stored.MaxSp));
        Assert.Equal(
            (0, 0, 0, 0, 0, 0, 1),
            (stored.GrowthStrength, stored.GrowthIntelligence, stored.GrowthAgility, stored.GrowthSpirit, stored.GrowthMaxHp, stored.GrowthMaxSp, stored.RebirthCount));
    }

    // 規格「Successful rebirth response」
    [Fact]
    public async Task Rebirth_ResponseListsRetainedAmounts()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);

        var response = await (await RebirthAsync(client)).Content.ReadFromJsonAsync<JsonElement>(CancellationToken);

        Assert.Equal((1, 5), (response.GetProperty("character").GetProperty("level").GetInt32(), response.GetProperty("retainPercent").GetInt32()));
        Assert.Equal(
            [("strength", 23), ("intelligence", 5), ("agility", 9), ("spirit", 9), ("maxHealthPoints", 448), ("maxManaPoints", 27)],
            response.GetProperty("retained").EnumerateArray().Select(entry => (entry.GetProperty("ability").GetString(), entry.GetProperty("amount").GetInt32())));
    }

    // 規格「Rejected below level 100」：409 LEVEL_TOO_LOW，等級、能力與次數都沒變
    [Fact]
    public async Task Rebirth_BelowLevel100_Conflict()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId, level: 99);
        await using (var setup = database.CreateDbContext())
        {
            await setup.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, 12345), CancellationToken);
        }

        var response = await RebirthAsync(client);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(["LEVEL_TOO_LOW"], await response.ReadReasonsAsync());
        await using var context = database.CreateDbContext();
        var stored = await context.Characters.SingleAsync(character => character.Id == characterId, CancellationToken);
        // 等級、經驗、四項能力、HP／SP 上限、本輪成長與次數都沒動
        Assert.Equal((99, 12345L, 0), (stored.Level, stored.Exp, stored.RebirthCount));
        Assert.Equal((498, 112, 205, 214, 9640, 1205), (stored.BaseStr, stored.BaseSmart, stored.BaseAgi, stored.BaseSpirit, stored.MaxHp, stored.MaxSp));
        Assert.Equal((448, 90, 179, 179, 8950, 537), (stored.GrowthStrength, stored.GrowthIntelligence, stored.GrowthAgility, stored.GrowthSpirit, stored.GrowthMaxHp, stored.GrowthMaxSp));
    }

    // 規格「Preview matches the result」：預覽的每個 after 等於轉生後角色的對應值
    [Fact]
    public async Task Rebirth_PreviewMatchesResult()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);
        var preview = await client.GetFromJsonAsync<JsonElement>("/api/rebirth", CancellationToken);

        var character = (await (await RebirthAsync(client)).Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");

        var bare = character.GetProperty("baseStats");
        Assert.Equal(
            preview.GetProperty("abilities").EnumerateArray().Select(ability => ability.GetProperty("after").GetInt32()),
            [
                bare.GetProperty("strength").GetInt32(),
                bare.GetProperty("intelligence").GetInt32(),
                bare.GetProperty("agility").GetInt32(),
                bare.GetProperty("spirit").GetInt32(),
                character.GetProperty("baseMaxHealthPoints").GetInt32(),
                character.GetProperty("baseMaxManaPoints").GetInt32(),
            ]);
    }

    private async Task<long> GiveAsync(long characterId, string itemId, int quantity = 1)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, itemId, quantity), CancellationToken);
    }

    // 規格「Job, proficiency and skills stay」「Money, items and place stay」：熟練度、技能與欄位、背包、金錢、地點都不變
    [Fact]
    public async Task Rebirth_KeepsProficiencySkillsAndBag()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);
        await GiveAsync(characterId, "test-str-potion", 7);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().AddAsync(characterId, "warrior", 5_000, CancellationToken);
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().UpsertAsync(characterId, new LearnedSkill("burst", 5), CancellationToken);
            await scope.ServiceProvider.GetRequiredService<ISkillLoadoutRepository>().ReplaceAsync(characterId, [new SkillSlot(1, "burst")], CancellationToken);
        }
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Money, 50_000).SetProperty(character => character.CurrentPlaceId, 2), CancellationToken);
        }
        var before = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);

        var character = (await (await RebirthAsync(client)).Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("character");

        Assert.Equal(("warrior", 50_000L, 2), (character.GetProperty("jobId").GetString(), character.GetProperty("money").GetInt64(), character.GetProperty("placeId").GetInt32()));
        var after = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        Assert.Equal(before.GetProperty("bag").GetRawText(), after.GetProperty("bag").GetRawText());
        using var checkScope = factory.Services.CreateScope();
        var proficiency = await checkScope.ServiceProvider.GetRequiredService<IJobProficiencyRepository>().ListAsync(characterId, CancellationToken);
        Assert.Equal(5_000, Assert.Single(proficiency).Proficiency);
        Assert.Equal([new LearnedSkill("burst", 5)], await checkScope.ServiceProvider.GetRequiredService<ISkillBookRepository>().ListAsync(characterId, CancellationToken));
        Assert.Equal([new SkillSlot(1, "burst")], await checkScope.ServiceProvider.GetRequiredService<ISkillLoadoutRepository>().ListAsync(characterId, CancellationToken));
    }

    // 規格「Equipment stays on but turns inactive」：重劍要力量 60，轉生後力量 100 − 60 ＋ 3 ＝ 43，仍在身上但失效
    [Fact]
    public async Task Rebirth_EquipmentStaysOnButInactive()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 100).SetProperty(character => character.GrowthStrength, 60), CancellationToken);
        }
        var sword = await GiveAsync(characterId, "test-heavy-sword");
        (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken)).EnsureSuccessStatusCode();

        (await RebirthAsync(client)).EnsureSuccessStatusCode();

        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        var worn = Assert.Single(inventory.GetProperty("equipment").EnumerateArray());
        Assert.Equal(("Weapon", false), (worn.GetProperty("slot").GetString(), worn.GetProperty("active").GetBoolean()));
    }

    // 設計的測試策略「轉生後升一級，本輪成長只有那一級」：經驗差 1 就升級，推進 5 秒 → Lv 2，本輪成長＝現在的值 − 轉生後的值
    [Fact]
    public async Task Rebirth_ThenLevelUp_GrowthIsThatLevelOnly()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);
        (await RebirthAsync(client)).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, character => character.NextExp), CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(5));
        (await client.PostAsync("/api/adventure/advance", null, CancellationToken)).EnsureSuccessStatusCode();

        await using var check = database.CreateDbContext();
        var stored = await check.Characters.SingleAsync(character => character.Id == characterId, CancellationToken);
        Assert.Equal(2, stored.Level);
        Assert.Equal(
            (stored.BaseStr - 73, stored.BaseSmart - 27, stored.BaseAgi - 35, stored.BaseSpirit - 44, stored.MaxHp - 1138, stored.MaxSp - 695),
            (stored.GrowthStrength, stored.GrowthIntelligence, stored.GrowthAgility, stored.GrowthSpirit, stored.GrowthMaxHp, stored.GrowthMaxSp));
        Assert.True(stored.GrowthMaxHp > 0);
    }

    private static async Task<JsonElement> ReadAsync(HttpResponseMessage response)
    {
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 規格「Unsettled time is settled as the old character」：離開 2 小時的 Lv 180 → 那 2 小時用 Lv 180 結算，之後才轉生
    [Fact]
    public async Task Rebirth_SettlesElapsedTimeAsOldCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId);
        factory.Clock.Advance(TimeSpan.FromHours(2));

        var body = await ReadAsync(await RebirthAsync(client));

        var settled = body.GetProperty("offline");
        Assert.True(settled.GetProperty("summary").GetProperty("fights").GetInt32() > 0);
        Assert.True(settled.GetProperty("character").GetProperty("level").GetInt32() >= 180);
        Assert.Equal(1, body.GetProperty("character").GetProperty("level").GetInt32());
    }

    // 規格「Levels gained by the settlement count for the rebirth」：Lv 299、經驗差 1，未結算的第一場勝場升到 300 →
    // 比例 10%，那一級的成長也算進本輪成長：保留＝(原本的成長＋那一級) × 10% 無條件進位
    [Fact]
    public async Task Rebirth_SettlementLevelsCountForRetainPercent()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId, level: 299);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.Exp, 0).SetProperty(character => character.NextExp, 1), CancellationToken);
        }
        factory.Clock.Advance(TimeSpan.FromSeconds(10));

        var body = await ReadAsync(await RebirthAsync(client));

        var levelUp = body.GetProperty("offline").GetProperty("levelUp");
        Assert.Equal((299, 300), (levelUp.GetProperty("levelBefore").GetInt32(), levelUp.GetProperty("levelAfter").GetInt32()));
        Assert.Equal(10, body.GetProperty("retainPercent").GetInt32());
        var strengthGrowth = 448 + levelUp.GetProperty("growth").GetProperty("strength").GetInt32();
        var healthGrowth = 8950 + levelUp.GetProperty("maxHealthPointsGrowth").GetInt32();
        var retained = body.GetProperty("retained").EnumerateArray().ToDictionary(entry => entry.GetProperty("ability").GetString()!, entry => entry.GetProperty("amount").GetInt32());
        Assert.Equal(((strengthGrowth + 9) / 10, (healthGrowth + 9) / 10), (retained["strength"], retained["maxHealthPoints"]));
    }

    // 規格「Rewards of the settlement are kept」：結算得到的金錢留在轉生後的角色上
    [Fact]
    public async Task Rebirth_KeepsSettlementRewards()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId);
        long moneyBefore;
        await using (var context = database.CreateDbContext())
        {
            moneyBefore = await context.Characters.Where(character => character.Id == characterId).Select(character => character.Money).SingleAsync(CancellationToken);
        }
        factory.Clock.Advance(TimeSpan.FromHours(2));

        var body = await ReadAsync(await RebirthAsync(client));

        var settledMoney = body.GetProperty("offline").GetProperty("character").GetProperty("money").GetInt64();
        Assert.True(settledMoney > moneyBefore);
        Assert.Equal(settledMoney, body.GetProperty("character").GetProperty("money").GetInt64());
        // 固定亂數種子下這 2 小時一定有掉落；報告列的每樣道具都照數量進了背包
        var obtained = body.GetProperty("offline").GetProperty("offline").GetProperty("items").EnumerateArray()
            .Select(item => (item.GetProperty("itemId").GetString()!, item.GetProperty("quantity").GetInt32()))
            .ToList();
        Assert.NotEmpty(obtained);
        var inventory = await client.GetFromJsonAsync<JsonElement>("/api/inventory", CancellationToken);
        var bag = inventory.GetProperty("bag").EnumerateArray()
            .SelectMany(category => category.GetProperty("items").EnumerateArray())
            .GroupBy(item => item.GetProperty("itemId").GetString()!)
            .ToDictionary(group => group.Key, group => group.Sum(item => item.GetProperty("quantity").GetInt32()));
        Assert.All(obtained, item => Assert.Equal(item.Item2, bag.GetValueOrDefault(item.Item1)));
    }

    // 規格「Response carries the settled time」：離開 2 小時 → offline 報告 7200 秒與那段的戰鬥
    [Fact]
    public async Task Rebirth_ResponseCarriesOfflineReport()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId);
        factory.Clock.Advance(TimeSpan.FromHours(2));

        var settled = (await ReadAsync(await RebirthAsync(client))).GetProperty("offline");

        Assert.Equal(7200, settled.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        Assert.True(settled.GetProperty("summary").GetProperty("fights").GetInt32() > 0);
        // 已經結算過：接著進冒險頁不會再有那 2 小時
        var entered = await ReadAsync(await client.PostAsync("/api/adventure/offline", null, CancellationToken));
        Assert.Equal(0, entered.GetProperty("summary").GetProperty("fights").GetInt32());
    }

    // 規格「Nothing to settle」：剛結算過的角色沒有戰鬥、照存檔轉生；還沒送過冒險請求的角色什麼都不結算、仍在等第一次進場
    [Fact]
    public async Task Rebirth_NothingToSettle()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId);
        var (newcomer, newcomerId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(newcomerId);

        var body = await ReadAsync(await RebirthAsync(client));
        var newcomerBody = await ReadAsync(await RebirthAsync(newcomer));

        foreach (var response in new[] { body, newcomerBody })
        {
            var settled = response.GetProperty("offline");
            Assert.Equal((0, 0L), (settled.GetProperty("summary").GetProperty("fights").GetInt32(), settled.GetProperty("offline").GetProperty("awaySeconds").GetInt64()));
            Assert.Equal(73, response.GetProperty("character").GetProperty("baseStats").GetProperty("strength").GetInt32());
        }

        await using var context = database.CreateDbContext();
        Assert.True(await context.Characters.Where(character => character.Id == newcomerId).Select(character => character.AwaitingFirstEntry).SingleAsync(CancellationToken));
    }

    // 規格 rebirth「When the request is rejected because the settled level is below 100, the settlement SHALL still be stored」：
    // Lv 99 離開 2 小時 → 409，但那 2 小時已結算（結算點移到現在）；被拒的回應沒有回報，留到接著進冒險頁時回報一次
    [Fact]
    public async Task Rebirth_Rejected_StillStoresSettlement()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId, level: 99);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.NextExp, long.MaxValue / 2), CancellationToken);
        }
        factory.Clock.Advance(TimeSpan.FromHours(2));

        var response = await RebirthAsync(client);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        Assert.Equal(["LEVEL_TOO_LOW"], await response.ReadReasonsAsync());
        await using (var context = database.CreateDbContext())
        {
            var settledAt = await context.Characters.Where(character => character.Id == characterId).Select(character => character.LastSettledAt).SingleAsync(CancellationToken);
            Assert.InRange(settledAt, factory.Clock.UtcNow.UtcDateTime.AddSeconds(-30), factory.Clock.UtcNow.UtcDateTime.AddSeconds(30));
        }

        var entered = await ReadAsync(await client.PostAsync("/api/adventure/offline", null, CancellationToken));
        Assert.Equal(7200, entered.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        Assert.True(entered.GetProperty("summary").GetProperty("fights").GetInt32() > 0);
        var again = await ReadAsync(await client.PostAsync("/api/adventure/offline", null, CancellationToken));
        Assert.Equal(0, again.GetProperty("summary").GetProperty("fights").GetInt32());
    }

    // 戰敗住宿還剩 12 秒：下一場的時刻在 12 秒後、存的等待是付了 3,780 的戰敗住宿
    private async Task SetDefeatedRestAsync(EndlessBattleApiFactory factory, long characterId)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(character => character.LastSettledAt, factory.Clock.UtcNow.UtcDateTime.AddSeconds(12))
                .SetProperty(character => character.AdventureWaitKind, "rest")
                .SetProperty(character => character.AdventureWaitSeconds, 30)
                .SetProperty(character => character.AdventureWaitRestCost, 3780)
                .SetProperty(character => character.AdventureWaitExperiencePenalty, true)
                .SetProperty(character => character.AdventureWaitDefeated, true),
                CancellationToken);
    }

    private static string? Type(JsonElement battleEvent) =>
        battleEvent.ValueKind == JsonValueKind.Object ? battleEvent.GetProperty("type").GetString() : null;

    // 規格「Response reports no wait after ending a rest」「A defeated character stops waiting」：
    // 回應 offline 沒有剩餘等待；存檔沒有存的等待；接著推進直接開下一場、不再回報那段住宿
    [Fact]
    public async Task Rebirth_DuringDefeatedRest_ReportsNoWait()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId);
        await SetDefeatedRestAsync(factory, characterId);

        var settled = (await ReadAsync(await RebirthAsync(client))).GetProperty("offline");

        Assert.Equal(0, settled.GetProperty("waitSecondsLeft").GetDouble());
        Assert.True(settled.GetProperty("waitEvent").ValueKind == JsonValueKind.Null);
        await using (var context = database.CreateDbContext())
        {
            var stored = await context.Characters.SingleAsync(character => character.Id == characterId, CancellationToken);
            Assert.Equal((null, factory.Clock.UtcNow.UtcDateTime), (stored.AdventureWaitKind, stored.LastSettledAt));
        }
        var advanced = await ReadAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));
        var first = advanced.GetProperty("events")[0];
        Assert.Equal(("encounter", 0.0), (first.GetProperty("type").GetString(), first.GetProperty("atSeconds").GetDouble()));
        Assert.DoesNotContain(
            "rest",
            advanced.GetProperty("events").EnumerateArray().Append(advanced.GetProperty("waitEvent")).Select(Type));
    }

    // 規格「A rejected rebirth keeps the rest」：Lv 99 住宿還剩 12 秒 → 409，存的住宿與下一場的時刻都沒變
    [Fact]
    public async Task Rebirth_Rejected_KeepsRest()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId, level: 99);
        await SetDefeatedRestAsync(factory, characterId);

        var response = await RebirthAsync(client);

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        await using var context = database.CreateDbContext();
        var stored = await context.Characters.SingleAsync(character => character.Id == characterId, CancellationToken);
        Assert.Equal(("rest", factory.Clock.UtcNow.UtcDateTime.AddSeconds(12)), (stored.AdventureWaitKind, stored.LastSettledAt));
    }

    // 規格「Rebirth preview endpoint」：預覽不結算——離開 2 小時後看預覽，接著進冒險頁仍有那 2 小時
    [Fact]
    public async Task Preview_DoesNotSettle()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory, entered: true);
        await SetLevel180WarriorAsync(characterId);
        factory.Clock.Advance(TimeSpan.FromHours(2));

        (await client.GetAsync("/api/rebirth", CancellationToken)).EnsureSuccessStatusCode();

        var entered = await ReadAsync(await client.PostAsync("/api/adventure/offline", null, CancellationToken));
        Assert.Equal(7200, entered.GetProperty("offline").GetProperty("awaySeconds").GetInt64());
        Assert.True(entered.GetProperty("summary").GetProperty("fights").GetInt32() > 0);
    }
}
