using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Domain.World;

public class PlaceMonstersTests
{
    private static MonsterDefinition Monster(string id, int placeId, int level, int meet, params int[] subPlaces) =>
        new(id, id, level, HealthPoints: 10, ManaPoints: 0, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 0, Agility: 1, Charisma: 1, Element: 0,
            JobExperience: 1, meet, placeId, subPlaces);

    private static List<(string Id, int Level, MonsterFrequency Frequency)> Listed(IReadOnlyList<MonsterDefinition> monsters, int placeId, int? subPlace) =>
        PlaceMonsters.For(monsters, placeId, subPlace).Select(entry => (entry.Monster.Id, entry.Monster.Level, entry.Frequency)).ToList();

    // 規格範例：地點 1 有小地區 0、1；D 是 NPC、E 屬於任務 m1、G 是全域怪物
    private static readonly MonsterDefinition[] Example =
    [
        Monster("A", placeId: 1, level: 3, meet: 0, 0),
        Monster("B", placeId: 1, level: 1, meet: 20),
        Monster("C", placeId: 1, level: 2, meet: 0, 1),
        Monster("D", placeId: 1, level: 0, meet: 0) with { Npc = true },
        Monster("E", placeId: 1, level: 5, meet: 0, 0) with { MissionId = "m1" },
        Monster("G", placeId: 0, level: 9, meet: 0),
    ];

    [Fact]
    public void For_SubPlace_ListsItsMonstersAndGlobalOnes()
    {
        Assert.Equal([("A", 3, MonsterFrequency.Common), ("G", 9, MonsterFrequency.Common), ("B", 1, MonsterFrequency.Rare)], Listed(Example, 1, 0));
        Assert.Equal([("C", 2, MonsterFrequency.Common), ("G", 9, MonsterFrequency.Common), ("B", 1, MonsterFrequency.Rare)], Listed(Example, 1, 1));
        Assert.Equal(
            [("C", 2, MonsterFrequency.Common), ("A", 3, MonsterFrequency.Common), ("G", 9, MonsterFrequency.Common), ("B", 1, MonsterFrequency.Rare)],
            Listed(Example, 1, null));
    }

    [Fact]
    public void For_ExcludesNpcsAndMissionMonsters()
    {
        MonsterDefinition[] monsters =
        [
            Monster("npc", placeId: 1, level: 0, meet: 0) with { Npc = true },
            Monster("chief", placeId: 1, level: 4, meet: 0) with { MissionId = "m1" },
            Monster("slime", placeId: 1, level: 2, meet: 0),
        ];

        Assert.Equal([("slime", 2, MonsterFrequency.Common)], Listed(monsters, 1, null));
    }

    [Fact]
    public void For_EncounterRateAboveZero_IsRare()
    {
        MonsterDefinition[] monsters = [Monster("always", placeId: 1, level: 2, meet: 0), Monster("sometimes", placeId: 1, level: 1, meet: 1)];

        Assert.Equal([("always", 2, MonsterFrequency.Common), ("sometimes", 1, MonsterFrequency.Rare)], Listed(monsters, 1, null));
    }
}
