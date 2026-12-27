using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Missions;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Application.Forge;

public sealed record ForgeResult(bool Success, InventoryView Inventory);

// Recovered 為 false：沒擲中回收
public sealed record UnsocketResult(bool Recovered, InventoryView Inventory);

public sealed record SynthesisResult(int Successes, int Attempts, long Cost, InventoryView Inventory);

// 精鍊與鑲嵌的對象可以在背包或裝備欄；石頭與道具必須在背包。
// 每個用例是一筆交易：先以版本鎖寫入角色（內容不變、只遞增版本），成功後才擲骰與寫入背包；衝突或中途失敗時全部回滾。
// 寫入順序仍是先扣石頭／道具再寫強化
public sealed class ForgeService(
    ICharacterRepository characters,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IJobProficiencyRepository proficiencies,
    IMissionRepository missions,
    IGameContent content,
    IRandomSourceFactory randomFactory,
    InventoryService inventoryService,
    IUnitOfWork unitOfWork)
{
    public Task<ForgeResult> RefineAsync(
        long accountId, long inventoryId, long stoneInventoryId, bool useSafeStone, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var target = FindTarget(state, inventoryId);
            var stone = FindInBag(state, stoneInventoryId);
            var targetItem = content.GetItem(target.ItemId);
            var stoneItem = content.GetItem(stone.ItemId);
            Check(Refine.Check(target, targetItem, stoneItem), "無法精鍊");
            var safeStone = useSafeStone ? FindTool(state, ForgeTools.SafeRefineStone) : null;

            await LockAsync(character, cancellationToken);
            var outcome = Refine.Attempt(target, targetItem, stoneItem, useSafeStone, randomFactory.Create());
            if (outcome.ConsumedStone)
            {
                await ConsumeAsync(character.Id, stone, 1, cancellationToken);
            }

            if (outcome.ConsumedSafeStone)
            {
                await ConsumeAsync(character.Id, safeStone ?? throw new InvalidOperationException("用安全精鍊石時才會扣它"), 1, cancellationToken);
            }

            if (outcome.Success)
            {
                await SaveEnhancementAsync(character.Id, outcome.Entry, cancellationToken);
            }

            return new ForgeResult(outcome.Success, await inventoryService.GetAsync(accountId, cancellationToken));
        }, cancellationToken);

    public Task<ForgeResult> SocketAsync(
        long accountId, long inventoryId, int hole, long stoneInventoryId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var target = FindTarget(state, inventoryId);
            var stone = FindInBag(state, stoneInventoryId);
            var stoneItem = content.GetItem(stone.ItemId);
            Check(Socket.CheckInsert(target, content.GetItem(target.ItemId), hole, stoneItem, content.FindItem), "無法鑲嵌");

            await LockAsync(character, cancellationToken);
            var outcome = Socket.Insert(target, hole, stoneItem, content.FindItem, randomFactory.Create());
            await ConsumeAsync(character.Id, stone, 1, cancellationToken);
            await SaveEnhancementAsync(character.Id, outcome.Entry, cancellationToken);
            return new ForgeResult(true, await inventoryService.GetAsync(accountId, cancellationToken));
        }, cancellationToken);

    // 擲回收前先確認魔石分類放得下那顆魔石，放不下 400 BAG_FULL、什麼都不寫（拆石器不扣、魔石留在孔裡）
    public Task<UnsocketResult> UnsocketAsync(long accountId, long inventoryId, int hole, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var target = FindTarget(state, inventoryId);
            Check(Socket.CheckRemove(target, content.GetItem(target.ItemId), hole), "無法拆除魔石");
            var remover = FindTool(state, ForgeTools.StoneRemover);
            var stone = content.GetItem(target.Sockets.Single(socket => socket.Hole == hole).StoneId);
            var added = InventoryRules.TryAdd(SameCategory(InventoryRules.AfterConsuming(state.Bag, remover, 1), stone), stone, 1, character.BagExpansions);
            if (added.Discarded > 0)
            {
                throw new InputValidationException("背包已滿", [ErrorCodes.BagFull]);
            }

            var levelBonuses = await proficiencies.LoadLevelBonusesAsync(character.Id, content, cancellationToken);
            await LockAsync(CappedAfter(character, levelBonuses, state.Loadout, Socket.Emptied(target, hole)), cancellationToken);
            var outcome = Socket.Remove(target, hole, randomFactory.Create());
            await ConsumeAsync(character.Id, remover, 1, cancellationToken);
            await SaveEnhancementAsync(character.Id, outcome.Entry, cancellationToken);
            if (outcome.Recovered)
            {
                await ApplyAsync(character.Id, added, cancellationToken);
            }

            return new UnsocketResult(outcome.Recovered, await inventoryService.GetAsync(accountId, cancellationToken));
        }, cancellationToken);

    // 身上的裝備少了加成（含因此失效的其他裝備）後 HP 上限可能變低：目前 HP 高於新上限就存成上限，上限回升時不跟著補
    private Character CappedAfter(Character character, IReadOnlyList<JobBonus> levelBonuses, Loadout before, InventoryEntry changed)
    {
        var slot = before.Equipped.Where(pair => pair.Value.Id == changed.Id).Select(pair => (EquipmentSlot?)pair.Key).FirstOrDefault();
        return slot is null ? character : HealthPointsCap.After(character, levelBonuses, before.With(slot.Value, changed), content);
    }

    // 不論成敗都用掉 1 個鑽孔器
    public Task<ForgeResult> DrillAsync(long accountId, long inventoryId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var target = FindTarget(state, inventoryId);
            var targetItem = content.GetItem(target.ItemId);
            Check(Socket.CheckDrill(target, targetItem), "無法打洞");
            var driller = FindTool(state, ForgeTools.HoleDriller);

            await LockAsync(character, cancellationToken);
            var outcome = Socket.Drill(target, targetItem, randomFactory.Create());
            await ConsumeAsync(character.Id, driller, 1, cancellationToken);
            if (outcome.Success)
            {
                await SaveEnhancementAsync(character.Id, outcome.Entry, cancellationToken);
            }
            return new ForgeResult(outcome.Success, await inventoryService.GetAsync(accountId, cancellationToken));
        }, cancellationToken);

    // 合成（規則見 Synthesis）：金錢與背包先以全部成功檢查。花費取決於擲骰結果，所以先擲（不寫入），
    // 再以版本鎖扣錢（只算成功的次數），然後扣材料、放成品；衝突時什麼都不寫
    public Task<SynthesisResult> SynthesizeAsync(long accountId, string recipeId, int attempts, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var recipe = content.FindRecipe(recipeId) ?? throw new NotFoundException("找不到配方", ErrorCodes.RecipeUnknown);
            var state = await LoadAsync(character.Id, cancellationToken);
            var completed = await missions.CompletedIdsAsync(character.Id, cancellationToken);
            Check(Synthesis.Check(recipe, attempts, state.Bag, character.Money, character.BagExpansions, content.GetItem, completed), "無法合成");

            var outcome = Synthesis.Attempt(recipe, attempts, state.Bag, randomFactory.Create());
            await characters.UpdateAsync(character with { Money = character.Money - outcome.Cost }, cancellationToken);
            foreach (var taken in Synthesis.TakeMaterials(state.Bag, outcome.MaterialsConsumed))
            {
                await (taken.Quantity > 0
                    ? inventory.UpdateQuantityAsync(character.Id, taken.Id, taken.Quantity, cancellationToken)
                    : inventory.RemoveAsync(character.Id, taken.Id, cancellationToken));
            }

            if (outcome.Successes > 0)
            {
                var result = content.GetItem(recipe.ResultItemId);
                var bag = Synthesis.AfterTaking(state.Bag, outcome.MaterialsConsumed);
                var added = InventoryRules.TryAdd(SameCategory(bag, result), result, recipe.ResultQuantity * outcome.Successes, character.BagExpansions);
                await ApplyAsync(character.Id, added, cancellationToken);
            }

            return new SynthesisResult(outcome.Successes, attempts, outcome.Cost, await inventoryService.GetAsync(accountId, cancellationToken));
        }, cancellationToken);

    private async Task ApplyAsync(long characterId, AddResult added, CancellationToken cancellationToken)
    {
        foreach (var updated in added.UpdatedEntries)
        {
            await inventory.UpdateQuantityAsync(characterId, updated.Id, updated.Quantity, cancellationToken);
        }

        foreach (var created in added.NewEntries)
        {
            await inventory.AddAsync(characterId, created, cancellationToken);
        }
    }

    private IReadOnlyList<InventoryEntry> SameCategory(IReadOnlyList<InventoryEntry> bag, ItemDefinition item) =>
        InventoryRules.InCategory(bag, item.Category, content.GetItem);

    private Task SaveEnhancementAsync(long characterId, InventoryEntry entry, CancellationToken cancellationToken) =>
        inventory.UpdateEnhancementAsync(characterId, entry.Id, entry.RefineLevel, entry.RefineBonus, entry.Sockets, entry.Holes, cancellationToken);

    private Task ConsumeAsync(long characterId, InventoryEntry entry, int quantity, CancellationToken cancellationToken) =>
        entry.Quantity > quantity
            ? inventory.UpdateQuantityAsync(characterId, entry.Id, entry.Quantity - quantity, cancellationToken)
            : inventory.RemoveAsync(characterId, entry.Id, cancellationToken);

    private static void Check(IReadOnlyList<string> reasons, string message)
    {
        if (reasons.Count > 0)
        {
            throw new InputValidationException(message, reasons);
        }
    }

    private static InventoryEntry FindTool(InventoryState state, string toolId) =>
        state.Bag.FirstOrDefault(entry => entry.ItemId == toolId && entry.Quantity >= 1)
            ?? throw new InputValidationException("缺少需要的道具", [ForgeTools.Missing(toolId)]);

    private static InventoryEntry FindTarget(InventoryState state, long inventoryId) =>
        state.Bag.Concat(state.Loadout.Equipped.Values).FirstOrDefault(entry => entry.Id == inventoryId)
            ?? throw new NotFoundException("找不到這件道具", ErrorCodes.ItemNotFound);

    private static InventoryEntry FindInBag(InventoryState state, long inventoryId) =>
        state.Bag.FirstOrDefault(entry => entry.Id == inventoryId) ?? throw new NotFoundException("背包裡沒有這件道具", ErrorCodes.ItemNotFound);

    // 交易中第一個寫入：鎖住角色列，同一角色的並行請求排在後面，因版本不符收到 409
    private Task<Character> LockAsync(Character character, CancellationToken cancellationToken) =>
        characters.UpdateAsync(character, cancellationToken);

    private Task<InventoryState> LoadAsync(long characterId, CancellationToken cancellationToken) =>
        BagReader.LoadAsync(inventory, equipment, characterId, cancellationToken);

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
