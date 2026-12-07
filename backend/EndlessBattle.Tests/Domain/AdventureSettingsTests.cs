using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Tests.Domain;

public class AdventureSettingsTests
{
    [Fact]
    public void Settings_DefaultMatchesPlanNine()
    {
        Assert.Equal(new AdventureSettings(15, 100, 15, 15, 0), AdventureSettings.Default);
    }

    // 補給與住宿 -1～100（-1 略過條件），逃跑 0～100（0 不逃）
    [Fact]
    public void Settings_ValidateRanges()
    {
        Assert.Empty(new AdventureSettings(-1, -1, -1, -1, 0).Validate());
        Assert.Empty(new AdventureSettings(100, 100, 100, 100, 100).Validate());

        AdventureSettings[] invalid =
        [
            AdventureSettings.Default with { PotionHealthPointsPercent = -2 },
            AdventureSettings.Default with { PotionHealthPointsPercent = 101 },
            AdventureSettings.Default with { PotionManaPointsPercent = -2 },
            AdventureSettings.Default with { PotionManaPointsPercent = 101 },
            AdventureSettings.Default with { RestHealthPointsPercent = -2 },
            AdventureSettings.Default with { RestHealthPointsPercent = 101 },
            AdventureSettings.Default with { RestManaPointsPercent = -2 },
            AdventureSettings.Default with { RestManaPointsPercent = 101 },
            AdventureSettings.Default with { EscapeHealthPointsPercent = -1 },
            AdventureSettings.Default with { EscapeHealthPointsPercent = 101 },
            new AdventureSettings(101, -2, 101, -2, 101),
        ];
        Assert.All(invalid, settings => Assert.Equal(["INVALID_PERCENT"], settings.Validate()));
    }
}
