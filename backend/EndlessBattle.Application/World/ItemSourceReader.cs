using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// 道具的取得方式，掉落地點的建議等級照這個角色選的星數；鐵舖與任務板共用
public sealed class ItemSourceReader(IAreaStarsRepository areaStars, IGameContent content)
{
    public async Task<ItemSourceFinder> ForAsync(Character character, CancellationToken cancellationToken)
    {
        var stored = await areaStars.ListAsync(character.Id, cancellationToken);
        var levelBonuses = content.AllAreas.ToDictionary(area => area.Id, area => area.Stars[AreaStars.Of(area, stored).Selected - 1].LevelBonus);
        var starCounts = content.AllAreas.ToDictionary(area => area.Id, area => area.Stars.Count);
        return new ItemSourceFinder(
            content.AllPlaces,
            content.AllEncounters.Select(row => new PlaceEncounter(row, content.GetMonster(row.MonsterId))).ToList(),
            content.HonourShop,
            content.AllRecipes,
            content.RefineStoneRecipes,
            content.AllItems,
            areaId => levelBonuses[areaId],
            areaId => starCounts[areaId]);
    }
}
