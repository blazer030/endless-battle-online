using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 region-liberation「The official content carries draft stars and demonstration liberation missions」
public class OfficialLiberationContentTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    public static TheoryData<string> Areas => [.. Content.AllAreas.Select(area => area.Id)];

    [Fact]
    public void The_five_areas_are_the_ones_of_the_official_content() =>
        Assert.Equal(["central", "magic", "jungle", "doom", "restricted"], Content.AllAreas.Select(area => area.Id));

    [Theory]
    [MemberData(nameof(Areas))]
    public void Every_area_has_five_stars(string areaId) =>
        Assert.Equal(
            [(0, 1), (12, 1.2), (26, 1.4), (43, 1.7), (63, 2)],
            Content.GetArea(areaId).Stars.Select(star => (star.LevelBonus, star.ExperienceMultiplier)));

    // 目標是第一個地點在 1 星時怪物清單裡的一隻常見怪，每顆星同一隻；第 3～5 星的最低等級是在前一星遇到牠時的最低等級
    [Theory]
    [MemberData(nameof(Areas))]
    public void Every_star_after_the_first_asks_for_30_of_one_common_monster_of_the_first_place(string areaId)
    {
        var area = Content.GetArea(areaId);
        var targetId = Assert.Single(area.Stars.Skip(1).SelectMany(star => star.Liberation!.Kills).Select(kill => kill.MonsterId).Distinct());
        var target = Assert.Single(
            PlaceMonsters.For(Content.EncountersOf(area.PlaceIds[0]), area.PlaceIds[0], subPlace: null), entry => entry.Monster.Id == targetId);
        Assert.Equal(MonsterFrequency.Common, target.Frequency);
        Assert.Null(area.Stars[0].Liberation);
        foreach (var number in Enumerable.Range(2, 4))
        {
            var liberation = area.Stars[number - 1].Liberation!;
            Assert.Equal($"解放{area.Name}・{number} 星", liberation.Title);
            Assert.Equal(
                new LiberationKill(target.Monster.Id, 30, number == 2 ? null : target.MinimumLevel + area.Stars[number - 2].LevelBonus),
                Assert.Single(liberation.Kills));
        }
    }

    // 鑰匙照禁區地點的順序，一星一種；其他大區沒有繳交
    [Theory]
    [MemberData(nameof(Areas))]
    public void Only_the_restricted_area_asks_for_keys(string areaId)
    {
        var deliveries = Content.GetArea(areaId).Stars.Skip(1).SelectMany(star => star.Liberation!.Deliver).Select(delivery => (delivery.ItemId, delivery.Quantity));

        Assert.Equal(areaId == "restricted" ? [("item-1338", 1), ("item-1339", 1), ("item-1405", 1), ("item-1522", 1)] : [], deliveries);
    }

    [Fact]
    public void Encounters_and_drops_do_not_use_the_new_limits()
    {
        Assert.All(Content.AllEncounters, row => Assert.Equal(1, row.MinimumStars));
        Assert.All(
            Content.AllMonsters.SelectMany(monster => monster.Drops).Concat(Content.AllPlaces.SelectMany(place => place.Drops)),
            drop => Assert.Equal((null, null), (drop.MinimumMonsterLevel, drop.MaximumMonsterLevel)));
    }
}
