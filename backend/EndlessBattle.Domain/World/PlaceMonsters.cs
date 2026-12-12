using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

public enum MonsterFrequency
{
    Common,
    Rare,
}

public sealed record PlaceMonster(MonsterDefinition Monster, MonsterFrequency Frequency);

// 地點面板列的怪物：站在該小地區（subPlace 為 null 時是整個地點）一般遇敵會遇到的怪物，含全域怪物；NPC 與任務怪不列。
// 遇敵率 Meet 0 的每次遇敵都在候選裡，算常見；其餘要擲到才出現，算稀有。常見在前、再依等級、再依內容順序
public static class PlaceMonsters
{
    public static IReadOnlyList<PlaceMonster> For(IReadOnlyList<MonsterDefinition> placeMonsters, int placeId, int? subPlace) =>
        placeMonsters
            .Where(monster => !monster.Npc && monster.MissionId is null && InSubPlace(monster, placeId, subPlace))
            .Select(monster => new PlaceMonster(monster, monster.Meet == 0 ? MonsterFrequency.Common : MonsterFrequency.Rare))
            .OrderBy(entry => entry.Frequency)
            .ThenBy(entry => entry.Monster.Level)
            .ToList();

    private static bool InSubPlace(MonsterDefinition monster, int placeId, int? subPlace) =>
        monster.PlaceId == MonsterPool.GlobalPlaceId
        || (monster.PlaceId == placeId && (subPlace is null || monster.SubPlaces.Count == 0 || monster.SubPlaces.Contains(subPlace.Value)));
}
