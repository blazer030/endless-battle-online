using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Api;

// 新戰士：Lv 1、金錢 2000（以 /me 為準）。test-sword 價 200、商店賣；test-axe 不賣
public class EconomyEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<(HttpClient Client, long CharacterId)> CreateCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("商店");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    private async Task<long> GiveAsync(long characterId, string itemId, int quantity = 1, bool locked = false)
    {
        await using var context = database.CreateDbContext();
        var entry = TestItems.Entry(0, itemId, quantity) with { Locked = locked };
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, entry, CancellationToken);
    }

    private async Task SetLevelAsync(long characterId, int level)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(update => update.SetProperty(character => character.Level, level), CancellationToken);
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

    private static async Task<long> MoneyAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("money").GetInt64();

    private async Task<(long Money, int Version)> MoneyAndVersionAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        var character = await context.Characters.Where(row => row.Id == characterId)
            .Select(row => new { row.Money, row.Version }).SingleAsync(CancellationToken);
        return (character.Money, character.Version);
    }

    private static async Task<IReadOnlyList<string>> ReasonsOf400Async(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        return problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()!).ToList();
    }

    private static JsonElement Category(JsonElement inventory, string category) =>
        inventory.GetProperty("bag").EnumerateArray().Single(bag => bag.GetProperty("category").GetString() == category);

    [Fact]
    public async Task Buy_OnlyShopSellableByLevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var level1 = await client.GetFromJsonAsync<JsonElement>("/api/shop/1", CancellationToken);
        var sword = Assert.Single(level1.EnumerateArray(), item => item.GetProperty("category").GetString() == "Weapon");
        Assert.Equal("test-sword", sword.GetProperty("itemId").GetString());
        Assert.Equal(200, sword.GetProperty("price").GetInt64());
        Assert.Equal(8, sword.GetProperty("bonus").GetProperty("physicalAttack").GetInt32());
        var level2 = await client.GetFromJsonAsync<JsonElement>("/api/shop/2", CancellationToken);
        Assert.DoesNotContain(level2.EnumerateArray(), item => item.GetProperty("category").GetString() == "Weapon");

        var notForSale = await client.PostAsJsonAsync("/api/shop/buy", new { itemId = "test-axe", quantity = 1 }, CancellationToken);
        Assert.Equal(["NOT_FOR_SALE"], await ReasonsOf400Async(notForSale));
    }

    // 規格 shop「Shop goods」Old route is gone：分類＋等級的舊清單不再回商品
    [Fact]
    public async Task ShopGoods_OldRouteIsGone()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var response = await client.GetAsync("/api/shop?category=Weapon&level=1", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // Lv1 可買：test-sword（0）、test-helm（1）、test-supply（2）；test-axe 不賣、test-large-supply 是 Lv2
    [Fact]
    public async Task ShopGoods_ListsEveryCategoryInContentOrder()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var goods = await ReadAsync(await client.GetAsync("/api/shop/1", CancellationToken));

        Assert.Equal(
            [("test-sword", "Weapon", 0), ("test-helm", "Head", 1), ("test-supply", "Consumable", 2)],
            goods.EnumerateArray().Select(item => (
                item.GetProperty("itemId").GetString(), item.GetProperty("category").GetString(), item.GetProperty("contentOrder").GetInt32())));
    }

    // 編號是在整份內容裡的位置，不是篩選後的序號：Lv2 只有 test-large-supply，排在第 24 項
    [Fact]
    public async Task ShopGoods_ContentOrderCountsItemsOfOtherShops()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var supply = Assert.Single((await ReadAsync(await client.GetAsync("/api/shop/2", CancellationToken))).EnumerateArray());

        Assert.Equal(("test-large-supply", 24), (supply.GetProperty("itemId").GetString(), supply.GetProperty("contentOrder").GetInt32()));
    }

    // spec shop：Buying an item——缺品項或數量回 400 REQUEST_INVALID
    [Theory]
    [InlineData("{\"quantity\":1}")]
    [InlineData("{\"itemId\":\"test-sword\"}")]
    public async Task Buy_MissingField_RequestInvalid(string body)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var response = await client.PostAsync(
            "/api/shop/buy", new StringContent(body, System.Text.Encoding.UTF8, "application/json"), CancellationToken);

        Assert.Equal(["REQUEST_INVALID"], await ReasonsOf400Async(response));
    }

    [Fact]
    public async Task ShopGoods_CarriesItemFields()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var level1 = (await ReadAsync(await client.GetAsync("/api/shop/1", CancellationToken))).EnumerateArray().ToList();
        var sword = level1.Single(item => item.GetProperty("itemId").GetString() == "test-sword");
        var supply = level1.Single(item => item.GetProperty("itemId").GetString() == "test-supply");
        Assert.Equal(
            ("測試鐵劍", 200L, 8, 10, 1, 4),
            (sword.GetProperty("name").GetString(), sword.GetProperty("price").GetInt64(), sword.GetProperty("bonus").GetProperty("physicalAttack").GetInt32(),
                sword.GetProperty("requires").GetProperty("strength").GetInt32(), sword.GetProperty("holes").GetInt32(), sword.GetProperty("refineMax").GetInt32()));
        Assert.Equal(
            ("Supply", 50, 25),
            (supply.GetProperty("consumable").GetString(), supply.GetProperty("supplyHealthPoints").GetInt32(), supply.GetProperty("supplyManaPoints").GetInt32()));
    }

    // 規格 shop「Entry fields for the shop screen」：測試內容沒有在賣的經驗膠囊，複製一份、讓測試經驗膠囊（amount 改 9000）在 Lv2 賣
    [Fact]
    public async Task ShopGoods_CarriesTheAmount()
    {
        var directory = Directory.CreateTempSubdirectory("ebo-content-");
        try
        {
            foreach (var file in Directory.GetFiles(Path.Combine(AppContext.BaseDirectory, "TestContent")))
            {
                File.Copy(file, Path.Combine(directory.FullName, Path.GetFileName(file)));
            }

            var items = Path.Combine(directory.FullName, "items.json");
            const string Capsule = "\"consumable\": \"ExperienceCapsule\", \"amount\": 500, \"price\": 20000, \"shopLevel\": 6, \"shopSellable\": false";
            var text = File.ReadAllText(items);
            Assert.Contains(Capsule, text);
            File.WriteAllText(items, text.Replace(Capsule, "\"consumable\": \"ExperienceCapsule\", \"amount\": 9000, \"price\": 20000, \"shopLevel\": 2, \"shopSellable\": true"));
            await using var testContent = new EndlessBattleApiFactory(database);
            await using var factory = testContent.WithWebHostBuilder(builder => builder.UseSetting("Content:Directory", directory.FullName));
            var client = await factory.CreateAuthenticatedClientAsync();

            var capsule = (await ReadAsync(await client.GetAsync("/api/shop/2", CancellationToken))).EnumerateArray()
                .Single(item => item.GetProperty("itemId").GetString() == "test-exp-capsule");

            Assert.Equal(("ExperienceCapsule", 9000), (capsule.GetProperty("consumable").GetString(), capsule.GetProperty("amount").GetInt32()));
        }
        finally
        {
            directory.Delete(recursive: true);
        }
    }

    [Theory]
    [InlineData(0)]
    [InlineData(8)]
    public async Task ShopGoods_RejectsLevelOutOfRange(int level)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        Assert.Equal(["INVALID_LEVEL"], await ReasonsOf400Async(await client.GetAsync($"/api/shop/{level}", CancellationToken)));
    }

    [Fact]
    public async Task Buy_DeductsMoneyAndAddsToBag()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var inventory = await ReadAsync(await client.PostAsJsonAsync("/api/shop/buy", new { itemId = "test-sword", quantity = 1 }, CancellationToken));

        Assert.Equal("test-sword", Category(inventory, "Weapon").GetProperty("items")[0].GetProperty("itemId").GetString());
        Assert.Equal(1800, await MoneyAsync(client));
    }

    // Lv1 角色買 Lv7 店的道具：不看商店等級
    [Fact]
    public async Task Buy_AnyShopLevel()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var inventory = await ReadAsync(await client.PostAsJsonAsync("/api/shop/buy", new { itemId = "test-dragon-tonic", quantity = 1 }, CancellationToken));

        Assert.Equal("test-dragon-tonic", Category(inventory, "Consumable").GetProperty("items")[0].GetProperty("itemId").GetString());
        Assert.Equal(1000, await MoneyAsync(client));
    }

    // 武器擴 5 格共 20 格：第 20 把買得到，第 21 把 BAG_FULL
    [Fact]
    public async Task Buy_RefusesWhenWeaponCategoryFull()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        await SetBagExpansionsAsync(characterId, """{"Weapon": 5}""");
        for (var index = 0; index < 19; index++) await GiveAsync(characterId, "test-sword");

        await ReadAsync(await client.PostAsJsonAsync("/api/shop/buy", new { itemId = "test-sword", quantity = 1 }, CancellationToken));
        var full = await client.PostAsJsonAsync("/api/shop/buy", new { itemId = "test-sword", quantity = 1 }, CancellationToken);

        Assert.Equal(["BAG_FULL"], await ReasonsOf400Async(full));
    }

    [Fact]
    public async Task Sell_AddsMoneyAndRemovesRow()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-sword");

        var inventory = await ReadAsync(await client.PostAsJsonAsync("/api/shop/sell", new { inventoryId = sword, quantity = 1 }, CancellationToken));

        Assert.Empty(Category(inventory, "Weapon").GetProperty("items").EnumerateArray());
        Assert.Equal(2100, await MoneyAsync(client));
    }

    // 勳章不能賣：400 NOT_FOR_SALE，勳章還在、金錢不變
    [Fact]
    public async Task Sell_RefusesMedal()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var medal = await GiveAsync(characterId, "test-medal-a");
        var moneyBefore = await MoneyAsync(client);

        var response = await client.PostAsJsonAsync("/api/shop/sell", new { inventoryId = medal, quantity = 1 }, CancellationToken);

        Assert.Equal(["NOT_FOR_SALE"], await ReasonsOf400Async(response));
        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));
        Assert.Single(Category(inventory, "Medal").GetProperty("items").EnumerateArray());
        Assert.Equal(moneyBefore, await MoneyAsync(client));
    }

    // 規格 bag-actions「Selling three kinds in one request」
    [Fact]
    public async Task SellBatch_三種道具一次賣出()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var supply = await GiveAsync(characterId, "test-supply", 30);
        var sword = await GiveAsync(characterId, "test-wooden-sword");
        var ore = await GiveAsync(characterId, "test-cheap-ore", 7);

        var inventory = await ReadAsync(await SellBatchAsync(client, (supply, 10), (sword, 1), (ore, 7)));

        Assert.Equal([("test-supply", 20)], BagItems(inventory));
        Assert.Equal(2124, await MoneyAsync(client));
    }

    // 規格 bag-actions「One refused entry refuses the whole request」
    [Fact]
    public async Task SellBatch_一筆不合整批不賣()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var supply = await GiveAsync(characterId, "test-supply", 30);
        var medal = await GiveAsync(characterId, "test-medal-a");

        Assert.Equal(["NOT_FOR_SALE"], await ReasonsOf400Async(await SellBatchAsync(client, (supply, 10), (medal, 1))));

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));
        Assert.Equal([("test-supply", 30), ("test-medal-a", 1)], BagItems(inventory));
        Assert.Equal(2000, await MoneyAsync(client));
    }

    [Fact]
    public async Task SellBatch_OneLockedItemKeepsMoneyAndRows()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var supply = await GiveAsync(characterId, "test-supply", 30);
        var helmet = await GiveAsync(characterId, "test-helm", locked: true);
        var before = await MoneyAndVersionAsync(characterId);

        Assert.Equal(["EQUIPMENT_LOCKED"], await ReasonsOf400Async(await SellBatchAsync(client, (supply, 3), (helmet, 1))));
        Assert.Equal(["INVALID_QUANTITY"], await ReasonsOf400Async(await SellBatchAsync(client, (supply, 31), (helmet, 1))));
        Assert.Equal(["EQUIPMENT_LOCKED"], await ReasonsOf400Async(await SellBatchAsync(client, (helmet, 1), (supply, 31))));
        Assert.Equal(["REQUEST_INVALID"], await ReasonsOf400Async(await SellBatchAsync(client, (helmet, 1), (helmet, 1))));

        Assert.Equal(before, await MoneyAndVersionAsync(characterId));
        await using var context = database.CreateDbContext();
        var rows = await context.CharacterInventories.Where(row => row.CharacterId == characterId)
            .OrderBy(row => row.Id).ToListAsync(CancellationToken);
        Assert.Equal([(supply, 30, false), (helmet, 1, true)], rows.Select(row => (row.Id, row.Quantity, row.IsLocked)));
    }

    [Fact]
    public async Task Sell_LockedSwordChecksEquippedBeforeLockAndLockBeforeQuantity()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var sword = await GiveAsync(characterId, "test-wooden-sword", locked: true);
        var before = await MoneyAndVersionAsync(characterId);
        Task<HttpResponseMessage> SellAsync(int quantity) =>
            client.PostAsJsonAsync("/api/shop/sell", new { inventoryId = sword, quantity }, CancellationToken);

        Assert.Equal(["EQUIPMENT_LOCKED"], await ReasonsOf400Async(await SellAsync(1)));
        Assert.Equal(["EQUIPMENT_LOCKED"], await ReasonsOf400Async(await SellAsync(2)));
        Assert.Equal(before, await MoneyAndVersionAsync(characterId));

        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = sword }, CancellationToken));
        var equipped = await MoneyAndVersionAsync(characterId);
        Assert.Equal(["EQUIPPED"], await ReasonsOf400Async(await SellAsync(2)));
        Assert.Equal(["EQUIPPED"], await ReasonsOf400Async(await SellBatchAsync(client, (sword, 1))));

        Assert.Equal(equipped, await MoneyAndVersionAsync(characterId));
        await using var context = database.CreateDbContext();
        Assert.True(await context.CharacterInventories.Where(row => row.Id == sword).Select(row => row.IsLocked).SingleAsync(CancellationToken));
    }

    // 規格 bag-actions「batch refusals」的每一列，另加欄位不全的項目
    [Fact]
    public async Task SellBatch_整批層級的拒絕()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateCharacterAsync(factory);
        var supply = await GiveAsync(characterId, "test-supply", 30);
        var sword = await GiveAsync(characterId, "test-wooden-sword");
        var equipped = await GiveAsync(characterId, "test-wooden-sword");
        await ReadAsync(await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = equipped }, CancellationToken));

        Task<HttpResponseMessage> Send(string body) => client.PostAsync(
            "/api/shop/sell-batch", new StringContent(body, System.Text.Encoding.UTF8, "application/json"), CancellationToken);
        async Task RefusesAsync(string reason, Task<HttpResponseMessage> response) => Assert.Equal([reason], await ReasonsOf400Async(await response));

        await RefusesAsync("REQUEST_INVALID", Send("{}"));
        await RefusesAsync("REQUEST_INVALID", Send("""{"sales":[]}"""));
        await RefusesAsync("REQUEST_INVALID", Send("""{"sales":[null]}"""));
        await RefusesAsync("REQUEST_INVALID", Send($$"""{"sales":[{"inventoryId":{{supply}}}]}"""));
        await RefusesAsync("REQUEST_INVALID", Send("""{"sales":[{"quantity":1}]}"""));
        await RefusesAsync("REQUEST_INVALID", SellBatchAsync(client, (supply, 1), (supply, 2)));
        await RefusesAsync("EQUIPPED", SellBatchAsync(client, (equipped, 1)));
        await RefusesAsync("ITEM_NOT_FOUND", SellBatchAsync(client, (999999, 1)));
        await RefusesAsync("INVALID_QUANTITY", SellBatchAsync(client, (supply, 31)));
        await RefusesAsync("INVALID_QUANTITY", SellBatchAsync(client, (sword, 2)));

        var inventory = await ReadAsync(await client.GetAsync("/api/inventory", CancellationToken));
        Assert.Equal([("test-wooden-sword", 1), ("test-supply", 30)], BagItems(inventory));
        Assert.Equal(2000, await MoneyAsync(client));
    }

    private static Task<HttpResponseMessage> SellBatchAsync(HttpClient client, params (long InventoryId, int Quantity)[] sales) =>
        client.PostAsJsonAsync(
            "/api/shop/sell-batch",
            new { sales = sales.Select(sale => new { inventoryId = sale.InventoryId, quantity = sale.Quantity }) },
            CancellationToken);

    private static IEnumerable<(string?, int)> BagItems(JsonElement inventory) =>
        inventory.GetProperty("bag").EnumerateArray().SelectMany(bag => bag.GetProperty("items").EnumerateArray())
            .Select(item => (item.GetProperty("itemId").GetString(), item.GetProperty("quantity").GetInt32()));

    // 銀行已拿掉：存款、提領都 404
    [Theory]
    [InlineData("/api/bank/deposit")]
    [InlineData("/api/bank/withdraw")]
    public async Task Bank_RoutesAreGone(string path)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var response = await client.PostAsJsonAsync(path, new { amount = 100 }, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    // 倉庫已拿掉：三條路由都 404
    [Theory]
    [InlineData("GET", "/api/depot")]
    [InlineData("POST", "/api/depot/store")]
    [InlineData("POST", "/api/depot/take")]
    public async Task Depot_RoutesAreGone(string method, string path)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);
        var request = new HttpRequestMessage(new HttpMethod(method), path);
        if (method == "POST")
        {
            request.Content = JsonContent.Create(new { inventoryId = 1, depotId = 1, quantity = 1 });
        }

        var response = await client.SendAsync(request, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Theory]
    [InlineData("GET", "/api/shop/1")]
    [InlineData("POST", "/api/shop/buy")]
    [InlineData("POST", "/api/shop/sell")]
    [InlineData("POST", "/api/shop/sell-batch")]
    public async Task Economy_RequiresAuthentication(string method, string path)
    {
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await factory.CreateClient().SendAsync(new HttpRequestMessage(new HttpMethod(method), path), CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Theory]
    [InlineData("POST", "/api/shop/buy")]
    [InlineData("POST", "/api/shop/sell")]
    public async Task Economy_Returns404_WithoutCharacter(string method, string path)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var request = new HttpRequestMessage(new HttpMethod(method), path);
        if (method == "POST")
        {
            request.Content = JsonContent.Create(new { amount = 1, inventoryId = 1, itemId = "test-sword", quantity = 1 });
        }

        var response = await client.SendAsync(request, CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
