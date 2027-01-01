using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Admin.Content;

// 星數、解放任務、「幾星以上」與掉落等級的規則與內容載入相同，存檔前就拒絕，不寫草稿
public sealed class AreaStarsCheck(
    IContentRecordStore<EncounterRecord> encounters,
    IContentRecordStore<MonsterRecord> monsters,
    IContentRecordStore<ItemRecord> items) : IContentRecordCheck<AreaRecord>
{
    public async Task<ContentFieldError?> FindErrorAsync(AreaRecord record, CancellationToken cancellationToken)
    {
        var area = new AreaDefinition(record.Id, record.Name, record.PlaceIds, record.ExperienceMultiplier) { Stars = record.Stars.Select(ToStar).ToList() };
        if (AreaStarRules.FindProblem(area.Stars) is { } problem)
        {
            return ToError(problem);
        }

        var rows = (await encounters.ReadAsync(cancellationToken)).Select(LiberationFields.ToRow).ToList();
        var beyond = rows.FirstOrDefault(row => record.PlaceIds.Contains(row.PlaceId) && EncounterStarRules.FindProblem(row, area.Stars.Count) is not null);
        if (beyond is not null)
        {
            return new ContentFieldError("stars", $"{beyond.Description}要 {beyond.MinimumStars} 星才出現，星數不能比它少");
        }

        var missionMonsters = (await monsters.ReadAsync(cancellationToken)).ToDictionary(monster => monster.Id, monster => monster.ExclusiveMissionId is not null);
        var itemIds = (await items.ReadAsync(cancellationToken)).Select(item => item.Id).ToHashSet();
        var target = AreaStarRules.FindTargetProblem(
            area,
            rows,
            monsterId => monsterId is not null && missionMonsters.TryGetValue(monsterId, out var mission) ? mission : null,
            itemId => itemId is not null && itemIds.Contains(itemId));
        return target is null ? null : ToError(target);
    }

    private static ContentFieldError ToError(AreaStarProblem problem) =>
        new(problem.StarIndex is { } index ? $"stars[{index}].{problem.Field}" : "stars", problem.Description);

    private static AreaStar ToStar(AreaStarRecord star) => new(
        star.LevelBonus,
        star.ExperienceMultiplier,
        star.Liberation is not { } liberation ? null : new LiberationMission(
            liberation.Title,
            liberation.Kills.Select(kill => new LiberationKill(kill.MonsterId, kill.Count, kill.MinimumMonsterLevel)).ToList(),
            liberation.Deliver.Select(delivery => new ItemQuantity(delivery.ItemId, delivery.Quantity)).ToList()));
}

public sealed class EncounterStarsCheck(
    IContentRecordStore<AreaRecord> areas,
    IContentRecordStore<EncounterRecord> encounters,
    IContentRecordStore<MonsterRecord> monsters) : IContentRecordCheck<EncounterRecord>
{
    public async Task<ContentFieldError?> FindErrorAsync(EncounterRecord record, CancellationToken cancellationToken)
    {
        // 地點還不屬於任何大區時由載入程式回報，這裡只擋最多星數
        var area = (await areas.ReadAsync(cancellationToken)).FirstOrDefault(area => area.PlaceIds.Contains(record.PlaceId));
        if (EncounterStarRules.FindProblem(LiberationFields.ToRow(record), area?.Stars.Count ?? AreaStar.MaximumStars) is { } problem)
        {
            return new ContentFieldError("minimumStars", problem);
        }

        // 全域的列不影響地點有沒有自己的怪
        if (record.MinimumStars == 1 || record.PlaceId == MonsterPool.GlobalPlaceId)
        {
            return null;
        }

        var rows = (await encounters.ReadAsync(cancellationToken)).Where(row => row.Id != record.Id).Append(record).Select(LiberationFields.ToRow).ToList();
        var missionMonsters = (await monsters.ReadAsync(cancellationToken)).Where(monster => monster.ExclusiveMissionId is not null).Select(monster => monster.Id).ToHashSet();
        return EncounterStarRules.FindMissingFirstStar(record.PlaceId, rows, missionMonsters.Contains) is null
            ? null
            : new ContentFieldError("minimumStars", $"地點 {record.PlaceId} 在 1 星時會沒有自己的怪物");
    }
}

public sealed class MonsterDropLevelCheck : IContentRecordCheck<MonsterRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(MonsterRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(LiberationFields.FindDropLevelError(record.Drops));
}

public sealed class MonsterStarsCheck : IContentRecordCheck<MonsterRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(MonsterRecord record, CancellationToken cancellationToken) => Task.FromResult(FindError(record.Stars));

    private static ContentFieldError? FindError(IReadOnlyList<MonsterStarRecord> stars) =>
        MonsterStarSettings.FindStarProblem([.. stars.Select(star => star.Star)]) is var (at, message)
            ? new ContentFieldError($"stars[{at}].star", $"第 {at + 1} 筆的 {message}")
            : stars.Select((star, index) => LiberationFields.FindDropLevelError(star.Drops, $"stars[{index}].")).FirstOrDefault(error => error is not null);
}

public sealed class PlaceDropLevelCheck : IContentRecordCheck<PlaceRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(PlaceRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(LiberationFields.FindDropLevelError(record.Drops));
}

internal static class LiberationFields
{
    public static EncounterRow ToRow(EncounterRecord record) =>
        new(record.PlaceId, record.SubPlace, record.MonsterId, record.MinimumLevel, record.MaximumLevel, record.MinimumStars);

    public static ContentFieldError? FindDropLevelError(IReadOnlyList<MonsterDropRecord> drops, string prefix = "") =>
        drops
            .Select((drop, index) => new DropEntry(drop.ItemId, drop.DropRarity, drop.MinimumMonsterLevel, drop.MaximumMonsterLevel).FindLevelProblem() is var (field, message)
                ? new ContentFieldError($"{prefix}drops[{index}].{field}", $"掉落 {drop.ItemId} 的 {message}")
                : null)
            .FirstOrDefault(error => error is not null);
}
