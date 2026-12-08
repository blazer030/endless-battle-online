using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Equipment;

// 戰士 Base (12,12,12,10,12,10,10)
public class EquipmentRulesTests
{
    private static readonly EndlessBattle.Domain.Characters.Character Warrior =
        TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

    // 需求比補正後的能力，算進其他有效裝備：裸點力量 12 < 60、敏捷 12 < 13，精神 10 = 10 合格；其他裝備給力量 +50 後力量 62 合格
    [Fact]
    public void Equip_RequirementsCountOtherEquipment()
    {
        var heavy = TestItems.Equipment("heavy", requires: new EquipmentRequirement(Strength: 60, Intelligence: 0, Agility: 13, Spirit: 10));

        Assert.Equal(["STAT_TOO_LOW:strength", "STAT_TOO_LOW:agility"], EquipmentRules.CanEquip(Warrior, [], [], StatBonus.Zero, heavy));
        Assert.Equal(["STAT_TOO_LOW:agility"], EquipmentRules.CanEquip(Warrior, [], [], StatBonus.Zero with { Strength = 50 }, heavy));
    }

    // 規格 Scenario「Other equipment helps meet a requirement」：裸點敏捷 48＋有效戒指敏捷 5 → 需求敏捷 50 的靴子可以穿
    [Fact]
    public void Equip_OtherEquipmentHelpsMeetARequirement()
    {
        var character = Warrior with { Base = Warrior.Base with { Agility = 48 } };
        var boots = TestItems.Equipment("boots", ItemCategory.Foot, requires: new EquipmentRequirement(0, 0, Agility: 50, 0));

        Assert.Empty(EquipmentRules.CanEquip(character, [], [], StatBonus.Zero with { Agility = 5 }, boots));
    }

    // 規格 Example「an item does not help itself」：裸點力量 47，需求力量 50、自己加力量 5 的劍不能穿
    [Fact]
    public void Equip_AnItemDoesNotHelpItself()
    {
        var character = Warrior with { Base = Warrior.Base with { Strength = 47 } };
        var sword = TestItems.Equipment("sword", requires: new EquipmentRequirement(Strength: 50, 0, 0, 0), bonus: StatBonus.Zero with { Strength = 5 });

        Assert.Equal(["STAT_TOO_LOW:strength"], EquipmentRules.CanEquip(character, [], [], StatBonus.Zero, sword));
    }

    // 規格 Example「a job bonus lets a character meet a requirement」：裸點力量 46，力量 +10% 時 50.6 → 51 合格，沒有補正時不合格
    [Fact]
    public void Equip_AJobBonusLetsACharacterMeetARequirement()
    {
        var character = Warrior with { Base = Warrior.Base with { Strength = 46 } };
        var axe = TestItems.Equipment("axe", requires: new EquipmentRequirement(Strength: 50, 0, 0, 0));

        Assert.Empty(EquipmentRules.CanEquip(character, [new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 10)], [], StatBonus.Zero, axe));
        Assert.Equal(["STAT_TOO_LOW:strength"], EquipmentRules.CanEquip(character, [], [], StatBonus.Zero, axe));
    }

    [Fact]
    public void Equip_JobMismatch()
    {
        Assert.Equal(["JOB_MISMATCH"], EquipmentRules.CanEquip(Warrior, [], [], StatBonus.Zero, TestItems.Equipment("staff", jobId: "mage")));
    }

    [Fact]
    public void Equip_AllowsAnyJobWhenNull()
    {
        Assert.Empty(EquipmentRules.CanEquip(Warrior, [], [], StatBonus.Zero, TestItems.Equipment("sword", requires: new EquipmentRequirement(12, 12, 12, 10))));
        Assert.Empty(EquipmentRules.CanEquip(Warrior, [], [], StatBonus.Zero, TestItems.Equipment("axe", jobId: "warrior")));
    }

    [Fact]
    public void Equip_RejectsNonEquipment()
    {
        Assert.Equal(["NOT_EQUIPMENT"], EquipmentRules.CanEquip(Warrior, [], [], StatBonus.Zero, TestItems.Consumable("supply")));
    }

    [Theory]
    [InlineData(ItemCategory.Weapon, EquipmentSlot.Weapon)]
    [InlineData(ItemCategory.Head, EquipmentSlot.Head)]
    [InlineData(ItemCategory.Body, EquipmentSlot.Body)]
    [InlineData(ItemCategory.Hand, EquipmentSlot.Hand)]
    [InlineData(ItemCategory.Foot, EquipmentSlot.Foot)]
    [InlineData(ItemCategory.Accessory, EquipmentSlot.Accessory)]
    public void SlotOf_MapsEquipmentCategories(ItemCategory category, EquipmentSlot slot)
    {
        Assert.Equal(slot, EquipmentRules.SlotOf(category));
    }
}
