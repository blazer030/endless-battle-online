using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

public class PetBattleTests
{
    // 估計值把精神比當 1：親密 0、出擊 1 → 0 + 1/255×10 + 1 ≈ 1.039
    [Fact]
    public void EstimatedActivation_FreshPetIsAboutOnePercent()
    {
        var pet = TestPets.Create(spirit: 1, intimacy: 0);

        Assert.Equal(1 + 10.0 / 255, PetBattle.EstimatedActivation(pet), precision: 9);
    }

    // 255／255 → 10 + 10 + 1 = 21（危急不再加成）；再高的出擊值也停在 35
    [Theory]
    [InlineData(255, 255, PetPersonality.Desperate, 21)]
    [InlineData(255, 900, PetPersonality.Aggressive, 35)]
    public void EstimatedActivation_CapsAt35(int intimacy, int spirit, PetPersonality personality, double expected)
    {
        var pet = TestPets.Create(personality: personality, spirit: spirit, intimacy: intimacy);

        Assert.Equal(expected, PetBattle.EstimatedActivation(pet), precision: 9);
    }
}
