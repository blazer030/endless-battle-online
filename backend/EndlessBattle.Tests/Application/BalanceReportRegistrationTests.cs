using EndlessBattle.Application;
using EndlessBattle.Application.Balance;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Application;

public class BalanceReportRegistrationTests
{
    [Fact]
    public void Reports_ResolveTheRealBuilder()
    {
        using var services = new ServiceCollection().AddApplication().BuildServiceProvider();

        Assert.IsType<BalanceReportService>(services.GetRequiredService<IBalanceReportBuilder>());
    }

    [Fact]
    public void Report_OneEncounterUsesRealSkillsAndExperience()
    {
        using var services = new ServiceCollection().AddApplication().BuildServiceProvider();
        var builder = services.GetRequiredService<IBalanceReportBuilder>();
        var content = new ReportContent(TestGameContent.Instance);

        // 實際產生兩份配點報告。平衡配點的經驗由獨立的冒險案例驗證。
        var reports = builder.Build(content, new BalanceReportOptions(),
            [BalanceStatProfile.Balanced, new BalanceStatProfile(BaseStat.Strength)]);

        Assert.Equal(["balanced", "strength"], reports.Select(report => report.Assumptions.StatProfile));
        var balanced = Assert.Single(reports[0].Matchups);
        var strength = Assert.Single(reports[1].Matchups);
        Assert.Equal((1, "warrior"), (balanced.PlaceId, balanced.JobId));
        Assert.Equal(66_878 / 8d, balanced.ExpPerHour);
        Assert.True(balanced.DamagePerSecond > 0);
        Assert.NotEqual(balanced.DamagePerSecond, strength.DamagePerSecond);
        Assert.Equal(balanced.StatTotal, strength.StatTotal);
    }
}
