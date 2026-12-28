using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

// 規格 monster-encounters「An encounter picks a monster and then its level」：大區選的星數決定哪些列算數、等級加多少
public class MonsterPoolStarsTests
{
    private static MonsterDefinition Monster(string id, int meet = 0) =>
        new(id, id, HealthPoints: 10, ManaPoints: 1, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, meet) { Experience = 10 };

    private static PlaceEncounter Row(MonsterDefinition monster, int placeId, int? subPlace, int minimumLevel, int maximumLevel, int minimumStars = 1) =>
        new(new EncounterRow(placeId, subPlace, monster.Id, minimumLevel, maximumLevel, minimumStars), monster);

    private static string[] Ids(IEnumerable<EncounterCandidate> candidates) => candidates.Select(candidate => candidate.Monster.Id).ToArray();

    // 「The star bonus is added to the drawn level」：3～5 級的列在加 12 的第 2 星遇到 15～17 級，每一次都剛好比一星高 12
    [Fact]
    public void The_star_bonus_is_added_to_the_drawn_level()
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 1, 1, 3, 5)];
        var oneStar = new SeededRandom(20261223);
        var twoStars = new SeededRandom(20261223);

        var pairs = Enumerable.Range(0, 300)
            .Select(_ => (One: MonsterPool.Pick(rows, 1, 1, oneStar).Level, Two: MonsterPool.Pick(rows, 1, 1, twoStars, stars: 2, levelBonus: 12).Level))
            .ToList();

        Assert.All(pairs, pair => Assert.Equal(pair.One + 12, pair.Two));
        Assert.Equal([15, 16, 17], pairs.Select(pair => pair.Two).Distinct().Order());
    }

    // 規格 battle-simulation「A fight against a chosen monster can be simulated」：指定的怪物照牠在那個分區的列擲等級、加星數的級；別的怪物不算
    [Fact]
    public void A_chosen_monster_is_met_at_the_levels_of_its_rows()
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 2, 1, 1, 2), Row(Monster("B"), 2, 1, 50, 50), Row(Monster("A"), 2, 2, 80, 80), Row(Monster("A"), 2, 1, 30, 30, minimumStars: 3)];
        var random = new SeededRandom(20261228);

        int[] LevelsAt(int stars) => [.. Enumerable.Range(0, 200).Select(_ => MonsterPool.Meet(rows, 2, 1, "A", random, stars, levelBonus: 12)!.Level).Distinct().Order()];

        Assert.Equal([13, 14], LevelsAt(stars: 2));
        Assert.Equal((13, 42), (LevelsAt(stars: 3)[0], LevelsAt(stars: 3)[^1]));
        Assert.Null(MonsterPool.Meet(rows, 2, 3, "A", random, 1, 0));
        Assert.Null(MonsterPool.Meet(rows, 1, 1, "A", random, 1, 0));
        Assert.Null(MonsterPool.Meet([Row(Monster("npc") with { Npc = true }, 2, 1, 1, 1)], 2, 1, "npc", random, 1, 0));
    }

    // 牠的列都要更高的星數時照樣遇得到（牠在這裡有列）
    [Fact]
    public void A_chosen_monster_of_a_higher_star_is_still_met() =>
        Assert.Equal(30, MonsterPool.Meet([Row(Monster("A"), 2, 1, 30, 30, minimumStars: 3)], 2, 1, "A", new ScriptedRandom(0.0), stars: 1, levelBonus: 0)!.Level);

    // 等級固定的列加級時也不多擲
    [Fact]
    public void The_bonus_draws_nothing()
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 1, 1, 2, 2)];
        var random = new ScriptedRandom(0.0, 0.0, 0.0);

        Assert.Equal(28, MonsterPool.Pick(rows, 1, 1, random, stars: 3, levelBonus: 26).Level);
        Assert.Equal(2, random.Consumed);
    }

    // 「A row appears from its minimum stars」
    [Theory]
    [InlineData(1, new[] { "A" })]
    [InlineData(2, new[] { "A" })]
    [InlineData(3, new[] { "A", "B" })]
    public void A_row_appears_from_its_minimum_stars(int stars, string[] expected)
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 1, 1, 1, 1), Row(Monster("B"), 1, 1, 1, 1, minimumStars: 3)];

        Assert.Equal(expected, Ids(MonsterPool.Candidates(rows, 1, 1, roll: 0, stars: stars)));
    }

    // 沒有候選、退回整個地點時，也只看算數的列
    [Fact]
    public void The_fallback_skips_rows_above_the_stars()
    {
        PlaceEncounter[] rows = [Row(Monster("A", meet: 90), 1, 1, 1, 1), Row(Monster("B"), 1, 2, 1, 1, minimumStars: 2)];

        Assert.Equal(["A"], Ids(MonsterPool.Candidates(rows, 1, 1, roll: 0, stars: 1)));
        Assert.Equal(["A", "B"], Ids(MonsterPool.Candidates(rows, 1, 1, roll: 0, stars: 2)));
    }

    // 不分區時同一隻怪的幾列合成一隻，星數不到的列不併進等級範圍
    [Fact]
    public void Merging_skips_rows_above_the_stars()
    {
        var a = Monster("A");
        PlaceEncounter[] rows = [Row(a, 1, 1, 1, 2), Row(a, 1, 2, 8, 9, minimumStars: 2)];

        Assert.Equal([new EncounterCandidate(a, 1, 2)], MonsterPool.Candidates(rows, 1, null, roll: 0, stars: 1));
        Assert.Equal([new EncounterCandidate(a, 1, 9)], MonsterPool.Candidates(rows, 1, null, roll: 0, stars: 2));
    }

    // 全域的列照角色所在大區的星數
    [Fact]
    public void A_global_row_needs_the_stars_too()
    {
        PlaceEncounter[] rows = [Row(Monster("A"), 1, 1, 1, 1), Row(Monster("G"), 0, null, 1, 1, minimumStars: 2)];

        Assert.Equal(["A"], Ids(MonsterPool.Candidates(rows, 1, 1, roll: 0, stars: 1)));
        Assert.Equal(["A", "G"], Ids(MonsterPool.Candidates(rows, 1, 1, roll: 0, stars: 2)));
    }
}
