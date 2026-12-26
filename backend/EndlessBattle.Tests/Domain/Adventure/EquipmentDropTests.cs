using System.Text.Json.Nodes;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Adventure;

// 規格 equipment-drops：內容的掉落可以有裝備
public class EquipmentDropTests
{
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
