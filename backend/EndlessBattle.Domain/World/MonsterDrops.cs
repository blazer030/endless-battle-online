using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

public static class MonsterDrops
{
    // 同一隻怪在一個地點的遭遇列，在大區每顆星掉得到的：那一星的掉落裡，遇得到的等級（含加級）有一級會掉的；照星數排
    public static IEnumerable<(DropEntry Drop, int Star)> ByStar(IReadOnlyList<AreaStar> stars, IReadOnlyList<PlaceEncounter> encounters) =>
        stars.SelectMany((star, index) =>
        {
            var number = index + 1;
            var levels = encounters
                .Select(encounter => encounter.Row)
                .Where(row => row.MinimumStars <= number)
                .SelectMany(row => Enumerable.Range(row.MinimumLevel + star.LevelBonus, row.MaximumLevel - row.MinimumLevel + 1))
                .ToHashSet();
            return encounters[0].Monster.DropsAtStar(number).Where(drop => levels.Any(drop.DropsAt)).Select(drop => (drop, number));
        });
}
