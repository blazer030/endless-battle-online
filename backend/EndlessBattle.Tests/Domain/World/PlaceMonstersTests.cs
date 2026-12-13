using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

public class PlaceMonstersTests
{
    private static MonsterDefinition Monster(string id, int meet = 0) =>
        new(id, id, HealthPoints: 10, ManaPoints: 0, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 0, Agility: 1, Spirit: 1, Element: 0, meet) { Experience = 10 };

    private static List<(string Id, int MinimumLevel, int MaximumLevel, MonsterFrequency Frequency)> Listed(
        IReadOnlyList<PlaceEncounter> encounters, int placeId, int? subPlace) =>
        PlaceMonsters.For(encounters, placeId, subPlace)
            .Select(entry => (entry.Monster.Id, entry.MinimumLevel, entry.MaximumLevel, entry.Frequency))
            .ToList();

    private static readonly MonsterDefinition A = Monster("A");
    private static readonly MonsterDefinition B = Monster("B", meet: 20);
    private static readonly MonsterDefinition C = Monster("C");
    private static readonly MonsterDefinition D = Monster("D") with { Npc = true };
    private static readonly MonsterDefinition E = Monster("E") with { MissionId = "m1" };
    private static readonly MonsterDefinition G = Monster("G");

    // 規格 monster-encounters「Sub place and place lists」的例子：地點 1 有分區 0、1；D 是 NPC、E 屬於任務 m1、G 是全域的列。
    // 列依怪物在內容檔的順序（A、B、C、D、E、G）
    private static readonly PlaceEncounter[] Example =
    [
        TestEncounters.Row(A, 1, 0, 3, 4),
        TestEncounters.Row(B, 1, 0, 1, 1),
        TestEncounters.Row(B, 1, 1, 2, 6),
        TestEncounters.Row(C, 1, 1, 2, 2),
        TestEncounters.Row(D, 1, 0, 1, 1),
        TestEncounters.Row(E, 1, 0, 5, 5),
        TestEncounters.Row(G, MonsterPool.GlobalPlaceId, null, 9, 9),
    ];

    [Fact]
    public void For_SubPlace_ListsItsMonstersAndGlobalOnes()
    {
        Assert.Equal([("A", 3, 4, MonsterFrequency.Common), ("G", 9, 9, MonsterFrequency.Common), ("B", 1, 1, MonsterFrequency.Rare)], Listed(Example, 1, 0));
        Assert.Equal([("C", 2, 2, MonsterFrequency.Common), ("G", 9, 9, MonsterFrequency.Common), ("B", 2, 6, MonsterFrequency.Rare)], Listed(Example, 1, 1));
        Assert.Equal(
            [("C", 2, 2, MonsterFrequency.Common), ("A", 3, 4, MonsterFrequency.Common), ("G", 9, 9, MonsterFrequency.Common), ("B", 1, 6, MonsterFrequency.Rare)],
            Listed(Example, 1, null));
    }

    // 規格「A place without sub places」：沒有分區的地點，兩隻一般怪都列在地點上
    [Fact]
    public void For_PlaceWithoutSubPlaces_ListsBothMonsters()
    {
        PlaceEncounter[] rows = [TestEncounters.Row(A, 2), TestEncounters.Row(C, 2)];

        Assert.Equal([("A", 1, 1, MonsterFrequency.Common), ("C", 1, 1, MonsterFrequency.Common)], Listed(rows, 2, null));
    }

    [Fact]
    public void For_ExcludesNpcsAndMissionMonsters()
    {
        PlaceEncounter[] rows = [TestEncounters.Row(D, 1), TestEncounters.Row(E, 1, null, 4, 4), TestEncounters.Row(Monster("slime"), 1, null, 2, 2)];

        Assert.Equal([("slime", 2, 2, MonsterFrequency.Common)], Listed(rows, 1, null));
    }

    // 規格「Encounter rate decides the frequency」
    [Fact]
    public void For_EncounterRateAboveZero_IsRare()
    {
        PlaceEncounter[] rows = [TestEncounters.Row(Monster("always"), 1, null, 2, 2), TestEncounters.Row(Monster("sometimes", meet: 1), 1)];

        Assert.Equal([("always", 2, 2, MonsterFrequency.Common), ("sometimes", 1, 1, MonsterFrequency.Rare)], Listed(rows, 1, null));
    }

    // 最低等級相同時照內容順序（列的順序）
    [Fact]
    public void For_SameMinimumLevel_KeepsContentOrder()
    {
        PlaceEncounter[] rows = [TestEncounters.Row(C, 1, null, 2, 3), TestEncounters.Row(A, 1, null, 2, 2)];

        Assert.Equal(["C", "A"], Listed(rows, 1, null).Select(entry => entry.Id));
    }

    // 平衡報告打的等級：合併區間 3～8 的中間是 (3 + 8) ÷ 2 捨去 = 5；只有一級時就是那一級
    [Theory]
    [InlineData(3, 8, 5)]
    [InlineData(1, 1, 1)]
    [InlineData(4, 5, 4)]
    public void MiddleLevel_IsTheMiddleOfTheRangeRoundedDown(int minimumLevel, int maximumLevel, int middleLevel)
        => Assert.Equal(middleLevel, new PlaceMonster(A, minimumLevel, maximumLevel, MonsterFrequency.Common).MiddleLevel);
}
