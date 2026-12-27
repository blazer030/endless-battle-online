using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Equipment;

public class EquipmentBonusTests
{
    // 這裡的裝備都沒有需求，全部有效
    private static readonly Character Wearer = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with { JobId = TestJobs.Warrior.Id };

    private static readonly Dictionary<string, ItemDefinition> Items = new[]
    {
        TestItems.Equipment("sword", bonus: StatBonus.Zero with { Attack = 20 }),
        TestItems.Equipment("helm", ItemCategory.Head, bonus: StatBonus.Zero with { Defense = 2 }),
        FixedStone(StatBonus.Zero with { MaxHealthPoints = 50 }),
        TestItems.Equipment("ring", ItemCategory.Accessory, bonus: StatBonus.Zero with { Strength = 2 }),
        // 補給欄的道具不計加成：故意給它能力，證明被排除
        TestItems.Consumable("supply") with { Bonus = StatBonus.Zero with { Strength = 99, Attack = 99 } },
    }.ToDictionary(item => item.Id);

    // 武器本體 at 20 + 精鍊 at 8 = 28；戒指 str +2 → 有效 str 14 → at 28 + 14 = 42；
    // 頭盔鑲嵌的魔石 hpMax +50 → hpMax 12×25+50+50 = 400；df 2 + vit 10 = 12
    [Fact]
    public void Stats_IncludeEquipmentAndStones()
    {
        var loadout = new Loadout(new Dictionary<EquipmentSlot, InventoryEntry>
        {
            [EquipmentSlot.Weapon] = TestItems.Entry(1, "sword") with { RefineLevel = 2, RefineBonus = StatBonus.Zero with { Attack = 8 } },
            [EquipmentSlot.Head] = TestItems.Entry(2, "helm") with
            {
                Holes = 1,
                Sockets = [new SocketedStone(1, "stone", StatBonus.Zero with { MaxHealthPoints = 50 })],
            },
            [EquipmentSlot.Accessory] = TestItems.Entry(3, "ring"),
            [EquipmentSlot.Supply] = TestItems.Entry(4, "supply", 10),
        }, SupplyQuantity: 10);

        var bonus = EquipmentBonusCalculator.Sum(Wearer, TestJobs.Warrior, [], loadout, id => Items[id]);

        Assert.Equal(StatBonus.Zero with { Attack = 28, Strength = 2, Defense = 2, MaxHealthPoints = 50 }, bonus.Total);
        var derived = DerivedStats.From(TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch), TestJobs.Warrior, [], bonus);
        Assert.Equal((2, 400), (derived.PhysicalArmor, derived.MaxHealthPoints));
    }

    // 穿甲：本體 10＋精鍊 5＋魔石 3
    [Fact]
    public void EquipmentBonus_SumsArmorPenetration()
    {
        var items = new[]
        {
            TestItems.Equipment("piercer", bonus: StatBonus.Zero with { ArmorPenetration = 10 }),
            FixedStone(StatBonus.Zero with { ArmorPenetration = 3 }),
        }.ToDictionary(item => item.Id);
        var loadout = new Loadout(new Dictionary<EquipmentSlot, InventoryEntry>
        {
            [EquipmentSlot.Weapon] = TestItems.Entry(1, "piercer") with
            {
                RefineLevel = 1,
                RefineBonus = StatBonus.Zero with { ArmorPenetration = 5 },
                Holes = 1,
                Sockets = [new SocketedStone(1, "stone", StatBonus.Zero with { ArmorPenetration = 3 })],
            },
        }, SupplyQuantity: 0);

        Assert.Equal(18, EquipmentBonusCalculator.Sum(Wearer, TestJobs.Warrior, [], loadout, id => items[id]).Total.ArmorPenetration);
    }

    // 規格 forge「A stone changed after socketing」：鑲的時候 +10，內容改成 +25 後算出 25
    [Fact]
    public void A_fixed_stone_follows_the_content()
    {
        var stone = FixedStone(StatBonus.Zero with { Attack = 25 });

        Assert.Equal(StatBonus.Zero with { Attack = 25 }, BonusOfSocketed(StatBonus.Zero with { Attack = 10 }, stone));
    }

    // 規格 forge「A random stone keeps its roll」：內容的範圍改了也不變
    [Fact]
    public void A_random_stone_keeps_its_roll()
    {
        var stone = TestItems.Item("stone", ItemCategory.Stone) with
        {
            Stone = new StoneSpec(true, StatBonus.Zero, StatBonus.Zero with { Strength = 40 }, StatBonus.Zero with { Strength = 50 }),
        };

        Assert.Equal(StatBonus.Zero with { Strength = 31 }, BonusOfSocketed(StatBonus.Zero with { Strength = 31 }, stone));
    }

    // 規格 forge「A stone missing from the content」
    [Fact]
    public void A_stone_missing_from_the_content_adds_nothing()
    {
        Assert.Equal(StatBonus.Zero, BonusOfSocketed(StatBonus.Zero with { Attack = 10 }, stone: null));
    }

    private static ItemDefinition FixedStone(StatBonus bonus) =>
        TestItems.Item("stone", ItemCategory.Stone) with { Stone = new StoneSpec(false, bonus, null, null) };

    // 沒有加成的裝備鑲一顆 id 是 stone 的魔石；鑲嵌當下存下來的是 stored，內容現在的定義是 stone
    private static StatBonus BonusOfSocketed(StatBonus stored, ItemDefinition? stone)
    {
        var loadout = new Loadout(new Dictionary<EquipmentSlot, InventoryEntry>
        {
            [EquipmentSlot.Weapon] = TestItems.Entry(1, "blade") with { Holes = 1, Sockets = [new SocketedStone(1, "stone", stored)] },
        }, SupplyQuantity: 0);
        return EquipmentBonusCalculator.Sum(Wearer, TestJobs.Warrior, [], loadout, id => id == "stone" ? stone : TestItems.Equipment("blade")).Total;
    }

    [Fact]
    public void Sum_EmptyLoadoutIsZero()
    {
        Assert.Equal(EquipmentBonus.Zero, EquipmentBonusCalculator.Sum(Wearer, TestJobs.Warrior, [], new Loadout(new Dictionary<EquipmentSlot, InventoryEntry>(), 0), id => Items[id]));
    }
}
