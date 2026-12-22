using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

public enum MonsterFrequency
{
    Common,
    Rare,
}

// 等級是這隻怪在這裡的列合起來的區間（最低取最小、最高取最大）
public sealed record PlaceMonster(MonsterDefinition Monster, int MinimumLevel, int MaximumLevel, MonsterFrequency Frequency)
{
    // 區間中間的等級（捨去小數），平衡報告用這一級來打
    public int MiddleLevel => (MinimumLevel + MaximumLevel) / 2;
}

// 地點面板列的怪物：站在該小地區（subPlace 為 null 時是整個地點）一般遇敵會遇到的怪物，含全域的列；NPC 與任務怪不列。
// 遇敵率 Meet 0 的每次遇敵都在候選裡，算常見；其餘要擲到才出現，算稀有。常見在前、再依最低等級、再依內容順序（列的順序）。
// stars、levelBonus 是地點所在大區選的星數與加級：不到 MinimumStars 的列不算，等級加 levelBonus
public static class PlaceMonsters
{
    public static IReadOnlyList<PlaceMonster> For(IReadOnlyList<PlaceEncounter> encounters, int placeId, int? subPlace, int stars = 1, int levelBonus = 0) =>
        MonsterPool.Merge(encounters.Where(encounter =>
                !encounter.Monster.Npc
                && encounter.Monster.MissionId is null
                && encounter.Row.MinimumStars <= stars
                && MonsterPool.InPlace(encounter.Row, placeId)
                && MonsterPool.InSubPlace(encounter.Row, subPlace)))
            .Select(candidate => new PlaceMonster(
                candidate.Monster,
                candidate.MinimumLevel + levelBonus,
                candidate.MaximumLevel + levelBonus,
                candidate.Monster.Meet == 0 ? MonsterFrequency.Common : MonsterFrequency.Rare))
            .OrderBy(entry => entry.Frequency)
            .ThenBy(entry => entry.MinimumLevel)
            .ToList();
}
