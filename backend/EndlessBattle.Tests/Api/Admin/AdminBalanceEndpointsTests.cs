using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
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
