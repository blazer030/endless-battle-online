using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Api;

// 新戰士：Lv 1、金錢 2000（以 /me 為準）。test-sword 價 200、商店賣；test-axe 不賣
public class EconomyEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<(HttpClient Client, long CharacterId)> CreateCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = $"商店{Random.Shared.Next(100000, 999999)}";
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    private async Task<long> GiveAsync(long characterId, string itemId, int quantity = 1)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, itemId, quantity), CancellationToken);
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

    // Lv1 可買：test-sword（0）、test-helm（1）、test-supply（2）；test-axe 不賣、test-capture-net 是 Lv2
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

    // 編號是在整份內容裡的位置，不是篩選後的序號：Lv2 只有 test-capture-net，排在第 24 項
    [Fact]
    public async Task ShopGoods_ContentOrderCountsItemsOfOtherShops()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, _) = await CreateCharacterAsync(factory);

        var capture = Assert.Single((await ReadAsync(await client.GetAsync("/api/shop/2", CancellationToken))).EnumerateArray());

        Assert.Equal(24, capture.GetProperty("contentOrder").GetInt32());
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
        var capture = Assert.Single((await ReadAsync(await client.GetAsync("/api/shop/2", CancellationToken))).EnumerateArray());

        Assert.Equal(
            ("測試鐵劍", 200L, 8, 10, 1, 4),
            (sword.GetProperty("name").GetString(), sword.GetProperty("price").GetInt64(), sword.GetProperty("bonus").GetProperty("physicalAttack").GetInt32(),
                sword.GetProperty("requires").GetProperty("strength").GetInt32(), sword.GetProperty("holes").GetInt32(), sword.GetProperty("refineMax").GetInt32()));
        Assert.Equal(
            ("Supply", 50, 25),
            (supply.GetProperty("consumable").GetString(), supply.GetProperty("supplyHealthPoints").GetInt32(), supply.GetProperty("supplyManaPoints").GetInt32()));
        Assert.Equal(
            ("test-capture-net", "Capture", 2),
            (capture.GetProperty("itemId").GetString(), capture.GetProperty("consumable").GetString(), capture.GetProperty("amount").GetInt32()));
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
