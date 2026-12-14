namespace EndlessBattle.Application.Admin.Content;

// 任務怪不能寫成可孵；改了之後地區蛋的地點不能沒有可孵的怪。規則與內容載入相同，存檔前就拒絕
public sealed class MonsterHatchCheck(
    IContentRecordStore<MonsterRecord> monsters,
    IContentRecordStore<ItemRecord> items,
    IContentRecordStore<EncounterRecord> encounters) : IContentRecordCheck<MonsterRecord>
{
    public async Task<ContentFieldError?> FindErrorAsync(MonsterRecord record, CancellationToken cancellationToken)
    {
        if (record.ExclusiveMissionId is not null && record.Hatchable == true)
        {
            return new ContentFieldError("hatchable", $"任務 {record.ExclusiveMissionId} 的怪物不能孵化");
        }

        var byId = (await monsters.ReadAsync(cancellationToken)).ToDictionary(monster => monster.Id);
        byId[record.Id] = record;
        var rows = await encounters.ReadAsync(cancellationToken);
        var eggPlaces = (await items.ReadAsync(cancellationToken)).Select(item => item.EggPlaceId).OfType<int>().ToHashSet();
        var emptied = rows
            .Where(row => row.MonsterId == record.Id && eggPlaces.Contains(row.PlaceId))
            .Select(row => row.PlaceId)
            .FirstOrDefault(placeId => !rows.Any(row =>
                row.PlaceId == placeId && byId.TryGetValue(row.MonsterId, out var monster) && monster.EffectiveHatchable));
        return emptied == 0 ? null : new ContentFieldError("hatchable", $"地點 {emptied} 的寵物蛋會沒有可孵的怪");
    }
}
