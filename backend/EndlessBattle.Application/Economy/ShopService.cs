using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Economy;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Economy;

// 每筆買賣是一筆交易：先以版本鎖寫入角色（金錢變動），成功後才動背包；衝突或中途失敗時全部回滾
public sealed class ShopService(
    ICharacterRepository characters,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IGameContent content,
    InventoryService inventoryService,
    IUnitOfWork unitOfWork)
{
    public const int MinLevel = 1, MaxLevel = 7;

    // 一家店全部分類的商品，照內容順序；ContentOrder 是道具在內容清單的位置（從 0 起）
    public IReadOnlyList<ShopGood> List(int level) =>
        level is < MinLevel or > MaxLevel
            ? throw new InputValidationException($"商店等級必須是 {MinLevel}～{MaxLevel}", [ErrorCodes.InvalidLevel])
            : content.AllItems
                .Select((item, index) => new ShopGood(item, index))
                .Where(good => good.Item.ShopSellable && good.Item.ShopLevel == level)
                .ToList();

    public Task<InventoryView> BuyAsync(long accountId, string itemId, int quantity, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var item = content.AllItems.FirstOrDefault(candidate => candidate.Id == itemId)
                ?? throw new InputValidationException("商店沒有這個品項", [ErrorCodes.NotForSale]);
            var state = await BagReader.LoadAsync(inventory, equipment, character.Id, cancellationToken);
            var sameCategory = state.Bag.Where(entry => content.GetItem(entry.ItemId).Category == item.Category).ToList();
            var reasons = Shop.CanBuy(character, item, quantity, sameCategory);
            if (reasons.Count > 0)
            {
                throw new InputValidationException("無法購買", reasons);
            }

            await characters.UpdateAsync(character with { Money = character.Money - Shop.BuyCost(item, quantity) }, cancellationToken);
            var added = InventoryRules.TryAdd(sameCategory, item, quantity, character.BagExpansions);
            foreach (var updated in added.UpdatedEntries)
            {
                await inventory.UpdateQuantityAsync(character.Id, updated.Id, updated.Quantity, cancellationToken);
            }

            foreach (var created in added.NewEntries)
            {
                await inventory.AddAsync(character.Id, created, cancellationToken);
            }

            return await inventoryService.GetAsync(accountId, cancellationToken);
        }, cancellationToken);

    public Task<InventoryView> SellAsync(long accountId, long inventoryId, int quantity, CancellationToken cancellationToken) =>
        SellBatchAsync(accountId, [new Sale(inventoryId, quantity)], cancellationToken);

    // 全部成功或全部不賣
    public Task<InventoryView> SellBatchAsync(long accountId, IReadOnlyList<Sale> sales, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await BagReader.LoadAsync(inventory, equipment, character.Id, cancellationToken);
            var reasons = Shop.CanSellBatch(sales, state.Bag, [.. state.Loadout.Equipped.Values], content.GetItem);
            if (reasons.Count > 0)
            {
                throw new InputValidationException("無法出售", reasons);
            }

            var income = Shop.SellPriceOfBatch(sales, state.Bag, content.GetItem);
            await characters.UpdateAsync(character with { Money = character.Money + income }, cancellationToken);
            var held = state.Bag.ToDictionary(entry => entry.Id, entry => entry.Quantity);
            await inventory.SetQuantitiesAsync(
                character.Id, sales.ToDictionary(sale => sale.InventoryId, sale => held[sale.InventoryId] - sale.Quantity), cancellationToken);

            return await inventoryService.GetAsync(accountId, cancellationToken);
        }, cancellationToken);

    private async Task<Domain.Characters.Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}

public sealed record ShopGood(ItemDefinition Item, int ContentOrder);
