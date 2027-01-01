using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

public static class MonsterDrops
{
    // 同一隻怪在一個地點的遭遇列，在大區每顆星掉得到的：那一星的掉落裡，等級範圍碰到牠最低～最高等級（含加級）的；照星數排。
    // 最低～最高跟遇敵時合併各列的算法一樣（MonsterPool.Merge），所以兩列中間的空檔也算。
    // 這個最低～最高是整個地點的；選了小地區時只遇得到那個小地區的等級
    public static IEnumerable<(DropEntry Drop, int Star)> ByStar(IReadOnlyList<AreaStar> stars, IReadOnlyList<PlaceEncounter> encounters) =>
        stars.SelectMany((star, index) =>
        {
            var number = index + 1;
            return MonsterPool.Merge(encounters.Where(encounter => encounter.Row.MinimumStars <= number))
                .SelectMany(met => met.Monster.DropsAtStar(number)
                    .Where(drop => drop.DropsWithin(met.MinimumLevel + star.LevelBonus, met.MaximumLevel + star.LevelBonus)))
                .Select(drop => (drop, number));
        });
}
