using System.Text.Json;
using EndlessBattle.Application.Balance;
using EndlessBattle.Infrastructure.Balance;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

public sealed class FileBalanceBaselineStoreTests : IDisposable
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private readonly string directory = Path.Combine(Path.GetTempPath(), $"ebo-baseline-{Guid.NewGuid():N}");

    private string File => Path.Combine(directory, "balance-baseline", "report.json");

    public void Dispose()
    {
        if (Directory.Exists(directory))
        {
            Directory.Delete(directory, recursive: true);
        }
    }

    [Fact]
    public async Task Load_ReturnsNullWhenTheFileIsMissing()
    {
        var store = new FileBalanceBaselineStore(File);

        Assert.Null(await store.LoadAsync(CancellationToken));
    }

    // 讀不出來要照一般未處理例外回 500，不能當成沒有基準
    [Fact]
    public async Task Load_ThrowsWhenTheFileIsNotJson()
    {
        WriteBaselineFile("{");

        await Assert.ThrowsAnyAsync<JsonException>(() => new FileBalanceBaselineStore(File).LoadAsync(CancellationToken));
    }

    [Fact]
    public async Task Load_ThrowsWhenTheFileHoldsNull()
    {
        WriteBaselineFile("null");

        await Assert.ThrowsAsync<InvalidDataException>(() => new FileBalanceBaselineStore(File).LoadAsync(CancellationToken));
    }

    // 規格「A baseline saved under the seven stats still reads」：七項時存的基準（有 allocation、有生命等能力的敏感度），
    // 用 Fixtures 裡凍結的副本（repo 的基準檔已重錄），只讀不寫
    [Fact]
    public async Task Baseline_SavedUnderSevenStats_StillReads()
    {
        var repositoryBaseline = Path.Combine(BackendPaths.BackendDirectory, "EndlessBattle.Tests", "Fixtures", "seven-stat-baseline.json");

        var loaded = await new FileBalanceBaselineStore(repositoryBaseline).LoadAsync(CancellationToken);

        Assert.NotNull(loaded);
        var balanced = loaded.For(BalanceSkillLevel.Max, BalanceStatProfile.BalancedCode);
        Assert.NotNull(balanced);
        Assert.NotEmpty(balanced.Matchups);
        Assert.Contains(balanced.Sensitivities, row => row.Stat == "life");
    }

    private void WriteBaselineFile(string text)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(File)!);
        System.IO.File.WriteAllText(File, text);
    }

    [Fact]
    public async Task SaveThenLoad_ReturnsTheSameBaseline()
    {
        var service = new BalanceReportService();
        var baseline = new BalanceBaseline(
            new DateTimeOffset(2026, 12, 7, 3, 4, 5, TimeSpan.Zero),
            [
                .. service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.Max, DuelsPerMonster: 2, SensitivityDuelsPerMonster: 1), BalanceStatProfile.All),
                .. service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.First, DuelsPerMonster: 2, SensitivityDuelsPerMonster: 1), BalanceStatProfile.All),
            ]);
        var store = new FileBalanceBaselineStore(File);

        await store.SaveAsync(baseline, CancellationToken);
        var loaded = await new FileBalanceBaselineStore(File).LoadAsync(CancellationToken);

        Assert.NotNull(loaded);
        Assert.Equal(2 * BalanceStatProfile.All.Count, loaded.Reports.Count);
        Assert.Equal(JsonSerializer.Serialize(baseline), JsonSerializer.Serialize(loaded));
    }
}
