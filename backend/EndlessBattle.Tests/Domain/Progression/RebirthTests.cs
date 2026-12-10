using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Progression;

// 規格 rebirth「Rebirth resets level and experience and refills HP and SP」「Rebirth changes nothing else」
public class RebirthTests
{
    private static readonly Character Warrior = RebirthRulesTests.Level180Warrior with { JobId = TestJobs.Warrior.Id };

    private static readonly Loadout Nothing = new(new Dictionary<EquipmentSlot, InventoryEntry>(), SupplyQuantity: 0);

    // 結算時刻預設是角色的 LastSettledAt（沒有還在等的時間）
    private static RebirthResult Apply(
        Character character, Loadout? loadout = null, Dictionary<string, ItemDefinition>? items = null, DateTimeOffset? settledAt = null) =>
        Rebirth.Apply(character, settledAt ?? character.LastSettledAt, TestJobs.Warrior, [], loadout ?? Nothing, id => items![id]);

    // Lv 180、經驗 12,345 → Lv 1、經驗 0、下一級經驗同新角色
    [Fact]
    public void Apply_ResetsLevelAndExperience()
    {
        var reborn = Apply(Warrior with { Experience = 12_345 }).Character;

        Assert.Equal((1, 0L, CharacterFactory.StartingNextLevelExperience), (reborn.Level, reborn.Experience, reborn.NextLevelExperience));
    }

    // 「Round growth is cleared and the count goes up」：沒轉生過的角色轉生後六項本輪成長都是 0、次數 1；
    // 能力與基礎上限是 level 180 warrior 表的「After」，回傳的比例與六項同預覽
    [Fact]
    public void Apply_ClearsRoundGrowthAndCounts()
    {
        var result = Apply(Warrior);

        Assert.Equal((RoundGrowth.Zero, 1), (result.Character.RoundGrowth, result.Character.RebirthCount));
        Assert.Equal(
            (new BaseStats(73, 27, 35, 44), 1138, 695),
            (result.Character.Base, result.Character.BaseMaxHealthPoints, result.Character.BaseMaxManaPoints));
        var preview = RebirthRules.Preview(Warrior);
        Assert.Equal(preview.RetainPercent, result.RetainPercent);
        Assert.Equal(preview.Abilities, result.Abilities);
    }

    // 「Earlier retained amounts are not discounted again」：轉生後力量 73，再升到 Lv 100、本輪成長力量 100 → 73 全留＋5 ＝ 78
    [Fact]
    public void Apply_SecondRoundKeepsEarlierRetainedInFull()
    {
        var secondRound = Warrior with
        {
            Level = 100,
            Base = Warrior.Base with { Strength = 173 },
            RoundGrowth = Warrior.RoundGrowth with { Stats = Warrior.RoundGrowth.Stats with { Strength = 100 } },
            RebirthCount = 1,
        };

        var reborn = Apply(secondRound).Character;

        Assert.Equal((78, 2), (reborn.Base.Strength, reborn.RebirthCount));
    }

    // 「Potion stats are kept in full」：Lv 100、力量 115，其中 100 是本輪成長、5 是藥水 → 10＋5＋5 ＝ 20
    [Fact]
    public void Apply_PotionStatsKeptInFull()
    {
        var drank = Warrior with
        {
            Level = 100,
            Base = Warrior.Base with { Strength = 115 },
            RoundGrowth = Warrior.RoundGrowth with { Stats = Warrior.RoundGrowth.Stats with { Strength = 100 } },
        };

        Assert.Equal(20, Apply(drank).Character.Base.Strength);
    }

    // 「HP and SP are full afterwards」「Equipment HP counts only while active」：HP 10、SP 0；
    // 轉生後基礎上限 1138／695，身體甲（力量 50）仍生效 +200，靴子（力量 127）轉生後力量 73 失效、+100 不算 → HP 1338、SP 695
    [Fact]
    public void Apply_RefillsHealthWithActiveEquipmentOnly()
    {
        var items = new[]
        {
            TestItems.Equipment("armour", ItemCategory.Body, bonus: StatBonus.Zero with { MaxHealthPoints = 200 }, requires: new EquipmentRequirement(Strength: 50, 0, 0, 0)),
            TestItems.Equipment("boots", ItemCategory.Foot, bonus: StatBonus.Zero with { MaxHealthPoints = 100 }, requires: new EquipmentRequirement(Strength: 127, 0, 0, 0)),
        }.ToDictionary(item => item.Id);
        var loadout = new Loadout(
            new Dictionary<EquipmentSlot, InventoryEntry> { [EquipmentSlot.Body] = TestItems.Entry(1, "armour"), [EquipmentSlot.Foot] = TestItems.Entry(2, "boots") },
            SupplyQuantity: 0);

        var bare = Apply(Warrior with { HealthPoints = 10, ManaPoints = 0 }).Character;
        var dressed = Apply(Warrior with { HealthPoints = 10, ManaPoints = 0 }, loadout, items).Character;

        Assert.Equal((1138, 695), (bare.HealthPoints, bare.ManaPoints));
        Assert.Equal((1338, 695), (dressed.HealthPoints, dressed.ManaPoints));
    }

    // 「Rebirth changes nothing else」：職業、金錢、地點、子地點、冒險設定、背包擴充、結算時間都不變——整個角色只差規格列的那些欄位
    [Fact]
    public void Apply_LeavesJobMoneyAndPlace()
    {
        var character = Warrior with
        {
            Money = 50_000,
            PlaceId = 12,
            SubPlace = 2,
            LastSettledAt = new DateTimeOffset(2026, 12, 10, 1, 2, 3, TimeSpan.Zero),
            Settings = new AdventureSettings(40, 30, 20, 10, 5),
        };

        var reborn = Apply(character).Character;

        Assert.Equal(
            character with
            {
                Level = 1,
                Experience = 0,
                NextLevelExperience = CharacterFactory.StartingNextLevelExperience,
                Base = new BaseStats(73, 27, 35, 44),
                BaseMaxHealthPoints = 1138,
                BaseMaxManaPoints = 695,
                HealthPoints = 1138,
                ManaPoints = 695,
                RoundGrowth = RoundGrowth.Zero,
                RebirthCount = 1,
            },
            reborn);
    }

    // 規格 rebirth「Level 99 is rejected」：原因 LEVEL_TOO_LOW
    [Fact]
    public void Apply_BelowLevel100_Throws()
    {
        var exception = Assert.Throws<RebirthException>(() => Apply(Warrior with { Level = 99 }));

        Assert.Equal(ErrorCodes.LevelTooLow, exception.Reason);
    }
}
