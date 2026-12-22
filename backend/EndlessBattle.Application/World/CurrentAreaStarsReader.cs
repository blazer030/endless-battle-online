using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// Selected 是目前選的星數、Total 是這個大區共幾顆星；LiberationReady 是下一顆星的解放任務現在就能完成
public sealed record CurrentAreaStars(int Selected, int Total, bool LiberationReady);

// 冒險主畫面沒有世界清單，所在大區的星數跟著結算與移動的回應給
public sealed class CurrentAreaStarsReader(
    IAreaStarsRepository areaStars, IInventoryRepository inventory, IEquipmentRepository equipment, IGameContent content)
{
    // character 是請求完成後的角色
    public async Task<CurrentAreaStars> ReadAsync(Character character, CancellationToken cancellationToken)
    {
        if (content.AllPlaces.FirstOrDefault(place => place.Id == character.PlaceId) is not { } place)
        {
            return new CurrentAreaStars(1, 1, LiberationReady: false);
        }

        var area = content.GetArea(place.AreaId);
        var stars = AreaStars.Of(area, await areaStars.ListAsync(character.Id, cancellationToken));
        return new CurrentAreaStars(stars.Selected, area.Stars.Count, await ReadyAsync(character.Id, area, stars, cancellationToken));
    }

    // 擊殺還沒滿就不用讀背包：看著冒險時每一場都會問
    private async Task<bool> ReadyAsync(long characterId, AreaDefinition area, AreaStars stars, CancellationToken cancellationToken) =>
        stars.NextLiberation(area) is { } liberation
        && liberation.KillsFull(stars)
        && liberation.Ready(stars, Delivery.Owned((await BagReader.LoadAsync(inventory, equipment, characterId, cancellationToken)).Bag));
}
