using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.World;

public static class MonsterPool
{
    public const int GlobalPlaceId = 0;

    // WOG：擲一次 rand(0,100)，遇敵率 Meet 不高於它、且這個分區（沒有分區時是整個地點）或全域有列的怪物入選；
    // 沒有候選時退回該地點全部的列（含全域），不看 Meet 與分區。
    // 任務怪只在其任務屬於 activeMissionIds 時才算數，兩個分支都一樣。同一隻怪的幾列合成一個候選，依列的順序。
    // stars 是地點所在大區選的星數，不到 MinimumStars 的列（含全域）在兩個分支都不算數
    public static IReadOnlyList<EncounterCandidate> Candidates(
        IReadOnlyList<PlaceEncounter> encounters,
        int placeId,
        int? subPlace,
        int roll,
        IReadOnlySet<string>? activeMissionIds = null,
        int stars = 1)
    {
        var eligible = encounters
            .Where(encounter => InPlace(encounter.Row, placeId) && encounter.Row.MinimumStars <= stars && IsEligible(encounter.Monster, activeMissionIds))
            .ToList();
        var matched = eligible
            .Where(encounter => encounter.Monster.Meet <= roll && InSubPlace(encounter.Row, subPlace))
            .ToList();
        return Merge(matched.Count > 0 ? matched : eligible);
    }

    // 先選怪物、再擲等級；最低等於最高時不取亂數，星數的加級直接加在擲出的等級上
    public static MetMonster Pick(
        IReadOnlyList<PlaceEncounter> encounters,
        int placeId,
        int? subPlace,
        IRandomSource random,
        IReadOnlySet<string>? activeMissionIds = null,
        int stars = 1,
        int levelBonus = 0)
    {
        if (encounters.Count == 0)
        {
            throw new InvalidOperationException("地區沒有任何怪物");
        }

        var candidates = Candidates(encounters, placeId, subPlace, PhpRandom.Between(random, 0, 100), activeMissionIds, stars);
        if (candidates.Count == 0)
        {
            throw new InvalidOperationException("地區沒有任何可遇到的怪物");
        }

        return Met(candidates[random.NextInt(candidates.Count)], random, levelBonus);
    }

    // 指定遇到哪一隻（規格 battle-simulation「A fight against a chosen monster can be simulated」）：等級和 Pick 選到牠時一樣擲；
    // 有現在這個星數遇得到的列就只照那些列。這裡沒有牠的列、或牠是不戰鬥的 NPC 時是 null
    public static MetMonster? Meet(
        IReadOnlyList<PlaceEncounter> encounters, int placeId, int? subPlace, string monsterId, IRandomSource random, int stars, int levelBonus)
    {
        var rows = encounters
            .Where(encounter => encounter.Monster.Id == monsterId && !encounter.Monster.Npc && InPlace(encounter.Row, placeId) && InSubPlace(encounter.Row, subPlace))
            .ToList();
        var reachable = rows.Where(encounter => encounter.Row.MinimumStars <= stars).ToList();
        return Merge(reachable.Count > 0 ? reachable : rows) is [var candidate] ? Met(candidate, random, levelBonus) : null;
    }

    private static MetMonster Met(EncounterCandidate candidate, IRandomSource random, int levelBonus)
    {
        var level = candidate.MinimumLevel == candidate.MaximumLevel
            ? candidate.MinimumLevel
            : PhpRandom.Between(random, candidate.MinimumLevel, candidate.MaximumLevel);
        return new MetMonster(candidate.Monster, level + levelBonus);
    }

    internal static List<EncounterCandidate> Merge(IEnumerable<PlaceEncounter> encounters) =>
        encounters
            .GroupBy(encounter => encounter.Monster.Id)
            .Select(rows => new EncounterCandidate(
                rows.First().Monster, rows.Min(row => row.Row.MinimumLevel), rows.Max(row => row.Row.MaximumLevel)))
            .ToList();

    private static bool IsEligible(MonsterDefinition monster, IReadOnlySet<string>? activeMissionIds) =>
        monster.MissionId is null || (activeMissionIds?.Contains(monster.MissionId) ?? false);

    public static bool InPlace(EncounterRow row, int placeId) =>
        row.PlaceId == GlobalPlaceId || row.PlaceId == placeId;

    // 全域的列與沒有分區的地點的列不看分區
    internal static bool InSubPlace(EncounterRow row, int? subPlace) =>
        subPlace is null || row.SubPlace is null || row.SubPlace == subPlace;
}
