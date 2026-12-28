using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Adventure;

public static class BagPotions
{
    // 選好的藥水與背包裡的數量（各疊相加）；沒選、內容已移除或不再合格時沒有那一種
    public static ChosenPotions Of(AdventureSettings settings, IReadOnlyList<InventoryEntry> bag, IGameContent content)
    {
        return new ChosenPotions(
            Choose(settings.HealthPotionItemId, settings.PotionHealthPointsPercent, PotionRules.IsHealthPotion),
            Choose(settings.ManaPotionItemId, settings.PotionManaPointsPercent, PotionRules.IsManaPotion));

        ChosenPotion? Choose(string? itemId, int percent, Func<ItemDefinition, bool> accepts) =>
            itemId is not null && content.FindItem(itemId) is { } item && accepts(item)
                ? new ChosenPotion(item.Id, item.Name, item.SupplyHealthPoints, item.SupplyManaPoints, percent, InventoryRules.QuantityOf(bag, itemId))
                : null;
    }

    // 喝掉的從背包扣：有變的每一格的新數量，扣完的是 0
    public static IReadOnlyDictionary<long, int> Taken(IReadOnlyList<InventoryEntry> bag, ChosenPotions before, ChosenPotions after) =>
        new[] { (Before: before.Health, After: after.Health), (Before: before.Mana, After: after.Mana) }
            .Where(pair => pair.Before is not null && pair.Before.Quantity > pair.After!.Quantity)
            .DistinctBy(pair => pair.Before!.ItemId)
            .SelectMany(pair => InventoryRules.Take(bag, pair.Before!.ItemId, pair.Before.Quantity - pair.After!.Quantity))
            .ToDictionary(entry => entry.Id, entry => entry.Quantity);
}
