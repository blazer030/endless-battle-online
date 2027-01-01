using System.Text.Json.Nodes;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Adventure;

// 規格 monster-star-settings
public class MonsterStarSettingsTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 29, 0, 0, 0, TimeSpan.Zero);

    // 規格例子：原本掉藥草，2 星掉紫精鍊石，3 星什麼都不掉（分母 1 一定掉）
    private static readonly MonsterDefinition Monster =
        new("a", "A", HealthPoints: 10, ManaPoints: 1, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, Meet: 0)
        {
            Experience = 1,
            Drops = [new("藥草", 1)],
            Stars = [new(2, [new("紫精鍊石LV1", 1), new("高等怪才掉", 1, MinimumMonsterLevel: 50)]), new(3, [])],
        };

    private static readonly EquipmentBonus Strong = new(StatBonus.Zero with { Attack = 100_000, Defense = 100_000 });

    private static readonly PlaceEncounter[] Encounters = [TestEncounters.Row(Monster, 1, minimumLevel: 3, maximumLevel: 3)];

    private static Character Hero() => TestCharacters.Default(accountId: 1, "勇者", 1, null, Now) with { NextLevelExperience = 1_000_000_000 };

    private static PlaceConditions Conditions(int stars) => PlaceConditions.Of(
        new AreaDefinition("area", "大區", [1]) { Stars = [AreaStar.First, new AreaStar(12, 1), new AreaStar(26, 1)] },
        new PlaceDefinition(1, "地點", "area", [], new LevelRange(1, 5)) { Drops = [new("地點的", 1)] },
        stars);

    public static TheoryData<int, string[]> Examples => new() { { 1, ["藥草", "地點的"] }, { 2, ["紫精鍊石LV1", "地點的"] }, { 3, ["地點的"] } };

    [Theory]
    [MemberData(nameof(Examples))]
    public void A_fight_rolls_the_entry_of_its_star(int stars, string[] expected)
    {
        var run = AdventureSimulator.Settle(
            Hero(), TestJobs.Warrior, [], Encounters, itemId => TestItems.Item(itemId, ItemCategory.Material), [], settledAt: Now, idleFrom: Now, idleUntil: Now, openAt: Now,
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Strong, conditions: Conditions(stars));

        Assert.Equal(1, run.Summary.Wins);
        Assert.Equal(expected, run.DroppedItemIds);
    }

    [Theory]
    [MemberData(nameof(Examples))]
    public void A_mercenarys_fight_rolls_the_entry_of_its_star(int stars, string[] expected)
    {
        var run = MercenarySimulator.Run(
            Hero(), TestJobs.Warrior, [], new MercenaryContract("m", "傭兵", Remaining: 1, PlaceId: 1, Now, HiredAt: Now),
            new MercenaryDefinition("m", "傭兵", Price: 1, Fights: 1, MoneyPercent: 100, DropPercent: 100, ExperiencePercent: 100, DeathCost: 1),
            Encounters, [], Strong, carriedPet: null, [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, conditions: Conditions(stars));

        Assert.Equal(MercenaryFightResult.Won, Assert.Single(run.Fights).Result);
        Assert.Equal(expected, run.DroppedItemIds);
    }

    // test-guardian 換上 stars
    private static (string, Action<JsonNode>) WithStars(string stars, string monsterId = "test-guardian") => ("monsters.json", content =>
        content["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == monsterId)!["stars"] = JsonNode.Parse(stars));

    [Fact]
    public void The_star_settings_are_read()
    {
        var content = EditedTestContent.Load(WithStars("""[{ "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 5, "minimumMonsterLevel": 15 }] }, { "star": 5, "drops": [] }]"""));

        var monster = content.GetMonster("test-guardian");
        Assert.Equal([new DropEntry("test-ore", 5, 15)], monster.DropsAtStar(2));
        Assert.Empty(monster.DropsAtStar(5));
        Assert.Equal(monster.Drops, monster.DropsAtStar(1));
    }

    // 「A monster without star settings loads as before」
    [Fact]
    public void A_monster_without_star_settings_drops_the_same_at_every_star()
    {
        var monster = EditedTestContent.Load(("monsters.json", content =>
            content["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == "test-guardian")!["drops"]
                = JsonNode.Parse("""[{ "itemId": "test-ore", "dropRarity": 5 }]"""))).GetMonster("test-guardian");

        Assert.All(Enumerable.Range(1, AreaStar.MaximumStars), star => Assert.Equal([new DropEntry("test-ore", 5)], monster.DropsAtStar(star)));
    }

    [Theory]
    [InlineData("""{ "drops": [] }""", "star")]
    [InlineData("""{ "star": 0, "drops": [] }""", "star")]
    [InlineData("""{ "star": 6, "drops": [] }""", "star")]
    [InlineData("""{ "star": 1, "drops": [] }""", "star")]
    [InlineData("""{ "star": 2 }""", "drops")]
    [InlineData("""{ "star": 2, "drops": [{ "itemId": "no-such-item", "dropRarity": 5 }] }""", "no-such-item")]
    [InlineData("""{ "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 0 }] }""", "dropRarity")]
    [InlineData("""{ "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 5, "minimumMonsterLevel": 0 }] }""", "minimumMonsterLevel")]
    [InlineData("""{ "star": 2, "drops": [{ "itemId": "test-pet-egg", "dropRarity": 5 }] }""", "test-pet-egg")]
    public void Broken_star_settings_are_rejected(string second, string named)
    {
        var message = EditedTestContent.Rejected(WithStars($$"""[{ "star": 1, "drops": [] }, {{second}}]""")).Message;

        Assert.Contains("怪物 test-guardian", message);
        Assert.Contains("stars", message);
        Assert.Contains(named, message);
    }

    // 規格「An NPC with star settings is refused」：NPC 不戰鬥，空清單也不行
    [Theory]
    [InlineData("""[{ "star": 2, "drops": [{ "itemId": "test-ore", "dropRarity": 5 }] }]""")]
    [InlineData("""[{ "star": 2, "drops": [] }]""")]
    [InlineData("[]")]
    public void An_npc_with_star_settings_is_rejected(string stars)
    {
        var message = EditedTestContent.Rejected(WithStars(stars, "test-herald")).Message;

        Assert.Contains("NPC test-herald", message);
        Assert.Contains("stars", message);
    }
}
