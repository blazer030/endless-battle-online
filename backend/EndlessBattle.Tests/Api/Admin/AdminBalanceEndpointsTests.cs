using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api.Admin;

// 規格 balance-report「Job abilities comparison」
public class AdminBalanceEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 測試戰士的命中權重改成力量 0.3＋敏捷 0.7：四項 300 時命中 300，帳目是兩個能力乘權重；每個職業一筆、照內容順序
    [Fact]
    public async Task JobAbilities_ListsEveryJobWithItsValuesAndBreakdown()
    {
        using var directories = new AdminContentDirectories();
        WarriorHitWeights.Apply(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        var jobIds = JsonDocument.Parse(await File.ReadAllTextAsync(Path.Combine(directories.Official, "jobs.json"), CancellationToken))
            .RootElement.GetProperty("jobs").EnumerateArray().Select(job => job.GetProperty("id").GetString()).ToList();

        var entries = await client.GetFromJsonAsync<JsonElement>(
            "/admin/balance/job-abilities?strength=300&intelligence=300&agility=300&spirit=300", CancellationToken);

        Assert.Equal(jobIds, entries.EnumerateArray().Select(entry => entry.GetProperty("jobId").GetString()));
        var warrior = entries.EnumerateArray().Single(entry => entry.GetProperty("jobId").GetString() == "warrior");
        Assert.Equal(300, warrior.GetProperty("hit").GetInt32());
        Assert.Equal(150, warrior.GetProperty("physicalCriticalDamage").GetInt32());
        foreach (var field in new[]
                 {
                     "name", "tier", "physicalDamage", "magicDamage", "stability", "evasion", "physicalCritical", "magicCritical",
                     "physicalCriticalResistance", "magicCriticalResistance", "magicResistance", "statusResistance", "physicalArmor", "magicArmor",
                     "magicCriticalDamage",
                 })
        {
            Assert.True(warrior.TryGetProperty(field, out _), field);
        }

        var hit = warrior.GetProperty("breakdown").GetProperty("values").EnumerateArray()
            .Single(value => value.GetProperty("target").GetString() == "Hit");
        Assert.Equal(
            [("strength", 300, 0.3), ("agility", 300, 0.7)],
            hit.GetProperty("terms").EnumerateArray()
                .Select(term => (term.GetProperty("stat").GetString(), term.GetProperty("value").GetInt32(), term.GetProperty("weight").GetDouble())));
    }

    // 有草稿時用草稿的職業（比照平衡報告）：草稿把測試戰士的命中改成力量 1；力量 300、敏捷 100 → 命中 300（正式內容是敏捷 1 → 100）
    [Fact]
    public async Task JobAbilities_UsesTheDraftWhenThereIsOne()
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);
        var client = directories.CreateClient(factory);
        const string query = "/admin/balance/job-abilities?strength=300&intelligence=0&agility=100&spirit=0";
        var before = await client.GetFromJsonAsync<JsonElement>(query, CancellationToken);
        var warrior = await client.GetFromJsonAsync<JsonObject>("/admin/content/jobs/warrior", CancellationToken);
        warrior!["combatWeights"]!["hit"] = new JsonObject { ["strength"] = 1, ["intelligence"] = 0, ["agility"] = 0, ["spirit"] = 0 };
        (await client.PutAsJsonAsync("/admin/content/jobs/warrior", warrior, CancellationToken)).EnsureSuccessStatusCode();

        var after = await client.GetFromJsonAsync<JsonElement>(query, CancellationToken);

        Assert.Equal((100, 300), (HitOfWarrior(before), HitOfWarrior(after)));
    }

    // 參數不是整數時跟超出範圍一樣回 {field, message}
    [Theory]
    [InlineData("strength=1.5&intelligence=300&agility=300&spirit=300", "strength")]
    [InlineData("strength=300&intelligence=300&agility=abc&spirit=300", "agility")]
    public async Task JobAbilities_RejectsANonIntegerStat(string query, string field)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).GetAsync($"/admin/balance/job-abilities?{query}", CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(field, error.GetProperty("field").GetString());
        Assert.False(string.IsNullOrEmpty(error.GetProperty("message").GetString()));
    }

    private static int HitOfWarrior(JsonElement entries) =>
        entries.EnumerateArray().Single(entry => entry.GetProperty("jobId").GetString() == "warrior").GetProperty("hit").GetInt32();

    // 規格 Scenario「Out-of-range input」
    [Theory]
    [InlineData("strength=-1&intelligence=300&agility=300&spirit=300", "strength")]
    [InlineData("strength=300&intelligence=300&agility=300", "spirit")]
    [InlineData("strength=300&intelligence=100000&agility=300&spirit=300", "intelligence")]
    public async Task JobAbilities_RejectsAMissingOrOutOfRangeStat(string query, string field)
    {
        using var directories = new AdminContentDirectories();
        await using var factory = new EndlessBattleApiFactory(database);

        var response = await directories.CreateClient(factory).GetAsync($"/admin/balance/job-abilities?{query}", CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var error = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(field, error.GetProperty("field").GetString());
    }
}
