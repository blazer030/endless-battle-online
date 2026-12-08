using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain;

// 規格「Equipment that fails its requirements stays equipped but inactive」：目前 HP 高於上限時降到上限，上限變高時不跟著補
public class VitalsTests
{
    private static readonly Character Hero = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with { HealthPoints = 1000 };

    [Fact]
    public void CapHealthPoints_LowersCurrentToALowerMaximum()
    {
        Assert.Equal(900, Vitals.CapHealthPoints(Hero, 900).HealthPoints);
    }

    [Fact]
    public void CapHealthPoints_DoesNotRaiseCurrentWithAHigherMaximum()
    {
        Assert.Equal(1000, Vitals.CapHealthPoints(Hero, 1200).HealthPoints);
    }
}
