using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.World;

// 一種道具拿得到的地方；全部都沒有就是目前沒有取得方式。
// Boxes 是開得出它的精鍊寶盒（只有精鍊石有）。
// RecipeIds 是做得出它的所有配方：內容配方在前，再來往上合、基本石合成
public sealed record ItemSources(
    IReadOnlyList<DropPlace> Drops, ShopSource? Shop, string? HonourExchangeId, IReadOnlyList<string> RecipeIds,
    IReadOnlyList<RefineBoxSource> Boxes)
{
    public static readonly ItemSources None = new([], null, null, [], []);
}

// SubPlace 只在確定要去某一個小地區才打得到時有值；RecommendedMinimum 含所選星數的加級
public sealed record DropPlace(PlaceDefinition Place, int? SubPlace, int RecommendedMinimum);

// HonourExchangeId 是第一個給這個寶盒的勳章兌換，沒有時 null
public sealed record RefineBoxSource(ItemDefinition Box, string? HonourExchangeId);

public sealed record ShopSource(int Level, long Price);

// levelBonusOf：大區 id → 角色在那個大區選的星數的加級；starCountOf：大區 id → 那個大區有幾顆星
public sealed class ItemSourceFinder(
    IReadOnlyList<PlaceDefinition> places,
    IReadOnlyList<PlaceEncounter> encounters,
    IReadOnlyList<HonourExchange> honourShop,
    IReadOnlyList<Recipe> recipes,
    IReadOnlyList<Recipe> refineStoneRecipes,
    IReadOnlyList<ItemDefinition> items,
    Func<string, int> levelBonusOf,
    Func<string, int> starCountOf)
{
    // 怪物的掉落：道具 → 掉它的怪物出現的每一列與那一列的哪顆星會掉
    private readonly ILookup<string, (EncounterRow Row, int Star)> monsterDrops = encounters
        .SelectMany(encounter => Enumerable.Range(encounter.Row.MinimumStars, AreaStar.MaximumStars - encounter.Row.MinimumStars + 1)
            .SelectMany(star => encounter.Monster.DropsAtStar(star).Select(drop => (drop.ItemId, Source: (encounter.Row, star)))))
        .ToLookup(pair => pair.ItemId, pair => pair.Source);

    private readonly IReadOnlyList<ItemDefinition> refineBoxes = items.Where(item => item.Consumable == ConsumableKind.RefineBox).ToList();

    public ItemSources Of(ItemDefinition item) => new(
        DropsOf(item.Id),
        item.ShopSellable ? new ShopSource(item.ShopLevel, item.Price) : null,
        HonourExchangeOf(item.Id),
        recipes.Concat(refineStoneRecipes).Where(recipe => recipe.ResultItemId == item.Id).Select(recipe => recipe.Id).ToList(),
        BoxesOf(item));

    private string? HonourExchangeOf(string itemId) => honourShop.FirstOrDefault(exchange => exchange.ItemId == itemId)?.Id;

    private IReadOnlyList<RefineBoxSource> BoxesOf(ItemDefinition item) => refineBoxes
        .Where(box => ConsumableUse.Gives(box, item))
        .Select(box => new RefineBoxSource(box, HonourExchangeOf(box.Id)))
        .ToList();

    // OrderBy 是穩定排序：下限相同時維持內容順序
    private IReadOnlyList<DropPlace> DropsOf(string itemId)
    {
        var sources = monsterDrops[itemId].ToList();
        return places
            .Select(place => (
                Place: place,
                Listed: place.Drops.Any(drop => drop.ItemId == itemId),
                // 全域的遭遇列每個地點都算；大區沒有的星數不算
                Rows: sources
                    .Where(source => (source.Row.PlaceId == place.Id || source.Row.PlaceId == MonsterPool.GlobalPlaceId) && source.Star <= starCountOf(place.AreaId))
                    .Select(source => source.Row)
                    .ToList()))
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
