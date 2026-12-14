using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Admin.Content;

// 寵物蛋一定要有地點、其他道具不能有，一個地點只有一顆蛋；規則與內容載入相同，存檔前就拒絕
public sealed class ItemEggPlaceCheck(IContentRecordStore<ItemRecord> items) : IContentRecordCheck<ItemRecord>
{
    public async Task<ContentFieldError?> FindErrorAsync(ItemRecord record, CancellationToken cancellationToken)
    {
        var isEgg = record.ConsumableKind == ConsumableKind.PetEgg;
        if (isEgg && record.EggPlaceId is null)
        {
            return new ContentFieldError("eggPlaceId", "寵物蛋要有地點");
        }

        if (!isEgg && record.EggPlaceId is not null)
        {
            return new ContentFieldError("eggPlaceId", "只有寵物蛋有地點");
        }

        if (record.EggPlaceId is not { } placeId)
        {
            return null;
        }

        var other = (await items.ReadAsync(cancellationToken)).FirstOrDefault(item => item.Id != record.Id && item.EggPlaceId == placeId);
        return other is null ? null : new ContentFieldError("eggPlaceId", $"地點 {placeId} 已經有寵物蛋：{other.Id}");
    }
}
