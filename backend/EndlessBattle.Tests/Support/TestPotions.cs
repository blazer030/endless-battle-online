using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Support;

public static class TestPotions
{
    // 只選了 HP 藥水
    public static ChosenPotions Health(int healthPoints, int quantity, int percent = 15, int manaPoints = 0) =>
        new(new ChosenPotion("tonic", "補給", healthPoints, manaPoints, percent, quantity), null);

    // 只選了 SP 藥水
    public static ChosenPotions Mana(int manaPoints, int quantity, int percent) =>
        new(null, new ChosenPotion("tonic", "補給", HealthPoints: 0, manaPoints, percent, quantity));
}
