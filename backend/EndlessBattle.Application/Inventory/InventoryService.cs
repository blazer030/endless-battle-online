using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Items;
using EndlessBattle.Application.Pets;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Inventory;

// 寵物蛋孵出、剛存進獸欄的寵物與牠物種的稀有度
public sealed record HatchedPet(Pet Pet, MonsterRarity Rarity);

// GrantedItemIds 依抽出順序；Buff 是喝下的密藥
// Settled 是使用前先結算的那次推進（含離開期間報告與那段的升級回報）；不先結算的道具為 null
// LevelUp 只算道具本身給的級數；沒升級是 null
public sealed record ItemUseResult(
    InventoryView Inventory, IReadOnlyList<string> GrantedItemIds, HatchedPet? HatchedPet, int LevelsGained, BuffView? Buff = null, AdvanceResult? Settled = null,
    LevelUpReport? LevelUp = null);

// 裝備欄引用背包表的列：裝上 = 欄位指向該列，卸下 = 清空欄位。已裝備的列不算在背包裡，也不佔背包格數
public sealed class InventoryService(
    ICharacterRepository characters,
    IInventoryRepository inventory,
    IEquipmentRepository equipment,
    IPetRepository pets,
    IJobProficiencyRepository proficiency,
    IBuffRepository buffs,
    IGameContent content,
    IClock clock,
    IRandomSourceFactory randomFactory,
    IUnitOfWork unitOfWork,
    AdventureService adventure,
    LevelUpProficiencyService levelUpProficiency)
{
    public async Task<InventoryView> GetAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        return await ViewAsync(character, cancellationToken);
    }

    public Task<InventoryView> EquipAsync(long accountId, long inventoryId, int? supplyQuantity, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var entry = FindInBag(state, inventoryId);
            var item = content.GetItem(entry.ItemId);
            if (item.Consumable == ConsumableKind.Supply)
            {
                await EquipSupplyAsync(character, state, entry, item, supplyQuantity ?? entry.Quantity, cancellationToken);
                return await ViewAsync(character, cancellationToken);
            }

            var levelBonuses = await proficiency.LoadLevelBonusesAsync(character.Id, content, cancellationToken);
            var reasons = EquipmentRules.CanEquip(character, content.GetJob(character.JobId), levelBonuses, state.Loadout, entry, content.FindItem);
            if (reasons.Count > 0)
            {
                throw new InputValidationException("無法裝備", reasons);
            }

            // 原本的裝備隨欄位改指向新裝備而回到背包；新裝備同時離開背包，該分類格數不變
            var slot = EquipmentRules.SlotOf(item.Category);
            await LockAsync(CapHealthPoints(character, levelBonuses, state.Loadout.With(slot, entry)), cancellationToken);
            await equipment.SetSlotAsync(character.Id, slot, entry.Id, null, cancellationToken);
            return await ViewAsync(character, cancellationToken);
        }, cancellationToken);

    public Task<InventoryView> UnequipAsync(long accountId, EquipmentSlot slot, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var equipped = state.Loadout.Equipped.GetValueOrDefault(slot)
                ?? throw new InputValidationException("這一欄沒有裝備", [ErrorCodes.SlotEmpty]);

            if (slot == EquipmentSlot.Supply)
            {
                var returned = TryReturn(state.Bag, equipped, state.Loadout.SupplyQuantity, character.BagExpansions);
                await LockAsync(character, cancellationToken);
                await equipment.SetSlotAsync(character.Id, slot, null, null, cancellationToken);
                await ApplyReturnAsync(character.Id, equipped, returned, cancellationToken);
            }
            else
            {
                // 裝備的列本來就在背包表裡，只要確認放得下，清空欄位即可
                TryReturn(state.Bag, equipped, 1, character.BagExpansions);
                var levelBonuses = await proficiency.LoadLevelBonusesAsync(character.Id, content, cancellationToken);
                await LockAsync(CapHealthPoints(character, levelBonuses, state.Loadout.Without(slot)), cancellationToken);
                await equipment.SetSlotAsync(character.Id, slot, null, null, cancellationToken);
            }

            return await ViewAsync(character, cancellationToken);
        }, cancellationToken);

    // 一筆交易：讀角色、背包（寵物蛋另讀寵物數）→ CanUse →（魔石寶箱先檢查最壞情況）→ Apply（擲骰）→ 開出的道具放進「扣掉這一個道具後」的背包，放不下 400 BAG_FULL、
    // 什麼都不寫 → 以版本鎖寫入角色 → 背包（扣道具、加結果）→ 寵物 → 熟練度 → 密藥。衝突時道具不動
    public Task<ItemUseResult> UseAsync(long accountId, long inventoryId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var entry = FindInBag(state, inventoryId);
            var item = content.GetItem(entry.ItemId);
            var petCount = item.Consumable == ConsumableKind.PetEgg ? (await pets.ListAsync(character.Id, cancellationToken)).Count : 0;
            // 熟練度與裝備相關的值只有經驗膠囊用得到，結算後才讀（見下方）
            var context = new UseContext(
                character, content.GetJob(character.JobId), petCount, content.AllItems, EggEncounters(item), Proficiency: 0, JobExperienceMultiplier: 1, MasterySkillName: null,
                (_, _) => EquipmentBonus.Zero);
            var reasons = ConsumableUse.CanUse(context, item);
            if (reasons.Count > 0)
            {
                throw new InputValidationException("這個道具不能使用", reasons);
            }

            // 膠囊、能力藥水、密藥不回溯：先以使用前的角色與密藥把經過的時間結算到現在（同改設定），
            // 推進的角色寫入就是交易裡第一個寫入（之前不能加寫入，否則模擬期間一直持有列鎖）；之後以結算後的角色與背包使用
            // 先結算的道具以結算用的時刻當作使用時刻：密藥從那一刻開始，結算後的下一場一定吃得到
            DateTimeOffset usedAt;
            AdvanceResult? settled = null;
            if (ConsumableUse.SettlesFirst(item.Consumable))
            {
                settled = await adventure.SettleAsync(accountId, cancellationToken);
                character = settled.Character;
                usedAt = settled.SettledAt;
                state = await LoadAsync(character.Id, cancellationToken);
                entry = FindInBag(state, inventoryId);
                context = context with { Character = character };
            }
            else
            {
                usedAt = clock.UtcNow;
            }

            // 經驗膠囊的升級給熟練度：用結算後的熟練度與使用時刻的倍率
            if (item.Consumable == ConsumableKind.ExperienceCapsule)
            {
                var proficiencyInputs = await levelUpProficiency.ReadAsync(character, usedAt, cancellationToken);
                var reached = await proficiency.ListAsync(character.Id, cancellationToken);
                context = context with
                {
                    Proficiency = proficiencyInputs.Proficiency, JobExperienceMultiplier = proficiencyInputs.JobExperienceMultiplier, MasterySkillName = proficiencyInputs.MasterySkillName,
                    EquipmentAt = EquipmentBonusLoader.BonusAt(reached, state.Loadout, content),
                };
            }

            // 魔石寶箱在擲骰前檢查最壞情況：放不下就拒絕，不揭露結果、不扣寶箱
            if (item.Consumable == ConsumableKind.StoneBox
                && !ConsumableUse.StoneBoxFits(context, item, InventoryRules.InCategory(state.Bag, ItemCategory.Stone, content.GetItem)))
            {
                throw BagFull();
            }

            var outcome = ConsumableUse.Apply(context, item, usedAt, randomFactory.Create());
            var granted = outcome.GrantedItemIds.Select(content.GetItem).ToList();
            AddResult? added = null;
            if (granted.Count > 0)
            {
                var bagAfterUse = InventoryRules.InCategory(InventoryRules.AfterConsuming(state.Bag, entry, 1), granted[0].Category, content.GetItem);
                added = InventoryRules.TryAddEach(bagAfterUse, granted, character.BagExpansions);
                if (added.Discarded > 0)
                {
                    throw BagFull();
                }
            }

            var updated = await characters.UpdateAsync(outcome.Character, cancellationToken);
            if (entry.Quantity > 1)
            {
                await inventory.UpdateQuantityAsync(updated.Id, entry.Id, entry.Quantity - 1, cancellationToken);
            }
            else
            {
                await inventory.RemoveAsync(updated.Id, entry.Id, cancellationToken);
            }

            if (added is not null)
            {
                foreach (var stacked in added.UpdatedEntries)
                {
                    await inventory.UpdateQuantityAsync(updated.Id, stacked.Id, stacked.Quantity, cancellationToken);
                }

                foreach (var created in added.NewEntries)
                {
                    await inventory.AddAsync(updated.Id, created, cancellationToken);
                }
            }

            var hatched = outcome.Pet?.ToPet();
            if (hatched is not null)
            {
                await pets.AddAsync(updated.Id, hatched, cancellationToken);
            }

            await levelUpProficiency.RecordAsync(updated, outcome.LevelUps, cancellationToken);

            if (outcome.Buff is { } buff)
            {
                await buffs.SaveAsync(updated.Id, buff, cancellationToken);
            }

            return new ItemUseResult(
                await ViewAsync(updated, cancellationToken), outcome.GrantedItemIds,
                hatched is null ? null : new HatchedPet(hatched, content.GetMonster(hatched.MonsterId).Rarity), outcome.LevelsGained,
                outcome.Buff is { } drunk ? BuffView.Of(drunk, content) : null, settled,
                levelUpProficiency.Report(context.Character, outcome.LevelUps, context.Proficiency));
        }, cancellationToken);

    // 用背包裡的一張擴充券擴充指定分類：以版本鎖寫入角色的擴充 → 扣一張券。拒絕時什麼都不寫
    public Task<InventoryView> ExpandAsync(long accountId, long inventoryId, ItemCategory category, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var state = await LoadAsync(character.Id, cancellationToken);
            var entry = FindInBag(state, inventoryId);
            var result = BagExpansion.Expand(character.BagExpansions, content.GetItem(entry.ItemId), category);
            if (result.Reasons.Count > 0)
            {
                throw new InputValidationException("這個道具不能擴充背包", result.Reasons);
            }

            var updated = await characters.UpdateAsync(character with { BagExpansions = result.Expansions }, cancellationToken);
            if (entry.Quantity > 1)
            {
                await inventory.UpdateQuantityAsync(updated.Id, entry.Id, entry.Quantity - 1, cancellationToken);
            }
            else
            {
                await inventory.RemoveAsync(updated.Id, entry.Id, cancellationToken);
            }

            return await ViewAsync(updated, cancellationToken);
        }, cancellationToken);

    // 從背包那一格分出 quantity 個放到補給欄（整格裝上時直接引用該列）；原本的補給品先算好能放回背包才動手
    private async Task EquipSupplyAsync(
        Character character, InventoryState state, InventoryEntry entry, ItemDefinition item, int quantity, CancellationToken cancellationToken)
    {
        if (quantity < 1 || quantity > InventoryRules.StackLimit || quantity > entry.Quantity)
        {
            throw new InputValidationException($"補給數量必須是 1～{InventoryRules.StackLimit}，且不超過持有數量", [ErrorCodes.InvalidQuantity]);
        }

        var left = entry with { Quantity = entry.Quantity - quantity };
        var bagAfterSplit = InventoryRules.AfterConsuming(state.Bag, entry, quantity);
        var previous = state.Loadout.Equipped.GetValueOrDefault(EquipmentSlot.Supply);
        (InventoryEntry Entry, AddResult Result)? returning = previous is null
            ? null
            : (previous, TryReturn(bagAfterSplit, previous, state.Loadout.SupplyQuantity, character.BagExpansions));
        await LockAsync(character, cancellationToken);
        if (returning is not null)
        {
            await equipment.SetSlotAsync(character.Id, EquipmentSlot.Supply, null, null, cancellationToken);
        }

        var supplyId = entry.Id;
        if (left.Quantity > 0)
        {
            await inventory.UpdateQuantityAsync(character.Id, entry.Id, left.Quantity, cancellationToken);
            supplyId = await inventory.AddAsync(character.Id, entry with { Id = 0, Quantity = quantity }, cancellationToken);
        }

        await equipment.SetSlotAsync(character.Id, EquipmentSlot.Supply, supplyId, quantity, cancellationToken);
        if (returning is { } back)
        {
            await ApplyReturnAsync(character.Id, back.Entry, back.Result, cancellationToken);
        }
    }

    // 卸下的道具要放回背包：同分類放不下就整筆拒絕（400 BAG_FULL），不丟棄
    private AddResult TryReturn(IReadOnlyList<InventoryEntry> bag, InventoryEntry equipped, int quantity, BagExpansions bagExpansions) =>
        Unequipping.TryReturn(bag, content.GetItem(equipped.ItemId), quantity, bagExpansions, content.GetItem) ?? throw BagFull();

    // 欄位必須先清空：裝備欄引用背包列，刪除仍被引用的列會撞外鍵
    private async Task ApplyReturnAsync(long characterId, InventoryEntry equipped, AddResult result, CancellationToken cancellationToken)
    {
        foreach (var updated in result.UpdatedEntries)
        {
            await inventory.UpdateQuantityAsync(characterId, updated.Id, updated.Quantity, cancellationToken);
        }

        foreach (var created in result.NewEntries)
        {
            await inventory.AddAsync(characterId, created, cancellationToken);
        }

        await inventory.RemoveAsync(characterId, equipped.Id, cancellationToken);
    }

    private Character CapHealthPoints(Character character, IReadOnlyList<JobBonus> levelBonuses, Loadout after) =>
        HealthPointsCap.After(character, levelBonuses, after, content);

    // 交易中第一個寫入：以版本鎖寫入角色（欄位不變、只遞增版本）鎖住角色列，
    // 同一角色的並行或重複請求排在後面，因版本不符收到 409
    private Task<Character> LockAsync(Character character, CancellationToken cancellationToken) =>
        characters.UpdateAsync(character, cancellationToken);

    private static InputValidationException BagFull() => new("背包已滿", [ErrorCodes.BagFull]);

    private Task<InventoryState> LoadAsync(long characterId, CancellationToken cancellationToken) =>
        BagReader.LoadAsync(inventory, equipment, characterId, cancellationToken);

    // 寵物蛋的地點遭遇列，照列的順序；全域清單（placeId 0）不算。其他道具用不到
    private IReadOnlyList<EggEncounter> EggEncounters(ItemDefinition item) =>
        item.EggPlaceId is { } placeId
            ? content.AllEncounters.Where(row => row.PlaceId == placeId)
                .Select(row => new EggEncounter(content.GetMonster(row.MonsterId), row.MinimumLevel, row.MaximumLevel)).ToList()
            : [];

    private static InventoryEntry FindInBag(InventoryState state, long inventoryId)
    {
        if (state.Loadout.Equipped.Values.Any(entry => entry.Id == inventoryId))
        {
            throw new InputValidationException("這件道具已經裝備中", [ErrorCodes.AlreadyEquipped]);
        }

        return state.Bag.FirstOrDefault(entry => entry.Id == inventoryId)
            ?? throw new InputValidationException("背包裡沒有這件道具", [ErrorCodes.ItemNotFound]);
    }

    private async Task<InventoryView> ViewAsync(Character character, CancellationToken cancellationToken)
    {
        var state = await LoadAsync(character.Id, cancellationToken);
        var contentOrder = content.AllItems.Select((item, index) => (item.Id, index)).ToDictionary(pair => pair.Id, pair => pair.index);
        var items = state.Bag.Select(entry => InventoryItem.From(entry, content, contentOrder)).ToList();
        var bag = Enum.GetValues<ItemCategory>()
            .Select(category => new BagCategory(
                category,
                InventoryRules.Capacity(category, character.BagExpansions),
                items.Where(item => item.Item.Category == category).ToList()))
            .ToList();
        var job = content.GetJob(character.JobId);
        var levelBonuses = await proficiency.LoadLevelBonusesAsync(character.Id, content, cancellationToken);
        var inactive = EquipmentBonusCalculator.InactiveSlots(character, job, levelBonuses, state.Loadout, content.FindItem);
        var equipped = state.Loadout.Equipped
            .OrderBy(pair => pair.Key)
            .Select(pair => new EquippedItem(
                pair.Key,
                InventoryItem.From(pair.Value, content, contentOrder),
                pair.Key == EquipmentSlot.Supply ? state.Loadout.SupplyQuantity : 1,
                !inactive.Contains(pair.Key)))
            .ToList();
        return new InventoryView(bag, equipped, EquipmentBonusCalculator.Sum(character, job, levelBonuses, state.Loadout, content.FindItem), job.Damage, job.CombatWeights, job.Bonuses, levelBonuses);
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
