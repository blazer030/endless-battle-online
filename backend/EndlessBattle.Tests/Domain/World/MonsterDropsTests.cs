using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

public class MonsterDropsTests
{
    // 兩列 Lv 1～3、10～12 遇到時合成 1～12；2 星加 12 級。掉落的等級範圍碰到最低～最高就算，落在兩列中間的空檔也算
    [Theory]
    [InlineData(5, 8, "1")]
    [InlineData(17, 20, "2")]
    [InlineData(12, 13, "1 2")]
    [InlineData(25, null, "")]
    [InlineData(null, null, "1 2")]
    public void ByStar_TakesTheLevelsFromTheLowestToTheHighest(int? minimum, int? maximum, string stars)
    {
        var monster = new MonsterDefinition(
            "a", "A", HealthPoints: 1, ManaPoints: 0, Attack: 1, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 1, Spirit: 0, Element: 0, Meet: 0,
            Drops: [new DropEntry("herb", 1, minimum, maximum)]) { Experience = 0 };
        PlaceEncounter[] rows = [TestEncounters.Row(monster, 1, 1, 1, 3), TestEncounters.Row(monster, 1, 2, 10, 12)];

        var drops = MonsterDrops.ByStar([AreaStar.First, new AreaStar(12, 1)], rows);

        Assert.Equal(stars, string.Join(" ", drops.Select(drop => drop.Star)));
    }
}
