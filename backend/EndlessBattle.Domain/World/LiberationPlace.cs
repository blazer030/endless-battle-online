namespace EndlessBattle.Domain.World;

// 解放任務的擊殺目標在這個大區的哪裡打得到
public static class LiberationPlace
{
    // 照大區的地點順序，第一個在 stars 星時遇得到目標（目標有最低等級時，加級後的最高等級要到）的地點；都遇不到時 null。
    // 全域的列每個地點都算有
    public static int? Find(AreaDefinition area, IReadOnlyList<EncounterRow> encounters, LiberationKill kill, int stars)
    {
        var levelBonus = area.Stars[stars - 1].LevelBonus;
        var rows = encounters
            .Where(row => row.MonsterId == kill.MonsterId
                && row.MinimumStars <= stars
                && row.MaximumLevel + levelBonus >= (kill.MinimumMonsterLevel ?? MonsterLevel.MinimumLevel))
            .ToList();
        return area.PlaceIds.Select(placeId => (int?)placeId)
            .FirstOrDefault(placeId => rows.Any(row => MonsterPool.InPlace(row, placeId!.Value)));
    }
}
