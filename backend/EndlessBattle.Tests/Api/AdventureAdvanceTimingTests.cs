using System.Diagnostics;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 這條量牆上時間：與其他測試平行時，整包剛開始十幾個類別同時啟動主機的尖峰會讓它慢好幾倍、量不到推進本身，
// 所以放在不平行的 collection，等可平行的測試都跑完才單獨跑。不要搬回 AdventureEndpointsTests
[CollectionDefinition(nameof(AdventureAdvanceTimingTests), DisableParallelization = true)]
public sealed class AdventureAdvanceTimingCollection;

[Collection(nameof(AdventureAdvanceTimingTests))]
public class AdventureAdvanceTimingTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 離線 6 小時：上萬場一次算完，結算到最後一場打完，馬上再推進是空的
    [Fact]
    public async Task Advance_SixHours_ReturnsSummaryQuickly()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await AdventureEndpointsTests.CreateClientWithCharacterAsync(factory);
        var created = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        factory.Clock.Advance(TimeSpan.FromHours(6));

        var stopwatch = Stopwatch.StartNew();
        var body = await AdventureEndpointsTests.AdvanceAsync(client);
        stopwatch.Stop();

        Assert.True(stopwatch.ElapsedMilliseconds < 2000, $"推進花了 {stopwatch.ElapsedMilliseconds} ms");
        var summary = body.GetProperty("summary");
        Assert.True(summary.GetProperty("fights").GetInt32() > 1000);
        Assert.True(summary.GetProperty("levelsGained").GetInt32() > 0);
        Assert.True(body.GetProperty("character").GetProperty("level").GetInt32() > 1);
        string[] baseStats = ["strength", "intelligence", "agility", "spirit"];
        var statsBefore = created.GetProperty("stats");
        var statsAfter = body.GetProperty("character").GetProperty("stats");
        Assert.Contains(baseStats, stat => statsAfter.GetProperty(stat).GetInt32() > statsBefore.GetProperty(stat).GetInt32());

        // 回應不含 lastSettledAt：馬上再推進是空的 → 已結算到現在之後；再過 60 秒至少結算一場 → 結算點不晚於現在 + 60 秒
        // （那一場可能是沒在看的、只進摘要，看最後一段等待走完了沒）
        var immediatelyAfter = await AdventureEndpointsTests.AdvanceAsync(client);
        Assert.Empty(immediatelyAfter.GetProperty("events").EnumerateArray());
        factory.Clock.Advance(TimeSpan.FromSeconds(60));
        var minuteLater = await AdventureEndpointsTests.AdvanceAsync(client);
        Assert.True(minuteLater.GetProperty("summary").GetProperty("fights").GetInt32() > 0);
    }
}
