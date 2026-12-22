using System.Text.Json.Nodes;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Adventure;

// 規格 monster-levels「A drop can be limited to a range of monster levels」
public class DropLevelBoundsTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 23, 0, 0, 0, TimeSpan.Zero);

    // 規格例子：A 到 10 級、B 從 15 級、C 是 15～30 級（分母 1 一定掉）
    private static readonly DropEntry[] Bounded =
    [
        new("A", 1, MaximumMonsterLevel: 10),
        new("B", 1, MinimumMonsterLevel: 15),
        new("C", 1, MinimumMonsterLevel: 15, MaximumMonsterLevel: 30),
    ];

    [Theory]
    [InlineData(5, new[] { "A" })]
    [InlineData(17, new[] { "B", "C" })]
    [InlineData(40, new[] { "B" })]
    [InlineData(10, new[] { "A" })]
    [InlineData(15, new[] { "B", "C" })]
    [InlineData(30, new[] { "B", "C" })]
    public void Entries_outside_the_level_are_skipped(int level, string[] expected)
    {
        Assert.Equal(expected, DropRoller.Roll(Bounded, level, new ScriptedRandom(0.0)));
    }

    // 「A skipped entry draws nothing」：跳過的那筆不擲，第二筆拿到的跟第一筆不存在時同一個亂數
    [Fact]
    public void A_skipped_entry_draws_nothing()
    {
        DropEntry[] withSkipped = [new("rare", 100, MinimumMonsterLevel: 50), new("ore", 4)];
        DropEntry[] alone = [new("ore", 4)];
        var skippedRandom = new SeededRandom(7);
        var aloneRandom = new SeededRandom(7);

        var pairs = Enumerable.Range(0, 100)
            .Select(_ => (Skipped: DropRoller.Roll(withSkipped, 1, skippedRandom), Alone: DropRoller.Roll(alone, 1, aloneRandom)))
            .ToList();

        Assert.All(pairs, pair => Assert.Equal(pair.Alone, pair.Skipped));
        Assert.Contains(pairs, pair => pair.Alone.Count > 0);
        Assert.Contains(pairs, pair => pair.Alone.Count == 0);
    }

    private static readonly MonsterDefinition Monster =
        new("a", "A", HealthPoints: 10, ManaPoints: 1, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, Meet: 0)
        {
            Experience = 1,
            Drops = [new("scale", 1, MinimumMonsterLevel: 15)],
        };

    private static readonly EquipmentBonus Strong = new(StatBonus.Zero with { Attack = 100_000, Defense = 100_000 });

    private static readonly PlaceEncounter[] LevelThree = [TestEncounters.Row(Monster, 1, minimumLevel: 3, maximumLevel: 3)];

    private static PlaceConditions Conditions(int stars) => PlaceConditions.Of(
        new AreaDefinition("area", "大區", [1]) { Stars = [AreaStar.First, new AreaStar(12, 1.2)] },
        new PlaceDefinition(1, "地點", "area", [], new LevelRange(1, 5)) { Drops = [new("herb", 1, MinimumMonsterLevel: 15)] },
        stars);

    private static Character Hero() => TestCharacters.Default(accountId: 1, "勇者", 1, null, Now) with { NextLevelExperience = 1_000_000_000 };

    // 「The star bonus counts toward the level」：3 級的列，一星不掉、兩星（15 級）怪物與地點的都掉
    [Theory]
    [InlineData(1, new string[0])]
    [InlineData(2, new[] { "scale", "herb" })]
    public void The_star_bonus_counts_toward_the_level(int stars, string[] expected)
    {
        var run = AdventureSimulator.Settle(
            Hero(), TestJobs.Warrior, [], LevelThree, itemId => TestItems.Item(itemId, ItemCategory.Material), [], settledAt: Now, idleFrom: Now, idleUntil: Now, openAt: Now,
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Strong, conditions: Conditions(stars));

        Assert.Equal(1, run.Summary.Wins);
        Assert.Equal(expected, run.DroppedItemIds);
    }

    [Theory]
    [InlineData(1, new string[0])]
    [InlineData(2, new[] { "scale", "herb" })]
    public void A_mercenary_follows_the_same_bounds(int stars, string[] expected)
    {
        var run = MercenarySimulator.Run(
            Hero(), TestJobs.Warrior, [], new MercenaryContract("m", "傭兵", Remaining: 1, PlaceId: 1, Now, HiredAt: Now),
            new MercenaryDefinition("m", "傭兵", Price: 1, Fights: 1, MoneyPercent: 100, DropPercent: 100, ExperiencePercent: 100, DeathCost: 1),
            LevelThree, [], Strong, carriedPet: null, [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, conditions: Conditions(stars));

        Assert.Equal(MercenaryFightResult.Won, Assert.Single(run.Fights).Result);
        Assert.Equal(expected, run.DroppedItemIds);
    }

    // 怪物 test-guardian 或地點 20 的掉落換成一筆
    private static (string, Action<JsonNode>) WithDrop(string file, string drop) => (file, content =>
    {
        var owner = file == "monsters.json"
            ? content["monsters"]!.AsArray().Single(monster => monster!["id"]!.GetValue<string>() == "test-guardian")!
            : content["places"]!.AsArray().Single(place => place!["id"]!.GetValue<int>() == 20)!;
        owner["drops"] = new JsonArray(JsonNode.Parse(drop));
    });

    [Fact]
    public void The_bounds_are_read()
    {
        const string drop = """{ "itemId": "test-ore", "dropRarity": 5, "minimumMonsterLevel": 15, "maximumMonsterLevel": 30 }""";

        var content = EditedTestContent.Load(WithDrop("monsters.json", drop), WithDrop("world.json", drop));

        var expected = new DropEntry("test-ore", 5, 15, 30);
        Assert.Equal([expected], content.GetMonster("test-guardian").Drops);
        Assert.Equal([expected], content.GetPlace(20).Drops);
    }

    // 「Broken bounds are rejected」
    [Theory]
    [InlineData("monsters.json", "\"minimumMonsterLevel\": 0", "minimumMonsterLevel")]
    [InlineData("monsters.json", "\"maximumMonsterLevel\": 0", "maximumMonsterLevel")]
    [InlineData("monsters.json", "\"minimumMonsterLevel\": 20, \"maximumMonsterLevel\": 10", "minimumMonsterLevel")]
    [InlineData("world.json", "\"minimumMonsterLevel\": 0", "minimumMonsterLevel")]
    [InlineData("world.json", "\"maximumMonsterLevel\": 0", "maximumMonsterLevel")]
    [InlineData("world.json", "\"minimumMonsterLevel\": 20, \"maximumMonsterLevel\": 10", "minimumMonsterLevel")]
    public void Broken_bounds_are_rejected(string file, string bounds, string named)
    {
        var message = EditedTestContent.Rejected(WithDrop(file, $$"""{ "itemId": "test-ore", "dropRarity": 5, {{bounds}} }""")).Message;

        Assert.Contains(file == "monsters.json" ? "怪物 test-guardian" : "地區 20", message);
        Assert.Contains(named, message);
    }
}
