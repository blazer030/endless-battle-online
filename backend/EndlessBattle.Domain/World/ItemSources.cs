using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.World;

// 一種道具拿得到的地方；四樣都沒有就是目前沒有取得方式
public sealed record ItemSources(IReadOnlyList<DropPlace> Drops, ShopSource? Shop, string? HonourExchangeId, string? RecipeId);

// SubPlace 只在確定要去某一個小地區才打得到時有值；RecommendedMinimum 含所選星數的加級
public sealed record DropPlace(PlaceDefinition Place, int? SubPlace, int RecommendedMinimum);

public sealed record ShopSource(int Level, long Price);

// levelBonusOf：大區 id → 角色在那個大區選的星數的加級
public sealed class ItemSourceFinder(
    IReadOnlyList<PlaceDefinition> places,
    IReadOnlyList<PlaceEncounter> encounters,
    IReadOnlyList<HonourExchange> honourShop,
    IReadOnlyList<Recipe> recipes,
    Func<string, int> levelBonusOf)
{
    // 怪物的掉落：道具 → 掉它的怪物出現的每一列
    private readonly ILookup<string, EncounterRow> monsterDrops = encounters
        .SelectMany(encounter => encounter.Monster.Drops.Select(drop => (drop.ItemId, encounter.Row)))
        .ToLookup(pair => pair.ItemId, pair => pair.Row);

    public ItemSources Of(ItemDefinition item) => new(
        DropsOf(item.Id),
        item.ShopSellable ? new ShopSource(item.ShopLevel, item.Price) : null,
        honourShop.FirstOrDefault(exchange => exchange.ItemId == item.Id)?.Id,
        recipes.FirstOrDefault(recipe => recipe.ResultItemId == item.Id)?.Id);

    // OrderBy 是穩定排序：下限相同時維持內容順序
    private IReadOnlyList<DropPlace> DropsOf(string itemId)
    {
        var rows = monsterDrops[itemId].ToList();
        return places
            .Select(place => (
                Place: place,
                Listed: place.Drops.Any(drop => drop.ItemId == itemId),
                // 全域的遭遇列每個地點都算
                Rows: rows.Where(row => row.PlaceId == place.Id || row.PlaceId == MonsterPool.GlobalPlaceId).ToList()))
            .Where(candidate => candidate.Listed || candidate.Rows.Count > 0)
            .Select(candidate => new DropPlace(
                candidate.Place,
                candidate.Listed ? null : OnlySubPlace(candidate.Rows),
                PlaceRecommendation.RangeOf(candidate.Place, levelBonusOf(candidate.Place.AreaId)).Minimum))
            .OrderBy(drop => drop.RecommendedMinimum)
            .ToList();
    }

    private static int? OnlySubPlace(IReadOnlyList<EncounterRow> rows) =>
        rows.All(row => row.SubPlace == rows[0].SubPlace) ? rows[0].SubPlace : null;
}
