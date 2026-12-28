using EndlessBattle.Application.Adventure;

namespace EndlessBattle.Api.Endpoints;

public sealed record AdventurePotionsResponse(IReadOnlyList<AdventurePotionResponse> HealthPotions, IReadOnlyList<AdventurePotionResponse> ManaPotions)
{
    public static AdventurePotionsResponse From(PotionList potions) => new(
        [.. potions.Health.Select(AdventurePotionResponse.From)],
        [.. potions.Mana.Select(AdventurePotionResponse.From)]);
}

// Quantity 是背包裡同一種道具的總數；選了但用完的是 0
public sealed record AdventurePotionResponse(string ItemId, string Name, int HealthPoints, int ManaPoints, int Quantity)
{
    public static AdventurePotionResponse From(HeldPotion potion) => new(
        potion.Item.Id, potion.Item.Name, potion.Item.SupplyHealthPoints, potion.Item.SupplyManaPoints, potion.Quantity);
}
