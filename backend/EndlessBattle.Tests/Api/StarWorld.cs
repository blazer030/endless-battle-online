using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 星數 API 測試共用的世界：大區 central、restricted 各五顆星（加級 0、12、26、43、63）。
// 測試守衛在測試神廟（20，大區 central）、測試亡靈在測試禁地（17，大區 restricted）：一碰就倒、不升級、金錢 40，
// 所以每一勝的金錢只由遇到的等級決定
internal static class StarWorld
{
    public const int Money = 40;

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly (string File, Action<JsonNode> Edit)[] Edits =
    [
        ("world.json", world =>
        {
            foreach (var (areaId, monsterId) in new[] { ("central", "test-guardian"), ("restricted", "test-wraith") })
            {
                world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == areaId)!["stars"] = JsonNode.Parse($$"""
                    [
                      { "levelBonus": 0, "experienceMultiplier": 1 },
                      { "levelBonus": 12, "experienceMultiplier": 1.2, "liberation": { "title": "解放", "kills": [{ "monsterId": "{{monsterId}}", "count": 1 }] } },
                      { "levelBonus": 26, "experienceMultiplier": 1.4, "liberation": { "title": "解放", "kills": [{ "monsterId": "{{monsterId}}", "count": 1 }] } },
                      { "levelBonus": 43, "experienceMultiplier": 1.7, "liberation": { "title": "解放", "kills": [{ "monsterId": "{{monsterId}}", "count": 1 }] } },
                      { "levelBonus": 63, "experienceMultiplier": 2, "liberation": { "title": "解放", "kills": [{ "monsterId": "{{monsterId}}", "count": 1 }] } }
                    ]
                    """);
            }
        }),
        ("monsters.json", file =>
        {
            foreach (var monster in file["monsters"]!.AsArray().Where(monster => monster!["id"]!.GetValue<string>() is "test-guardian" or "test-wraith"))
            {
                (monster!["healthPoints"], monster["physicalDamage"], monster["magicDamage"], monster["physicalArmor"], monster["agility"]) = (1, 1, 1, 0, 1);
                (monster["experience"], monster["money"]) = (0, Money);
            }
        }),
    ];

    public static readonly JsonGameContent Content = With();

    // 同一個世界再改幾個檔案
    public static JsonGameContent With(params (string File, Action<JsonNode> Edit)[] edits) => EditedTestContent.Load([.. Edits, .. edits]);

    // 換掉大區第 stars 星的解放任務
    public static (string File, Action<JsonNode> Edit) Liberation(string areaId, int stars, string liberation) =>
        ("world.json", world => world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == areaId)!["stars"]![stars - 1]!["liberation"] =
            JsonNode.Parse(liberation));

    // 大區只留前 count 顆星
    public static (string File, Action<JsonNode> Edit) OnlyFirstStars(string areaId, int count) => ("world.json", world =>
    {
        var stars = world["areas"]!.AsArray().Single(area => area!["id"]!.GetValue<string>() == areaId)!["stars"]!.AsArray();
        while (stars.Count > count)
        {
            stars.RemoveAt(stars.Count - 1);
        }
    });

    public static async Task<Character> StoredCharacterAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        return (await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken))!;
    }

    // 直接寫資料庫：正式的寫入只會往後移，測試要擺出離開很久的角色
    public static async Task SetLastSeenAsync(EndlessBattleApiFactory factory, long characterId, DateTimeOffset lastSeenAt)
    {
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<EndlessBattleDbContext>().Characters.Where(row => row.Id == characterId)
            .ExecuteUpdateAsync(update => update.SetProperty(row => row.LastSeenAt, lastSeenAt.UtcDateTime), CancellationToken);
    }

    public static async Task<AreaStars> StoredStarsAsync(EndlessBattleApiFactory factory, HttpClient client, string areaId)
    {
        var character = await StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        return AreaStars.Stored(areaId, await scope.ServiceProvider.GetRequiredService<IAreaStarsRepository>().ListAsync(character.Id, CancellationToken));
    }

    public static async Task GiveAsync(EndlessBattleApiFactory factory, HttpClient client, string itemId, int quantity)
    {
        if (quantity == 0)
        {
            return;
        }

        var character = await StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<IInventoryRepository>()
            .AddAsync(character.Id, new InventoryEntry(0, itemId, quantity, 0, StatBonus.Zero, [], 0), CancellationToken);
    }

    // 角色站在測試神廟，結算到 settledAt；stars 是已存的星數
    public static Task<HttpClient> CreateClientInTempleAsync(EndlessBattleApiFactory factory, DateTimeOffset settledAt, params AreaStars[] stars) =>
        CreateClientAsync(factory, placeId: 20, subPlace: null, settledAt, stars);

    public static async Task<HttpClient> CreateClientAsync(
        EndlessBattleApiFactory factory, int placeId, int? subPlace, DateTimeOffset settledAt, params AreaStars[] stars)
    {
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        using var scope = factory.Services.CreateScope();
        var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
        var character = await StoredCharacterAsync(factory, client);
        await characters.UpdateAsync(character with { PlaceId = placeId, SubPlace = subPlace, LastSettledAt = settledAt, SavedWait = SavedWait.None }, CancellationToken);
        foreach (var row in stars)
        {
            await scope.ServiceProvider.GetRequiredService<IAreaStarsRepository>().SaveAsync(character.Id, row, CancellationToken);
        }

        return client;
    }

    public static async Task<JsonElement> OfflineAsync(HttpClient client)
    {
        var response = await client.PostAsync("/api/adventure/offline", null, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 一次補一段，送到補完為止；回傳每一次的回應
    public static async Task<IReadOnlyList<JsonElement>> OfflineUntilCaughtUpAsync(HttpClient client)
    {
        var responses = new List<JsonElement>();
        do
        {
            Assert.True(responses.Count < 10, "補了十次還沒補完");
            responses.Add(await OfflineAsync(client));
        }
        while (!responses[^1].GetProperty("offline").GetProperty("caughtUp").GetBoolean());

        return responses;
    }

    public static void AssertEveryWinAtLevel(int level, JsonElement summary)
    {
        var wins = summary.GetProperty("wins").GetInt32();
        Assert.True(wins > 0);
        Assert.Equal(wins, summary.GetProperty("fights").GetInt32());
        Assert.Equal((long)wins * MonsterLevel.Scale(Money, level), summary.GetProperty("money").GetInt64());
    }
}
