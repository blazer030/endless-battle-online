using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Adventure;

public sealed record HeldPotion(ItemDefinition Item, int Quantity);

public sealed record PotionList(IReadOnlyList<HeldPotion> Health, IReadOnlyList<HeldPotion> Mana);

// 冒險設定可以選的藥水（規格 auto-potions）：背包裡有的，加上選了但用完的。只讀，不結算冒險
public sealed class PotionListService(
    ICharacterRepository characters, IInventoryRepository inventory, IEquipmentRepository equipment, IGameContent content)
{
    public async Task<PotionList> ListAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await characters.FindByAccountAsync(accountId, cancellationToken)
            ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
        var bag = BagReader.BagOf(await inventory.ListAsync(character.Id, cancellationToken), await equipment.GetAsync(character.Id, cancellationToken));
        return new PotionList(
            Potions(character.Settings.HealthPotionItemId, PotionRules.IsHealthPotion),
            Potions(character.Settings.ManaPotionItemId, PotionRules.IsManaPotion));

        IReadOnlyList<HeldPotion> Potions(string? chosen, Func<ItemDefinition, bool> accepts) =>
            [.. content.AllItems
                .Where(accepts)
                .Select(item => new HeldPotion(item, InventoryRules.QuantityOf(bag, item.Id)))
                .Where(potion => potion.Quantity > 0 || potion.Item.Id == chosen)];
    }
}
