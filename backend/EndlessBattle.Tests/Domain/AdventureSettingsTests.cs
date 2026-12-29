using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain;

// 規格 auto-potions「A character chooses a health potion and a mana potion」
public class AdventureSettingsTests
{
    private static ItemDefinition? ItemOf(string itemId) => itemId switch
    {
        "health" => Potion(itemId, healthPoints: 300, manaPoints: 0),
        "mana" => Potion(itemId, healthPoints: 0, manaPoints: 1500),
        "both" => Potion(itemId, healthPoints: 500, manaPoints: 200),
        // 有回復量但種類不是補給品
        "elixir" => Potion(itemId, healthPoints: 500, manaPoints: 200) with { Consumable = ConsumableKind.Elixir },
        _ => null,
    };

    private static ItemDefinition Potion(string id, int healthPoints, int manaPoints) =>
        TestItems.Consumable(id) with { SupplyHealthPoints = healthPoints, SupplyManaPoints = manaPoints };

    [Fact]
    public void A_new_character_has_no_potion_and_drinks_below_fifteen_and_twenty_percent()
    {
        Assert.Equal(new AdventureSettings(15, 20, 15, 15, 0) { HealthPotionItemId = null, ManaPotionItemId = null }, AdventureSettings.Default);
    }

    // 用藥 0～100（0 不用），住宿 -1～100（-1 略過條件），逃跑 0～100（0 不逃）
    [Fact]
    public void Settings_ValidateRanges()
    {
        Assert.Empty(new AdventureSettings(0, 0, -1, -1, 0).Validate(ItemOf));
        Assert.Empty(new AdventureSettings(100, 100, 100, 100, 100).Validate(ItemOf));

        AdventureSettings[] invalid =
        [
            AdventureSettings.Default with { PotionHealthPointsPercent = -1 },
            AdventureSettings.Default with { PotionHealthPointsPercent = 101 },
            AdventureSettings.Default with { PotionManaPointsPercent = -1 },
            AdventureSettings.Default with { PotionManaPointsPercent = 101 },
            AdventureSettings.Default with { RestHealthPointsPercent = -2 },
            AdventureSettings.Default with { RestHealthPointsPercent = 101 },
            AdventureSettings.Default with { RestManaPointsPercent = -2 },
            AdventureSettings.Default with { RestManaPointsPercent = 101 },
            AdventureSettings.Default with { EscapeHealthPointsPercent = -1 },
            AdventureSettings.Default with { EscapeHealthPointsPercent = 101 },
            new AdventureSettings(101, -2, 101, -2, 101),
        ];
        Assert.All(invalid, settings => Assert.Equal(["INVALID_PERCENT"], settings.Validate(ItemOf)));
    }

    [Theory]
    [InlineData(null, null, true)]
    [InlineData("health", "mana", true)]
    [InlineData("both", "both", true)]
    [InlineData("mana", null, false)]
    [InlineData(null, "health", false)]
    [InlineData("elixir", null, false)]
    [InlineData(null, "elixir", false)]
    [InlineData("unknown", null, false)]
    public void Each_kind_takes_only_a_supply_that_restores_it(string? health, string? mana, bool accepted)
    {
        var settings = AdventureSettings.Default with { HealthPotionItemId = health, ManaPotionItemId = mana };

        Assert.Equal(accepted ? [] : ["INVALID_POTION"], settings.Validate(ItemOf));
    }

    // 選好之後道具從內容移除，或不再回復那一項：只把那一種當成沒選，其他照舊
    [Theory]
    [InlineData("health", "mana", "health", "mana")]
    [InlineData("unknown", "mana", null, "mana")]
    [InlineData("both", "health", "both", null)]
    [InlineData(null, null, null, null)]
    public void A_choice_that_is_no_longer_accepted_reads_as_not_chosen(string? health, string? mana, string? readHealth, string? readMana)
    {
        var settings = new AdventureSettings(30, 25, 20, -1, 10) { HealthPotionItemId = health, ManaPotionItemId = mana };

        Assert.Equal(settings with { HealthPotionItemId = readHealth, ManaPotionItemId = readMana }, settings.WithAcceptedPotions(ItemOf));
    }
}
