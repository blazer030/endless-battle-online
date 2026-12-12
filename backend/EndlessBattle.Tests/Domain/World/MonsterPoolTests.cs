using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

// rand(0,100) = NextInt(101)：擲 0.5 → ⌊50.5⌋ = 50；擲 0.0 → 0；擲 0.999 → ⌊100.9⌋ = 100
public class MonsterPoolTests
{
    private static MonsterDefinition Monster(string id, int meet = 0) =>
        new(id, id, Level: 1, HealthPoints: 10, ManaPoints: 1, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, meet) { Experience = 10 };

    // 一隻怪在一個地點的幾個分區各一列（等級 1 到 1）；placeId 0 是全域的列
    private static IEnumerable<PlaceEncounter> Rows(MonsterDefinition monster, int placeId, params int[] subPlaces) =>
        subPlaces.Length == 0
            ? [new PlaceEncounter(new EncounterRow(placeId, null, monster.Id, 1, 1), monster)]
            : subPlaces.Select(subPlace => new PlaceEncounter(new EncounterRow(placeId, subPlace, monster.Id, 1, 1), monster));

    private static PlaceEncounter Row(MonsterDefinition monster, int placeId, int? subPlace, int minimumLevel, int maximumLevel) =>
        new(new EncounterRow(placeId, subPlace, monster.Id, minimumLevel, maximumLevel), monster);

    private static PlaceEncounter[] Place(params IEnumerable<PlaceEncounter>[] rows) => rows.SelectMany(row => row).ToArray();

    private static string[] Ids(IEnumerable<EncounterCandidate> candidates) => candidates.Select(candidate => candidate.Monster.Id).ToArray();

    // 地區 3 子地區 2：a（子地區 1,2）、b（只有 2）、c（只有 1）、d（子地區 2 但 meet 60 > 50）
    [Fact]
    public void Pool_FiltersBySubPlaceAndMeet()
    {
        var rows = Place(Rows(Monster("a"), 3, 1, 2), Rows(Monster("b", 50), 3, 2), Rows(Monster("c"), 3, 1), Rows(Monster("d", 60), 3, 2));

        Assert.Equal(["a", "b"], Ids(MonsterPool.Candidates(rows, 3, 2, roll: 50)));
    }

    // 沒有分區的角色：整個地點的列，同一隻怪只算一隻
    [Fact]
    public void Pool_IgnoresSubPlace_WhenNull()
    {
        var rows = Place(Rows(Monster("a"), 3, 1, 3), Rows(Monster("b"), 3, 2));

        Assert.Equal(["a", "b"], Ids(MonsterPool.Candidates(rows, 3, null, roll: 0)));
    }

    // 全域的列不受分區限制；其他地點的列不入選
    [Fact]
    public void Pool_IncludesGlobalMonsters()
    {
        var rows = Place(Rows(Monster("local"), 3, 1), Rows(Monster("global"), 0), Rows(Monster("other"), 4, 2));

        Assert.Equal(["global"], Ids(MonsterPool.Candidates(rows, 3, 2, roll: 0)));
    }

    // 規格 monster-encounters「Eligibility comes from the encounter rows」：只有地點 7 分區 2 的列，只在分區 2 入選
    [Theory]
    [InlineData(1, false)]
    [InlineData(2, true)]
    [InlineData(3, false)]
    [InlineData(4, false)]
    public void Eligibility_comes_from_the_encounter_rows(int subPlace, bool eligible)
    {
        // anchor 讓每個分區都有候選，不會走「沒有候選就退回全地點」的分支
        var rows = Place(Rows(Monster("two"), 7, 2), Rows(Monster("anchor"), 7, 1, 2, 3, 4));

        Assert.Equal(eligible, Ids(MonsterPool.Candidates(rows, 7, subPlace, roll: 100)).Contains("two"));
    }

    // 子地區 4 沒有任何怪 → 退回該地區全部（含全域），連 meet 也不看（meet 90 > 擲 0）
    [Fact]
    public void Pool_FallsBackToPlace_WhenSubPlaceHasNoCandidates()
    {
        var rows = Place(Rows(Monster("a"), 3, 1), Rows(Monster("b", 90), 3, 2), Rows(Monster("g", 90), 0));

        Assert.Equal(["a", "b", "g"], Ids(MonsterPool.Candidates(rows, 3, 4, roll: 0)));
    }

    // 擲 0 → 候選 a、b、c；第二擲 0.5 → ⌊0.5 × 3⌋ = 1 → b；等級 1 到 1 不擲骰
    [Fact]
    public void Pool_UniformAmongCandidates()
    {
        var rows = Place(Rows(Monster("a"), 3, 1), Rows(Monster("b"), 3, 1), Rows(Monster("c"), 3, 1));
        var random = new ScriptedRandom(0.0, 0.0, 0.5);

        Assert.Equal(new MetMonster(rows[1].Monster, 1), MonsterPool.Pick(rows, 3, 1, random));
        Assert.Equal(2, random.Consumed);
    }

    private static MonsterDefinition MissionMonster(string id, string missionId, int meet = 0) => Monster(id, meet) with { MissionId = missionId };

    // 任務怪沒帶任務集合（或集合為空）時一律不入選，退回全地區的分支也一樣（chief meet 0 本來會入選）
    [Fact]
    public void Pool_ExcludesMissionMonstersByDefault()
    {
        var rows = Place(Rows(Monster("a"), 3, 1), Rows(MissionMonster("chief", "hunt"), 3, 1));
        var onlyRare = Place(Rows(Monster("a", 90), 3, 1), Rows(MissionMonster("chief", "hunt"), 3, 1));

        Assert.Equal(["a"], Ids(MonsterPool.Candidates(rows, 3, 1, roll: 0)));
        Assert.Equal(["a"], Ids(MonsterPool.Candidates(rows, 3, 1, roll: 0, new HashSet<string>())));
        Assert.Equal(["a"], Ids(MonsterPool.Candidates(onlyRare, 3, 1, roll: 0)));
        Assert.Equal(["a"], Ids(MonsterPool.Candidates(rows, 3, 4, roll: 0)));
    }

    [Fact]
    public void Pool_IncludesMissionMonsterWhenItsMissionIsActive()
    {
        var rows = Place(Rows(Monster("a"), 3, 1), Rows(MissionMonster("chief", "hunt"), 3, 1), Rows(MissionMonster("other", "elsewhere"), 3, 1));
        var active = new HashSet<string> { "hunt" };

        Assert.Equal(["a", "chief"], Ids(MonsterPool.Candidates(rows, 3, 1, roll: 0, active)));
        Assert.Equal(["a", "chief"], Ids(MonsterPool.Candidates(rows, 3, 4, roll: 0, active)));
        // 擲 0 → 候選 a、chief；第二擲 0.5 → ⌊0.5 × 2⌋ = 1 → chief
        Assert.Equal("chief", MonsterPool.Pick(rows, 3, 1, new ScriptedRandom(0.0, 0.0, 0.5), active).Monster.Id);
    }

    // 測試內容地區 1：雪精（meet 0，子地區 1,2）、寒狼（meet 30，1,3）、首領（meet 60，1，任務 test-chief-hunt）。
    // 擲 100 時子地區 1 三隻都過 meet，首領只在任務進行中入選；子地區 4 沒有候選、退回全地區時也一樣
    [Fact]
    public void Pool_ExcludesMissionMonstersUnlessActive()
    {
        var rows = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent")).EncountersOf(1);
        var none = new HashSet<string>();
        var chiefHunt = new HashSet<string> { "test-chief-hunt" };

        Assert.Equal(["test-sprite", "test-wolf"], Ids(MonsterPool.Candidates(rows, 1, 1, roll: 100, none)));
        Assert.Equal(["test-sprite", "test-wolf", "test-sprite-chief"], Ids(MonsterPool.Candidates(rows, 1, 1, roll: 100, chiefHunt)));
        Assert.Equal(["test-sprite", "test-wolf"], Ids(MonsterPool.Candidates(rows, 1, 4, roll: 100, none)));
        Assert.Equal(["test-sprite", "test-wolf", "test-sprite-chief"], Ids(MonsterPool.Candidates(rows, 1, 4, roll: 100, chiefHunt)));
    }

    // 地區只剩任務沒在進行的任務怪：有怪物但沒有任何可遇到的
    [Fact]
    public void Pick_ThrowsWhenOnlyInactiveMissionMonsters()
    {
        var rows = Place(Rows(MissionMonster("chief", "hunt"), 3, 1));

        var exception = Assert.Throws<InvalidOperationException>(() => MonsterPool.Pick(rows, 3, 1, new ScriptedRandom(0.0)));

        Assert.Equal("地區沒有任何可遇到的怪物", exception.Message);
    }

    [Fact]
    public void Pool_ThrowsOnEmptyPlace() =>
        Assert.Throws<InvalidOperationException>(() => MonsterPool.Pick([], 3, 1, new ScriptedRandom(0.0)));

    // 規格 monster-levels「The level is drawn from the row's range」：分區 1 只有 A、等級 3 到 5，遇 300 次三個等級都出現
    [Fact]
    public void The_level_is_drawn_from_the_rows_range()
    {
        var a = Monster("A");
        PlaceEncounter[] rows = [Row(a, 1, 1, 3, 5)];
        var random = new SeededRandom(20261213);

        var met = Enumerable.Range(0, 300).Select(_ => MonsterPool.Pick(rows, 1, 1, random)).ToList();

        Assert.All(met, encounter => Assert.Same(a, encounter.Monster));
        Assert.Equal([3, 4, 5], met.Select(encounter => encounter.Level).Distinct().Order());
    }

    // 規格 monster-levels「A fixed level draws nothing」：等級固定時只擲遭遇率與挑怪兩次，和沒有等級之前一樣
    [Fact]
    public void A_fixed_level_draws_nothing()
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 1, 1, 7, 7), Row(Monster("B"), 1, 1, 7, 7)];
        var random = new ScriptedRandom(0.0, 0.0, 0.5, 0.99);

        var met = MonsterPool.Pick(rows, 1, 1, random);

        Assert.Equal(("B", 7), (met.Monster.Id, met.Level));
        Assert.Equal(2, random.Consumed);
    }

    // 區間有寬度時，挑完怪才擲等級：擲 0.0 → 遭遇率 0、0.0 → 唯一的 A、0.5 → ⌊0.5 × 3⌋ = 1 → 3 + 1 = 4
    [Fact]
    public void The_level_is_drawn_after_the_monster()
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 1, 1, 3, 5)];
        var random = new ScriptedRandom(0.0, 0.0, 0.0, 0.5);

        Assert.Equal(4, MonsterPool.Pick(rows, 1, 1, random).Level);
        Assert.Equal(3, random.Consumed);
    }

    // 規格 monster-levels「A character with no sub-place merges the rows of a monster」：A 在分區 1（1～2）與 3（4～6）、B 在分區 2（3）
    [Fact]
    public void A_character_with_no_sub_place_merges_the_rows_of_a_monster()
    {
        var a = Monster("A");
        var b = Monster("B");
        PlaceEncounter[] rows = [Row(a, 1, 1, 1, 2), Row(a, 1, 3, 4, 6), Row(b, 1, 2, 3, 3)];

        Assert.Equal(
            [new EncounterCandidate(a, 1, 6), new EncounterCandidate(b, 3, 3)],
            MonsterPool.Candidates(rows, 1, null, roll: 100));
    }

    // 規格 monster-levels「A global row is met everywhere」：全域的 G 在每個地點的每個分區都是候選
    [Theory]
    [InlineData(1, 1)]
    [InlineData(1, 4)]
    [InlineData(2, 3)]
    [InlineData(20, null)]
    public void A_global_row_is_met_everywhere(int placeId, int? subPlace)
    {
        var g = Monster("G");
        var rows = Place(Rows(Monster("anchor"), placeId, subPlace is { } index ? [index] : []), [Row(g, 0, null, 1, 1)]);

        Assert.Contains("G", Ids(MonsterPool.Candidates(rows, placeId, subPlace, roll: 100)));
    }

    // 同一隻怪同時有全域的列與這個分區的列：只算一隻，等級區間取最寬
    [Fact]
    public void A_monster_with_a_global_row_and_a_local_row_counts_once()
    {
        var g = Monster("G");
        PlaceEncounter[] rows = [Row(g, 0, null, 1, 1), Row(g, 1, 2, 5, 6)];

        Assert.Equal([new EncounterCandidate(g, 1, 6)], MonsterPool.Candidates(rows, 1, 2, roll: 100));
    }
}
