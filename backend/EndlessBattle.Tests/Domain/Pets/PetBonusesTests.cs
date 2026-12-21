using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// 規格 pet-growth「Personality gives one fixed bonus」：個性給對應的一項固定 100 點，疊在果實點數之上、不受果實 100 點的上限
public class PetBonusesTests
{
    // 果實點數各不同（物理 100、魔法 40、HP 50、登場 60），四種個性逐一：只有對應的那一項多 100 點，可到 200
    [Theory]
    [InlineData(PetPersonality.Aggressive, 200, 40, 50, 60)]
    [InlineData(PetPersonality.Cold, 100, 140, 50, 60)]
    [InlineData(PetPersonality.Ironwall, 100, 40, 150, 60)]
    [InlineData(PetPersonality.Desperate, 100, 40, 50, 160)]
    public void Personality_adds_100_points_to_its_bonus(PetPersonality personality, int physicalDamage, int magicDamage, int healthPoints, int entry)
    {
        var pet = TestPets.Create(personality: personality) with { FruitPoints = new PetBonusPoints(100, 40, 50, 60) };

        Assert.Equal(new PetBonusPoints(physicalDamage, magicDamage, healthPoints, entry), PetBonuses.Total(pet));
    }

    // 規格「Personality stacks with fruits」：積極、活力 100 點 → 物理傷害加成 200 點（20%）
    [Fact]
    public void Personality_stacks_with_fruits()
    {
        var pet = TestPets.Create(personality: PetPersonality.Aggressive) with { FruitPoints = PetBonusPoints.None with { PhysicalDamage = 100 } };

        Assert.Equal(200, PetBonuses.Total(pet).PhysicalDamage);
    }
}
