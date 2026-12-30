using System.Text.Json.Nodes;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Infrastructure;

public class InventoryRepositoriesTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Protection_RoundTripsPerInstance()
    {
        var characterId = await CreateCharacterAsync();
        var first = await AddInventoryAsync(characterId, Plain("test-sword"));
        var second = await AddInventoryAsync(characterId, Plain("test-sword"));
        long favorite;
        await using (var context = database.CreateDbContext())
        {
            var pets = new PetRepository(context);
            favorite = await pets.AddAsync(characterId, TestPets.Create(), CancellationToken);
            await pets.AddAsync(characterId, TestPets.Create(carried: false), CancellationToken);
            await context.CharacterPets.Where(pet => pet.Id == favorite)
                .ExecuteUpdateAsync(update => update.SetProperty(pet => pet.IsLocked, true), CancellationToken);
            await context.CharacterInventories.Where(entry => entry.Id == first)
                .ExecuteUpdateAsync(update => update.SetProperty(entry => entry.IsLocked, true), CancellationToken);
        }

        await SetSlotAsync(characterId, EquipmentSlot.Weapon, first);
        Assert.Equivalent(new { Id = first, Locked = true }, (await GetLoadoutAsync(characterId)).Equipped[EquipmentSlot.Weapon]);
        await using (var context = database.CreateDbContext())
        {
            var pets = new PetRepository(context);
            var pet = (await pets.ListAsync(characterId, CancellationToken)).Single(pet => pet.Id == favorite);
            await pets.UpdateAsync(characterId, pet with { Name = "小白", Carried = false, Level = 2 }, CancellationToken);
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, first, 1, StatBonus.Zero, [new SocketedStone(1, "test-stone", StatBonus.Zero)], 1, CancellationToken);
        }

        await SetSlotAsync(characterId, EquipmentSlot.Weapon, second);
        Assert.Equivalent(new { Id = second, Locked = false }, (await GetLoadoutAsync(characterId)).Equipped[EquipmentSlot.Weapon]);
        await SetSlotAsync(characterId, EquipmentSlot.Weapon, null);
        var entries = await ListInventoryAsync(characterId);
        Assert.Equivalent(new { Id = first, Locked = true, RefineLevel = 1 }, entries[0]);
        Assert.Single(entries[0].Sockets);
        Assert.Equivalent(new { Id = second, Locked = false }, entries[1]);
        await using var reader = database.CreateDbContext();
        var saved = await new PetRepository(reader).ListAsync(characterId, CancellationToken);
        Assert.Equivalent(new { Id = favorite, Locked = true, Name = "小白", Level = 2, Carried = false }, saved[0]);
        Assert.Equivalent(new { Locked = false }, saved[1]);
    }

    private async Task<long> CreateCharacterAsync()
    {
        var now = DateTimeOffset.UtcNow;
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, CancellationToken);
        var character = await new CharacterRepository(context).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("背包"), 1, 1, now), CancellationToken);
        return character.Id;
    }

    private static InventoryEntry Plain(string itemId, int quantity = 1) =>
        new(0, itemId, quantity, 0, StatBonus.Zero, [], 0);

    private async Task<long> AddInventoryAsync(long characterId, InventoryEntry entry)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, entry, CancellationToken);
    }

    private async Task<IReadOnlyList<InventoryEntry>> ListInventoryAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new InventoryRepository(context, TestGameContent.Instance).ListAsync(characterId, CancellationToken);
    }

    private async Task<Loadout> GetLoadoutAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new EquipmentRepository(context, TestGameContent.Instance).GetAsync(characterId, CancellationToken);
    }

    private async Task SetSlotAsync(long characterId, EquipmentSlot slot, long? inventoryId)
    {
        await using var context = database.CreateDbContext();
        await new EquipmentRepository(context, TestGameContent.Instance).SetSlotAsync(characterId, slot, inventoryId, CancellationToken);
    }

    private async Task<string?> ReadRawColumnAsync(string column, long id)
    {
        await using var context = database.CreateDbContext();
        var query = column == "sockets"
            ? context.Database.SqlQueryRaw<string?>("SELECT sockets AS Value FROM character_inventory WHERE id = {0}", id)
            : context.Database.SqlQueryRaw<string?>("SELECT refine_bonus AS Value FROM character_inventory WHERE id = {0}", id);
        return Assert.Single(await query.ToListAsync(CancellationToken));
    }

    [Fact]
    public async Task Inventory_StoresEnhancementsAsCamelCaseJson()
    {
        var characterId = await CreateCharacterAsync();
        var entry = new InventoryEntry(
            0, "test-sword", 1, 1, new StatBonus(1, 0, 0, 0, 2, 0, 0, 0, MaxHealthPoints: 30),
            [new SocketedStone(1, "test-stone", StatBonus.Zero), new SocketedStone(2, "test-stone", StatBonus.Zero)], 2);

        var id = await AddInventoryAsync(characterId, entry);

        var sockets = await ReadRawColumnAsync("sockets", id);
        var refineBonus = await ReadRawColumnAsync("refine_bonus", id);
        Assert.Contains("\"stoneId\"", sockets);
        Assert.Contains("\"rolled\"", sockets);
        Assert.DoesNotContain("\"StoneId\"", sockets);
        Assert.Contains("\"hpMax\"", refineBonus);
        Assert.DoesNotContain("\"HpMax\"", refineBonus);
    }

    [Fact]
    public async Task Inventory_StoresNullWhenNoEnhancements()
    {
        var characterId = await CreateCharacterAsync();

        var id = await AddInventoryAsync(characterId, Plain("test-supply", 3));

        Assert.Null(await ReadRawColumnAsync("sockets", id));
        Assert.Null(await ReadRawColumnAsync("refine_bonus", id));
    }

    // 一格賣光、兩格部分，沒列到的不動；整批只讀一次、寫一次
    [Fact]
    public async Task Inventory_SetQuantities_UpdatesAndRemovesInOneSave()
    {
        var characterId = await CreateCharacterAsync();
        var supply = await AddInventoryAsync(characterId, Plain("test-supply", 30));
        var sword = await AddInventoryAsync(characterId, Plain("test-sword"));
        var ore = await AddInventoryAsync(characterId, Plain("test-ore", 7));
        var untouched = await AddInventoryAsync(characterId, Plain("test-ore", 5));
        await using var context = database.CreateDbContext();
        var saves = 0;
        context.SavedChanges += (_, _) => saves++;

        await new InventoryRepository(context, TestGameContent.Instance).SetQuantitiesAsync(
            characterId, new Dictionary<long, int> { [supply] = 20, [sword] = 0, [ore] = 3 }, CancellationToken);

        Assert.Equal(
            [(supply, 20), (ore, 3), (untouched, 5)],
            (await ListInventoryAsync(characterId)).Select(entry => (entry.Id, entry.Quantity)));
        Assert.Equal(1, saves);
    }

    // 有一格不是這個角色的：整批都不寫
    [Fact]
    public async Task Inventory_SetQuantities_RejectsAnotherCharactersItem()
    {
        var characterId = await CreateCharacterAsync();
        var other = await CreateCharacterAsync();
        var own = await AddInventoryAsync(characterId, Plain("test-supply", 30));
        var foreign = await AddInventoryAsync(other, Plain("test-supply", 9));
        await using var context = database.CreateDbContext();

        await Assert.ThrowsAsync<InvalidOperationException>(() => new InventoryRepository(context, TestGameContent.Instance).SetQuantitiesAsync(
            characterId, new Dictionary<long, int> { [own] = 1, [foreign] = 1 }, CancellationToken));

        Assert.Equal(30, Assert.Single(await ListInventoryAsync(characterId)).Quantity);
        Assert.Equal(9, Assert.Single(await ListInventoryAsync(other)).Quantity);
    }

    [Fact]
    public async Task Equipment_SetSlot_SwapsInventoryId()
    {
        var characterId = await CreateCharacterAsync();
        var first = await AddInventoryAsync(characterId, Plain("test-sword"));
        var second = await AddInventoryAsync(characterId, Plain("test-axe"));

        await SetSlotAsync(characterId, EquipmentSlot.Weapon, first);
        await SetSlotAsync(characterId, EquipmentSlot.Weapon, second);

        var loadout = await GetLoadoutAsync(characterId);
        Assert.Equal(second, loadout.Equipped[EquipmentSlot.Weapon].Id);
        await using var context = database.CreateDbContext();
        Assert.Equal(1, await context.CharacterEquipments.CountAsync(row => row.CharacterId == characterId, CancellationToken));
    }

    [Fact]
    public async Task Inventory_RoundTripsEnhancements()
    {
        var characterId = await CreateCharacterAsync();
        var refineBonus = new StatBonus(1, 0, 0, 0, 5, 0, 3, 0);
        var sockets = new[]
        {
            new SocketedStone(1, "test-stone", new StatBonus(0, 0, 0, 0, 4, 0, 0, 0)),
            new SocketedStone(2, "test-stone", new StatBonus(2, 0, 0, 0, 0, 0, 1, 0, 30)),
        };
        var entry = new InventoryEntry(0, "test-sword", 1, 3, refineBonus, sockets, 2);

        var id = await AddInventoryAsync(characterId, entry);

        var stored = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(id, stored.Id);
        Assert.Equal((entry.ItemId, entry.Quantity, entry.RefineLevel, entry.Holes), (stored.ItemId, stored.Quantity, stored.RefineLevel, stored.Holes));
        Assert.Equal(refineBonus, stored.RefineBonus);
        Assert.Equal(sockets, stored.Sockets);
    }

    [Fact]
    public async Task Inventory_PlainEntryRoundTripsAsEmptyEnhancements()
    {
        var characterId = await CreateCharacterAsync();

        await AddInventoryAsync(characterId, Plain("test-supply", 5));

        var stored = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(StatBonus.Zero, stored.RefineBonus);
        Assert.Empty(stored.Sockets);
        Assert.Equal(5, stored.Quantity);
    }

    [Fact]
    public async Task Inventory_UpdateEnhancementPersists()
    {
        var characterId = await CreateCharacterAsync();
        var id = await AddInventoryAsync(characterId, Plain("test-sword"));
        var bonus = new StatBonus(0, 0, 0, 0, 7, 0, 0, 0);
        var sockets = new[] { new SocketedStone(1, "test-stone", bonus) };

        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(characterId, id, 2, bonus, sockets, 1, CancellationToken);
        }

        var stored = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal((2, 1), (stored.RefineLevel, stored.Holes));
        Assert.Equal(bonus, stored.RefineBonus);
        Assert.Equal(sockets, stored.Sockets);
    }

    [Fact]
    public async Task Inventory_UpdateQuantityAndRemove()
    {
        var characterId = await CreateCharacterAsync();
        var id = await AddInventoryAsync(characterId, Plain("test-supply", 5));

        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateQuantityAsync(characterId, id, 9, CancellationToken);
        }

        Assert.Equal(9, Assert.Single(await ListInventoryAsync(characterId)).Quantity);

        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).RemoveAsync(characterId, id, CancellationToken);
        }

        Assert.Empty(await ListInventoryAsync(characterId));
    }

    [Fact]
    public async Task Inventory_RejectsEntryOfAnotherCharacter()
    {
        var owner = await CreateCharacterAsync();
        var other = await CreateCharacterAsync();
        var id = await AddInventoryAsync(owner, Plain("test-supply", 5));

        await using var context = database.CreateDbContext();
        var repository = new InventoryRepository(context, TestGameContent.Instance);
        await Assert.ThrowsAsync<InvalidOperationException>(() => repository.UpdateQuantityAsync(other, id, 1, CancellationToken));
        await Assert.ThrowsAsync<InvalidOperationException>(() => repository.RemoveAsync(other, id, CancellationToken));
        Assert.Equal(5, Assert.Single(await ListInventoryAsync(owner)).Quantity);
    }

    [Fact]
    public async Task Equipment_SetAndClearSlot()
    {
        var characterId = await CreateCharacterAsync();
        var weaponId = await AddInventoryAsync(characterId, Plain("test-sword"));
        var helmId = await AddInventoryAsync(characterId, Plain("test-helm"));

        await SetSlotAsync(characterId, EquipmentSlot.Weapon, weaponId);
        await SetSlotAsync(characterId, EquipmentSlot.Head, helmId);

        var loadout = await GetLoadoutAsync(characterId);
        Assert.Equal("test-sword", loadout.Equipped[EquipmentSlot.Weapon].ItemId);
        Assert.Equal(helmId, loadout.Equipped[EquipmentSlot.Head].Id);

        await SetSlotAsync(characterId, EquipmentSlot.Weapon, null);

        loadout = await GetLoadoutAsync(characterId);
        Assert.False(loadout.Equipped.ContainsKey(EquipmentSlot.Weapon));

        await SetSlotAsync(characterId, EquipmentSlot.Head, null);

        loadout = await GetLoadoutAsync(characterId);
        Assert.Empty(loadout.Equipped);
    }

    [Fact]
    public async Task Equipment_RejectsInventoryOfAnotherCharacter()
    {
        var owner = await CreateCharacterAsync();
        var other = await CreateCharacterAsync();
        var id = await AddInventoryAsync(owner, Plain("test-sword"));

        await Assert.ThrowsAsync<InvalidOperationException>(() => SetSlotAsync(other, EquipmentSlot.Weapon, id));

        Assert.Empty((await GetLoadoutAsync(other)).Equipped);
    }

    // 直接寫入資料庫，模擬內容檔移除了這個道具 id
    private async Task<long> InsertRawInventoryAsync(long characterId, string itemId, string? sockets = null)
    {
        await using var context = database.CreateDbContext();
        await context.Database.ExecuteSqlRawAsync(
            "INSERT INTO character_inventory (character_id, item_id, quantity, sockets, holes) VALUES ({0}, {1}, 1, IF({2} = '', NULL, CAST({2} AS JSON)), 1)",
            [characterId, itemId, sockets ?? ""], CancellationToken);
        return await context.CharacterInventories.Where(row => row.CharacterId == characterId).MaxAsync(row => row.Id, CancellationToken);
    }

    [Fact]
    public async Task List_SkipsRowsWhoseItemIsNotInContent()
    {
        var characterId = await CreateCharacterAsync();
        var sword = await AddInventoryAsync(characterId, Plain("test-sword"));
        var removed = await InsertRawInventoryAsync(characterId, "removed-item");
        await using (var context = database.CreateDbContext())
        {
            await context.Database.ExecuteSqlRawAsync(
                "INSERT INTO character_equipment (character_id, slot, inventory_id) VALUES ({0}, 'Weapon', {1})", [characterId, removed], CancellationToken);
        }

        Assert.Equal([sword], (await ListInventoryAsync(characterId)).Select(entry => entry.Id));
        Assert.Empty((await GetLoadoutAsync(characterId)).Equipped);
        await using (var context = database.CreateDbContext())
        {
            // 資料庫保留那幾列，內容加回來就恢復
            Assert.Equal(2, await context.CharacterInventories.CountAsync(row => row.CharacterId == characterId, CancellationToken));
        }
    }

    [Fact]
    public async Task List_DropsSocketsWithUnknownStone()
    {
        var characterId = await CreateCharacterAsync();
        const string sockets = """[{"hole": 1, "stoneId": "removed-stone", "rolled": {"at": 3}}, {"hole": 2, "stoneId": "test-stone", "rolled": {"at": 5}}]""";
        var id = await InsertRawInventoryAsync(characterId, "test-sword", sockets);
        await SetSlotAsync(characterId, EquipmentSlot.Weapon, id);

        var listed = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(["test-stone"], listed.Sockets.Select(socket => socket.StoneId));
        var equipped = (await GetLoadoutAsync(characterId)).Equipped[EquipmentSlot.Weapon];
        Assert.Equal(["test-stone"], equipped.Sockets.Select(socket => socket.StoneId));
    }

    private const string LegacyRefineBonus =
        "{\"str\":2,\"smart\":0,\"life\":0,\"vit\":0,\"agi\":0,\"au\":0,\"be\":0,\"at\":3,\"mat\":0,\"df\":0,\"mdf\":0,\"hpMax\":0}";

    private const string LegacySockets =
        "[{\"hole\":1,\"stoneId\":\"test-stone\",\"rolled\":{\"str\":0,\"smart\":0,\"life\":0,\"vit\":0,\"agi\":0,\"au\":0,\"be\":0,\"at\":5,\"mat\":0,\"df\":0,\"mdf\":0,\"hpMax\":30}}]";

    [Fact]
    public async Task EnhancementJson_ReadsStoredLegacyKeys()
    {
        var characterId = await CreateCharacterAsync();
        var id = await AddInventoryAsync(characterId, Plain("test-sword"));
        await using (var context = database.CreateDbContext())
        {
            await context.Database.ExecuteSqlRawAsync(
                "UPDATE character_inventory SET refine_bonus = {0}, sockets = {1} WHERE id = {2}",
                [LegacyRefineBonus, LegacySockets, id],
                CancellationToken);
        }

        var entry = Assert.Single(await ListInventoryAsync(characterId));

        Assert.Equal(new StatBonus(2, 0, 0, 0, 3, 0, 0, 0), entry.RefineBonus);
        var socket = Assert.Single(entry.Sockets);
        Assert.Equal(1, socket.Hole);
        Assert.Equal("test-stone", socket.StoneId);
        Assert.Equal(new StatBonus(0, 0, 0, 0, 5, 0, 0, 0, MaxHealthPoints: 30), socket.Rolled);
    }

    // 規格「Stored refine bonus with earlier keys」：生命 ×25 併入 HP 上限、體質併入物理護甲、信仰併入魔法護甲、魅力改叫精神
    private const string EarlierRefineBonus =
        "{\"str\":2,\"smart\":0,\"life\":2,\"vit\":3,\"agi\":0,\"au\":4,\"be\":5,\"at\":3,\"mat\":0,\"df\":1,\"mdf\":0,\"hpMax\":10}";

    private const string EarlierSockets =
        "[{\"hole\":1,\"stoneId\":\"test-stone\",\"rolled\":{\"str\":0,\"smart\":0,\"life\":1,\"vit\":0,\"agi\":0,\"au\":0,\"be\":2,\"at\":0,\"mat\":0,\"df\":0,\"mdf\":0,\"hpMax\":0}}]";

    private static readonly StatBonus ConvertedRefineBonus =
        StatBonus.Zero with { Strength = 2, Spirit = 4, Attack = 3, Defense = 4, MagicDefense = 5, MaxHealthPoints = 60 };

    private static readonly StatBonus ConvertedSocket = StatBonus.Zero with { MagicDefense = 2, MaxHealthPoints = 25 };

    private async Task<long> InsertEarlierEnhancementsAsync(long characterId)
    {
        var id = await AddInventoryAsync(characterId, Plain("test-sword"));
        await using var context = database.CreateDbContext();
        await context.Database.ExecuteSqlRawAsync(
            "UPDATE character_inventory SET refine_bonus = {0}, sockets = {1}, holes = 1 WHERE id = {2}",
            [EarlierRefineBonus, EarlierSockets, id],
            CancellationToken);
        return id;
    }

    [Fact]
    public async Task StoredBonus_WithEarlierKeys_ReadsBackConverted()
    {
        var characterId = await CreateCharacterAsync();
        await InsertEarlierEnhancementsAsync(characterId);

        var entry = Assert.Single(await ListInventoryAsync(characterId));

        Assert.Equal(ConvertedRefineBonus, entry.RefineBonus);
        Assert.Equal(ConvertedSocket, Assert.Single(entry.Sockets).Rolled);
    }

    // 穿甲是後來加的：舊資料沒有這個鍵時讀成 0，有值時寫入再讀回不變
    [Fact]
    public async Task StoredBonus_WithoutArmorPenetration_ReadsAsZero()
    {
        var characterId = await CreateCharacterAsync();
        await InsertEarlierEnhancementsAsync(characterId);
        var entry = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(0, entry.RefineBonus.ArmorPenetration);
        Assert.Equal(0, Assert.Single(entry.Sockets).Rolled.ArmorPenetration);

        var pierced = entry.RefineBonus with { ArmorPenetration = 7 };
        SocketedStone[] sockets = [entry.Sockets[0] with { Rolled = entry.Sockets[0].Rolled with { ArmorPenetration = 3 } }];
        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, entry.Id, entry.RefineLevel, pierced, sockets, entry.Holes, CancellationToken);
        }

        var stored = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(7, stored.RefineBonus.ArmorPenetration);
        Assert.Equal(3, Assert.Single(stored.Sockets).Rolled.ArmorPenetration);
    }

    // 八個戰鬥值是後來加的：舊資料讀成 0，有值時寫入再讀回不變
    [Fact]
    public async Task StoredBonus_CarriesTheBattleRatings()
    {
        var characterId = await CreateCharacterAsync();
        await InsertEarlierEnhancementsAsync(characterId);
        var entry = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(BattleRatings.Zero, entry.RefineBonus.Ratings);
        Assert.Equal(BattleRatings.Zero, Assert.Single(entry.Sockets).Rolled.Ratings);

        var refined = entry.RefineBonus with
        {
            Hit = 1, Evasion = 2, PhysicalCritical = 3, MagicCritical = 4,
            PhysicalCriticalResistance = 5, MagicCriticalResistance = 6, MagicResistance = 7, StatusResistance = 8,
        };
        SocketedStone[] sockets = [entry.Sockets[0] with { Rolled = entry.Sockets[0].Rolled with { StatusResistance = 25 } }];
        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, entry.Id, entry.RefineLevel, refined, sockets, entry.Holes, CancellationToken);
        }

        var stored = Assert.Single(await ListInventoryAsync(characterId));
        Assert.Equal(new BattleRatings(1, 2, 3, 4, 5, 6, 7, 8), stored.RefineBonus.Ratings);
        Assert.Equal(25, Assert.Single(stored.Sockets).Rolled.StatusResistance);
    }

    private static readonly string[] NewKeys = ["str", "smart", "agi", "spirit", "at", "mat", "df", "mdf", "hpMax"];

    private static string[] KeysOf(JsonNode? node) => [.. node!.AsObject().Select(pair => pair.Key).Order()];

    [Fact]
    public async Task StoredBonus_IsWrittenWithNewKeysOnly()
    {
        var characterId = await CreateCharacterAsync();
        var id = await InsertEarlierEnhancementsAsync(characterId);
        var entry = Assert.Single(await ListInventoryAsync(characterId));

        await using (var context = database.CreateDbContext())
        {
            await new InventoryRepository(context, TestGameContent.Instance).UpdateEnhancementAsync(
                characterId, entry.Id, entry.RefineLevel, entry.RefineBonus, entry.Sockets, entry.Holes, CancellationToken);
        }

        // MySQL 的 JSON 欄位會重排鍵與空白，比對解析後的內容
        var refineBonus = JsonNode.Parse(await ReadRawColumnAsync("refine_bonus", id) ?? "null");
        var rolled = JsonNode.Parse(await ReadRawColumnAsync("sockets", id) ?? "null")![0]!["rolled"];
        Assert.Equal(NewKeys.Order(), KeysOf(refineBonus));
        Assert.Equal(NewKeys.Order(), KeysOf(rolled));
        Assert.Equal(4, (int)refineBonus!["spirit"]!);
        Assert.Equal(60, (int)refineBonus["hpMax"]!);
        Assert.Equal(ConvertedRefineBonus, Assert.Single(await ListInventoryAsync(characterId)).RefineBonus);
    }
}
