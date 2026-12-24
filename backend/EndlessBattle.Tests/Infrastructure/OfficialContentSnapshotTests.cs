using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

// 內容檔改鍵名、改列舉值時數值不能變：數字照抄改名前的 backend/content，改名後同一條測試不改斷言仍要通過
public class OfficialContentSnapshotTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    [Fact]
    public void OfficialContent_DefinitionsSnapshot()
    {
        Assert.Equal(
            // 怪物與任務各少 10、27：移除的任務與它們的任務怪（規格 missions「The official missions grant no skill for now」，與沒有捕捉之後移除的 268、341）；
            // 中央大陸怪物重做再移出 42 個任務與 8 隻任務怪、加了 43 隻新怪、移除 84 隻舊怪（規格 central-continent-monsters）；
            // 魔法王國怪物重做移出全部任務、88 隻任務怪與 23 個帶任務前置的配方（規格 magic-kingdom-monsters）；
            // 職業 14：原版 12 個加上元素劍士（規格 tier-two-elemental-swordsman）與咒術師（規格 tier-two-hexer-skills）；
            // 原版匯入的技能 75：舊的施毒（skill-434）在 tier-two-hexer 移除
            (451 - 8 + 43 - 84 - 88 + 20 - 30, 14, 75, 3112, 193 - 23, 0, 5, 142, 5, 21, 6),
            (Content.AllMonsters.Count, Content.AllJobs.Count, CustomContent.ImportedSkills(Content).Count(), Content.AllItems.Count, Content.AllRecipes.Count,
                Content.AllMissions.Count, Content.AllMercenaries.Count, Content.HonourShop.Count, Content.AllAreas.Count, Content.AllPlaces.Count,
                Content.Inn.Rooms.Count));

        var warrior = Content.GetJob("job-6");
        Assert.Equal(BaseStat.Strength, warrior.MainStat);
        Assert.Equal(
            new JobGrowth(new StatRange(2, 3), new StatRange(0, 1), new StatRange(1, 1), new StatRange(1, 1), new StatRange(40, 60), new StatRange(2, 4)),
            warrior.Growth);
        Assert.Equal(new JobStartingValues(350, 60), warrior.Starting);

        var dragon = Content.GetMonster("monster-10");
        Assert.Equal(
            ("腐蝕龍", 1647, 850, 293, 258, 180, 190, 130, 224, 2, 0, 128, 160, 79),
            (dragon.Name, dragon.HealthPoints, dragon.ManaPoints, dragon.Attack, dragon.MagicAttack, dragon.Defense, dragon.MagicDefense,
                dragon.Agility, dragon.Spirit, dragon.Element, dragon.Meet, dragon.Strength, dragon.Intelligence, dragon.Money));
        Assert.Equal([new DropEntry("item-475", 621)], dragon.Drops);

        var hammer = Content.GetItem("item-18");
        Assert.Equal(new StatBonus(5, 15, 0, 13, 165, 0, 39, 0), hammer.Bonus);
        Assert.Equal(new EquipmentRequirement(161, 0, 0, 0), hammer.Requires);
        Assert.Equal((1, 4), (hammer.Holes, hammer.RefineMax));

        var ribbon = Content.GetItem("item-118");
        Assert.Equal(new StatBonus(31, 0, 0, 15, 20, 20, 165, 193, 400), ribbon.Bonus);

        Assert.Equal(
            new RefineStoneSpec(1, 8, new StatRange(2, 3), null, null, new StatRange(2, 3), null, null, null, null),
            Content.GetItem("item-1933").Refine);
        Assert.Equal(
            new RefineStoneSpec(1, 12, null, null, null, null, new StatRange(2, 3), new StatRange(2, 3), null, null, new StatRange(50, 75)),
            Content.GetItem("item-1973").Refine);

        var randomStone = Content.GetItem("item-2265").Stone!;
        Assert.Equal(StatBonus.Zero with { Strength = 25, Defense = 10, MaxHealthPoints = 700 }, randomStone.Min);
        Assert.Equal(StatBonus.Zero with { Strength = 40, Defense = 21, MaxHealthPoints = 1900 }, randomStone.Max);
        Assert.Equal(
            StatBonus.Zero with { Agility = 60, Attack = 300, Defense = 100, MagicDefense = 80 },
            Content.GetItem("item-1248").Stone!.Fixed);

        Assert.Equal((50, 0), (Content.GetItem("item-223").SupplyHealthPoints, Content.GetItem("item-223").SupplyManaPoints));
        Assert.Equal((0, 1500), (Content.GetItem("item-2237").SupplyHealthPoints, Content.GetItem("item-2237").SupplyManaPoints));

        Assert.Equal(new MercenaryDefinition("mercenary-1", "F級傭兵", 500, 850, 30, 30, 65, 5), Content.GetMercenary("mercenary-1"));
    }
}
