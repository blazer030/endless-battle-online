using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Equipment;

// 規格「Equipment that fails its requirements stays equipped but inactive」
public class EquipmentActivityTests
{
    private static readonly Dictionary<string, ItemDefinition> Items = new[]
    {
        TestItems.Equipment("gloves", ItemCategory.Hand, bonus: StatBonus.Zero with { Strength = 3 }),
        TestItems.Equipment("ring", ItemCategory.Accessory, bonus: StatBonus.Zero with { Agility = 5 }, requires: new EquipmentRequirement(Strength: 30, 0, 0, 0)),
        TestItems.Equipment("boots", ItemCategory.Foot, bonus: StatBonus.Zero with { Defense = 20 }, requires: new EquipmentRequirement(0, 0, Agility: 50, 0)),
        TestItems.Equipment("armor", ItemCategory.Body, bonus: StatBonus.Zero with { MaxHealthPoints = 100 }, requires: new EquipmentRequirement(Strength: 30, 0, 0, 0)),
    }.ToDictionary(item => item.Id);

    // 裸點力量 28、敏捷 48
    private static readonly Character Wearer = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with
    {
        Base = new BaseStats(Strength: 28, Intelligence: 10, Agility: 48, Spirit: 10),
        JobId = TestJobs.Warrior.Id,
    };

    private static readonly JobDefinition Weakened = TestJobs.Warrior with
    {
        Id = "weakened",
        Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, -10)],
    };

    private static Loadout Wearing(params (EquipmentSlot Slot, string ItemId)[] items) =>
        new(items.Select((item, index) => (item.Slot, Entry: TestItems.Entry(index + 1, item.ItemId)))
            .ToDictionary(pair => pair.Slot, pair => pair.Entry), SupplyQuantity: 0);

    private static readonly Loadout GlovesRingBoots =
        Wearing((EquipmentSlot.Hand, "gloves"), (EquipmentSlot.Accessory, "ring"), (EquipmentSlot.Foot, "boots"));

    private static DerivedStats Derive(Character character, JobDefinition job, Loadout loadout) =>
        DerivedStats.From(character, job, [], EquipmentBonusCalculator.Sum(character, job, [], loadout, id => Items[id]));

    // Example「before the job change all three are active」：力量 28＋3＝31、敏捷 48＋5＝53、物理護甲 20
    [Fact]
    public void Activity_AllActiveBeforeTheJobChange()
    {
        var derived = Derive(Wearer, TestJobs.Warrior, GlovesRingBoots);

        Assert.Empty(EquipmentBonusCalculator.InactiveSlots(Wearer, TestJobs.Warrior, [], GlovesRingBoots, id => Items[id]));
        Assert.Equal((31, 53, 20), (derived.Stats.Strength, derived.Stats.Agility, derived.PhysicalArmor));
    }

    // Example「a job change makes one item inactive, which makes another inactive」：
    // 不算戒指自己時力量 31×0.9＝27.9 → 28 < 30，戒指失效；少了戒指敏捷 48 < 50，靴子失效；手套沒有需求仍有效；物理護甲 0、三件都還在身上
    [Fact]
    public void Activity_AJobChangeMakesItemsInactiveInAChain()
    {
        var character = Wearer with { JobId = Weakened.Id };

        var inactive = EquipmentBonusCalculator.InactiveSlots(character, Weakened, [], GlovesRingBoots, id => Items[id]);
        var derived = Derive(character, Weakened, GlovesRingBoots);

        Assert.Equal([EquipmentSlot.Foot, EquipmentSlot.Accessory], inactive.Order());
        Assert.Equal(0, derived.PhysicalArmor);
        Assert.Equal(3, GlovesRingBoots.Equipped.Count);
    }

    // Scenario「Recovery without re-equipping」：轉回原本的職業，靴子與戒指自動恢復
    [Fact]
    public void Activity_RecoversWithoutReequipping()
    {
        var weakened = Wearer with { JobId = Weakened.Id };
        Assert.NotEmpty(EquipmentBonusCalculator.InactiveSlots(weakened, Weakened, [], GlovesRingBoots, id => Items[id]));

        var back = weakened with { JobId = TestJobs.Warrior.Id };

        Assert.Empty(EquipmentBonusCalculator.InactiveSlots(back, TestJobs.Warrior, [], GlovesRingBoots, id => Items[id]));
        Assert.Equal(20, Derive(back, TestJobs.Warrior, GlovesRingBoots).PhysicalArmor);
    }

    // 結果跟穿上的順序無關：同一組裝備換個順序放進欄位，失效的是同樣幾件
    [Fact]
    public void Activity_DoesNotDependOnTheEquippingOrder()
    {
        var character = Wearer with { JobId = Weakened.Id };
        var reversed = Wearing((EquipmentSlot.Foot, "boots"), (EquipmentSlot.Accessory, "ring"), (EquipmentSlot.Hand, "gloves"));

        Assert.Equal(
            EquipmentBonusCalculator.InactiveSlots(character, Weakened, [], GlovesRingBoots, id => Items[id]).Order(),
            EquipmentBonusCalculator.InactiveSlots(character, Weakened, [], reversed, id => Items[id]).Order());
    }

    // 規格 character-stats 的 Example「an inactive item gives no maximum HP」：基礎 HP 上限 900、需求力量 30 的鎧甲（HP 上限 100）不合格
    [Fact]
    public void Activity_AnInactiveItemGivesNoMaximumHealthPoints()
    {
        var character = Wearer with { BaseMaxHealthPoints = 900 };

        var derived = Derive(character, TestJobs.Warrior, Wearing((EquipmentSlot.Body, "armor")));

        Assert.Equal(900, derived.MaxHealthPoints);
    }

    // 規格 Scenario「Swapping away the item that carried a requirement」：靴子靠戒指的敏捷 +5 才達標；
    // 換上沒有敏捷的另一個戒指可以穿，換完靴子失效
    [Fact]
    public void Equip_SwappingAwayTheItemThatCarriedARequirement()
    {
        var items = new Dictionary<string, ItemDefinition>(Items) { ["plain-ring"] = TestItems.Equipment("plain-ring", ItemCategory.Accessory) };
        var character = Wearer with { Base = Wearer.Base with { Strength = 30 } };
        var loadout = Wearing((EquipmentSlot.Accessory, "ring"), (EquipmentSlot.Foot, "boots"));
        var plainRing = TestItems.Entry(9, "plain-ring");

        var reasons = EquipmentRules.CanEquip(character, TestJobs.Warrior, [], loadout, plainRing, id => items[id]);
        var after = EquipmentBonusCalculator.InactiveSlots(character, TestJobs.Warrior, [], loadout.With(EquipmentSlot.Accessory, plainRing), id => items[id]);

        Assert.Empty(reasons);
        Assert.Equal([EquipmentSlot.Foot], after);
    }

    // 規格 Example「the check ignores the replaced item」：裸點力量 46、穿著力量 +5 的劍；換上需求力量 50 的劍時舊劍離開欄位，不算進需求
    [Fact]
    public void Equip_TheCheckIgnoresTheReplacedItem()
    {
        var items = new Dictionary<string, ItemDefinition>(Items)
        {
            ["strong-sword"] = TestItems.Equipment("strong-sword", bonus: StatBonus.Zero with { Strength = 5 }),
            ["great-sword"] = TestItems.Equipment("great-sword", requires: new EquipmentRequirement(Strength: 50, 0, 0, 0)),
        };
        var character = Wearer with { Base = Wearer.Base with { Strength = 46 } };

        var reasons = EquipmentRules.CanEquip(
            character, TestJobs.Warrior, [], Wearing((EquipmentSlot.Weapon, "strong-sword")), TestItems.Entry(9, "great-sword"), id => items[id]);

        Assert.Equal(["STAT_TOO_LOW:strength"], reasons);
    }

    // 職業限制不符的裝備也失效
    [Fact]
    public void Activity_AnItemOfAnotherJobIsInactive()
    {
        var items = new Dictionary<string, ItemDefinition>(Items)
        {
            ["staff"] = TestItems.Equipment("staff", bonus: StatBonus.Zero with { Attack = 30 }, jobId: "mage"),
        };

        var bonus = EquipmentBonusCalculator.Sum(Wearer, TestJobs.Warrior, [], Wearing((EquipmentSlot.Weapon, "staff")), id => items[id]);

        Assert.Equal(0, bonus.Total.Attack);
    }

    // 規格 Scenario「An inactive weapon's skill does not activate」：附帶技能（發動率 100）的劍需求力量 30；
    // 裸點力量 28 時劍失效、沒有武器技能，力量 30 時恢復
    [Fact]
    public void Activity_AnInactiveWeaponCarriesNoWeaponSkill()
    {
        var blade = TestItems.Equipment("burst-blade", requires: new EquipmentRequirement(Strength: 30, 0, 0, 0)) with
        {
            WeaponSkill = new WeaponSkillSpec("burst", 2, 100),
        };
        var items = new Dictionary<string, ItemDefinition>(Items) { [blade.Id] = blade };
        var loadout = Wearing((EquipmentSlot.Weapon, "burst-blade"));
        var strong = Wearer with { Base = Wearer.Base with { Strength = 30 } };

        Assert.Null(EquipmentBonusCalculator.ActiveWeaponSkill(Wearer, TestJobs.Warrior, [], loadout, id => items[id]));
        Assert.Equal(blade.WeaponSkill, EquipmentBonusCalculator.ActiveWeaponSkill(strong, TestJobs.Warrior, [], loadout, id => items[id]));
    }
}
