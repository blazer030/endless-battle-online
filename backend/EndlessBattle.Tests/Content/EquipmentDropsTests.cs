using System.Text.Json.Nodes;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 equipment-drops：正式內容的怪物與地點都不掉裝備，其他掉落不變；規則只管正式內容
public class EquipmentDropsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly ItemCategory[] EquipmentCategories =
        [ItemCategory.Weapon, ItemCategory.Body, ItemCategory.Hand, ItemCategory.Foot, ItemCategory.Head, ItemCategory.Accessory];

    // 給比對舊掉落的測試用：道具是不是裝備看正式內容的類別
    internal static bool IsEquipment(string itemId) => EquipmentCategories.Contains(Content.GetItem(itemId).Category);

    // 規格「No drop is equipment」
    [Fact]
    public void OfficialContent_DropsNoEquipment()
    {
        Assert.Empty(Content.AllMonsters.SelectMany(monster => monster.Drops.Where(drop => IsEquipment(drop.ItemId)).Select(drop => $"{monster.Id} {drop.ItemId}")));
        Assert.Empty(Content.AllPlaces.SelectMany(place => place.Drops.Where(drop => IsEquipment(drop.ItemId)).Select(drop => $"地點 {place.Id} {drop.ItemId}")));
    }

    // 規格「The other drops are unchanged」的例子表
    [Theory]
    [InlineData("monster-349", "item-645:200")]
    [InlineData("monster-370", "")]
    [InlineData("monster-375", "item-1231:220 item-344:770 item-1860:650")]
    public void NonEquipmentDrops_AreUnchanged(string monsterId, string drops) =>
        Assert.Equal(drops, string.Join(' ', Content.GetMonster(monsterId).Drops.Select(drop => $"{drop.ItemId}:{drop.Topr}")));

    // 規格「Other content can still drop equipment」：掉落裡有武器的內容照樣載入，打贏照樣掉
    [Fact]
    public void ContentWithEquipmentDrops_StillLoadsAndDrops()
    {
        var content = EditedTestContent.Load(("monsters.json", file =>
            file["monsters"]!.AsArray().Single(monster => (string?)monster!["id"] == "test-guardian")!["drops"] = JsonNode.Parse("""[{ "itemId": "test-sword", "dropRarity": 1 }]""")));
        var now = new DateTimeOffset(2026, 12, 24, 0, 0, 0, TimeSpan.Zero);
        var strong = new EquipmentBonus(StatBonus.Zero with { Attack = 100_000, Defense = 100_000 });

        var run = AdventureSimulator.Settle(
            TestCharacters.Default(accountId: 1, "勇者", 1, null, now) with { NextLevelExperience = 1_000_000_000 }, TestJobs.Warrior, [],
            [TestEncounters.Row(content.GetMonster("test-guardian"), 1)], content.GetItem, [], settledAt: now, idleFrom: now, idleUntil: now, openAt: now,
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, strong);

        Assert.Equal(ItemCategory.Weapon, content.GetItem("test-sword").Category);
        Assert.Equal((1, "test-sword"), (run.Summary.Wins, Assert.Single(run.DroppedItemIds)));
    }
}
