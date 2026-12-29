using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 auto-potions「The adventure lists the potions a character can choose」
public class AdventurePotionsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 測試補給藥劑兩種都回（兩疊共 15 瓶），兩份清單都有；測試大補給品選了但沒有貨，列 0；龍血藥排在它們後面（內容順序）
    [Fact]
    public async Task The_bag_and_the_chosen_potions_are_listed_in_content_order()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientAsync(factory);
        var character = await ChangeAsync(factory, client, character => character with { Settings = AdventureSettings.Default with { HealthPotionItemId = "test-large-supply" } });
        await GiveAsync(factory, character, ("test-dragon-tonic", 2), ("test-supply", 12), ("test-sword", 1), ("test-supply", 3), ("test-str-potion", 4));
        factory.Clock.Advance(TimeSpan.FromMinutes(5));

        var body = await client.GetFromJsonAsync<JsonElement>("/api/adventure/potions", CancellationToken);

        Assert.Equal(["healthPotions", "manaPotions"], body.EnumerateObject().Select(property => property.Name));
        Assert.Equal(
            [("test-supply", "測試補給藥劑", 50, 25, 15), ("test-large-supply", "測試大補給品", 200, 0, 0), ("test-dragon-tonic", "測試龍血藥", 500, 0, 2)],
            Potions(body, "healthPotions"));
        Assert.Equal([("test-supply", "測試補給藥劑", 50, 25, 15)], Potions(body, "manaPotions"));
        // 不結算
        var after = await StarWorld.StoredCharacterAsync(factory, client);
        Assert.Equal((character.Version, character.LastSettledAt), (after.Version, after.LastSettledAt));
    }

    // 選好的藥水後來從內容移除（removed-potion）、或不再回 SP（test-large-supply 只回 HP）：讀出來是沒選，原樣送回去存得了
    [Fact]
    public async Task Choices_no_longer_accepted_are_not_chosen_and_the_settings_can_be_saved()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientAsync(factory);
        await ChangeAsync(factory, client, character => character with
        {
            Settings = AdventureSettings.Default with { HealthPotionItemId = "removed-potion", ManaPotionItemId = "test-large-supply" },
        });

        var settings = (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("settings");
        var response = await client.PutAsJsonAsync("/api/characters/me/settings", settings, CancellationToken);

        Assert.Equal((null, null), (settings.GetProperty("healthPotionItemId").GetString(), settings.GetProperty("manaPotionItemId").GetString()));
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Without_a_character_it_is_not_found()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync("/api/adventure/potions", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("CHARACTER_NOT_FOUND", (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("reasons")[0].GetString());
    }

    private static async Task<HttpClient> CreateClientAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("藥水")))).EnsureSuccessStatusCode();
        return client;
    }

    private static async Task<Character> ChangeAsync(EndlessBattleApiFactory factory, HttpClient client, Func<Character, Character> change)
    {
        var stored = await StarWorld.StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<ICharacterRepository>().UpdateAsync(change(stored), CancellationToken);
    }

    private static async Task GiveAsync(EndlessBattleApiFactory factory, Character character, params (string ItemId, int Quantity)[] items)
    {
        using var scope = factory.Services.CreateScope();
        foreach (var (itemId, quantity) in items)
        {
            await scope.ServiceProvider.GetRequiredService<IInventoryRepository>().AddAsync(character.Id, TestItems.Entry(0, itemId, quantity), CancellationToken);
        }
    }

    private static IEnumerable<(string?, string?, int, int, int)> Potions(JsonElement body, string list) =>
        body.GetProperty(list).EnumerateArray().Select(potion => (
            potion.GetProperty("itemId").GetString(), potion.GetProperty("name").GetString(), potion.GetProperty("healthPoints").GetInt32(),
            potion.GetProperty("manaPoints").GetInt32(), potion.GetProperty("quantity").GetInt32()));
}
