using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Mercenaries;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 新戰士 2000 錢；TestContent 的 test-mercenary 100 錢、3 次，地區 1 測試平原
public class MercenaryEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var created = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody($"僱主{Random.Shared.Next(100000, 999999)}"));
        created.EnsureSuccessStatusCode();
        return client;
    }

    private static async Task<JsonElement> ReadOkAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    [Fact]
    public async Task Mercenaries_HireDeployAndAdvance()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var catalogue = await ReadOkAsync(await client.GetAsync("/api/mercenaries", CancellationToken));
        Assert.Equal(JsonValueKind.Null, catalogue.GetProperty("contract").ValueKind);
        var honour = catalogue.GetProperty("catalogue").EnumerateArray().Single(entry => entry.GetProperty("id").GetString() == "test-honour-mercenary");
        Assert.Equal(JsonValueKind.Null, honour.GetProperty("price").ValueKind);

        var hired = await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/hire", new { mercenaryId = "test-mercenary" }, CancellationToken));
        Assert.Equal(1900, hired.GetProperty("character").GetProperty("money").GetInt64());
        var contract = hired.GetProperty("mercenaries").GetProperty("contract");
        Assert.Equal(("測試傭兵", 3, false), (contract.GetProperty("name").GetString(), contract.GetProperty("remaining").GetInt32(), contract.GetProperty("fighting").GetBoolean()));

        var deployed = (await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/deploy", new { placeId = 1 }, CancellationToken))).GetProperty("contract");
        Assert.Equal(("測試平原", true), (deployed.GetProperty("placeName").GetString(), deployed.GetProperty("fighting").GetBoolean()));
        Assert.Equal(factory.Clock.UtcNow.AddSeconds(100), deployed.GetProperty("nextFightAt").GetDateTimeOffset());

        factory.Clock.Advance(TimeSpan.FromSeconds(250));
        var advanced = await ReadOkAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));

        var report = advanced.GetProperty("mercenary");
        Assert.True(report.GetProperty("fights").GetInt32() >= 1);
        Assert.Equal("測試傭兵", report.GetProperty("name").GetString());
        var recent = report.GetProperty("recent").EnumerateArray().ToList();
        Assert.Equal(report.GetProperty("fights").GetInt32(), recent.Count);
        Assert.All(recent, fight => Assert.Contains(fight.GetProperty("monsterName").GetString(), new[] { "測試雪精", "測試寒狼" }));
    }

    // 合約次數改成 20，出擊後 700 秒打 7 場（+100…+700）：recent 只列最後 5 場，依時間
    [Fact]
    public async Task Advance_ReportsOnlyTheLastFiveMercenaryFights()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/hire", new { mercenaryId = "test-mercenary" }, CancellationToken));
        await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/deploy", new { placeId = 1 }, CancellationToken));
        var deployedAt = factory.Clock.UtcNow;
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using (var scope = factory.Services.CreateScope())
        {
            var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
                .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            var mercenaries = scope.ServiceProvider.GetRequiredService<IMercenaryRepository>();
            var contract = await mercenaries.FindAsync(character!.Id, CancellationToken);
            await mercenaries.UpdateAsync(character.Id, contract! with { Remaining = 20 }, CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(700));
        var advanced = await ReadOkAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));

        var report = advanced.GetProperty("mercenary");
        Assert.Equal(7, report.GetProperty("fights").GetInt32());
        Assert.Equal(
            Enumerable.Range(3, 5).Select(fight => deployedAt.AddSeconds(100 * fight)),
            report.GetProperty("recent").EnumerateArray().Select(fight => fight.GetProperty("at").GetDateTimeOffset()));
    }

    // 規格 level-up-popup／設計決定「API 欄位」：summary.levelsGained 只算冒險本身的升級，傭兵戰鬥的升級在 mercenary.levelsGained；summary.proficiency 含傭兵；
    // 經驗 1,685、下一級門檻 1 → 傭兵第一場（+100 秒）就升級
    [Fact]
    public async Task Advance_LevelUpCoversAdventureAndMercenaryLevels()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/hire", new { mercenaryId = "test-mercenary" }, CancellationToken));
        await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/deploy", new { placeId = 1 }, CancellationToken));
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using (var scope = factory.Services.CreateScope())
        {
            var characters = scope.ServiceProvider.GetRequiredService<ICharacterRepository>();
            var character = await characters.FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
            await characters.UpdateAsync(character! with { Experience = 1_685, NextLevelExperience = 1 }, CancellationToken);
        }

        factory.Clock.Advance(TimeSpan.FromSeconds(250));
        var advanced = await ReadOkAsync(await client.PostAsync("/api/adventure/advance", null, CancellationToken));

        var mercenaryLevels = advanced.GetProperty("mercenary").GetProperty("levelsGained").GetInt32();
        var levelUp = advanced.GetProperty("levelUp");
        Assert.True(mercenaryLevels >= 1);
        Assert.Equal(
            advanced.GetProperty("summary").GetProperty("levelsGained").GetInt32() + mercenaryLevels,
            levelUp.GetProperty("levelAfter").GetInt32() - levelUp.GetProperty("levelBefore").GetInt32());
        // 熟練度則是兩段合計：摘要的熟練度含傭兵那段，等於 levelUp 的熟練度
        Assert.Equal(levelUp.GetProperty("proficiency").GetInt64(), advanced.GetProperty("summary").GetProperty("proficiency").GetInt64());
    }

    // 規格 Mercenary catalogue uses complete names：TestContent 的 test-mercenary expPercent 50、test-honour-mercenary 100
    [Fact]
    public async Task Mercenaries_CatalogueUsesExperiencePercent()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);

        var catalogue = (await ReadOkAsync(await client.GetAsync("/api/mercenaries", CancellationToken))).GetProperty("catalogue").EnumerateArray().ToList();

        Assert.Equal(
            [("test-mercenary", 50), ("test-honour-mercenary", 100)],
            catalogue.Select(entry => (entry.GetProperty("id").GetString(), entry.GetProperty("experiencePercent").GetInt32())).ToList());
        Assert.All(catalogue, entry => Assert.False(entry.TryGetProperty("expPercent", out _)));
    }

    [Fact]
    public async Task Mercenaries_SecondHireReturnsReason()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await ReadOkAsync(await client.PostAsJsonAsync("/api/mercenaries/hire", new { mercenaryId = "test-mercenary" }, CancellationToken));

        var again = await client.PostAsJsonAsync("/api/mercenaries/hire", new { mercenaryId = "test-mercenary" }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, again.StatusCode);
        var problem = await again.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["MERCENARY_HIRED"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    [Fact]
    public async Task Mercenaries_RequireLogin()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/mercenaries", CancellationToken)).StatusCode);
        Assert.Equal(
            HttpStatusCode.Unauthorized,
            (await client.PostAsJsonAsync("/api/mercenaries/hire", new { mercenaryId = "test-mercenary" }, CancellationToken)).StatusCode);
    }
}
