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

// levelBonusOf：大區 id → 角色在那個大區選的星數的加級；starsOf：大區 id → 那個大區的每顆星
public sealed class ItemSourceFinder(
    IReadOnlyList<PlaceDefinition> places,
    IReadOnlyList<PlaceEncounter> encounters,
    IReadOnlyList<HonourExchange> honourShop,
    IReadOnlyList<Recipe> recipes,
    IReadOnlyList<Recipe> refineStoneRecipes,
    IReadOnlyList<ItemDefinition> items,
    Func<string, int> levelBonusOf,
    Func<string, IReadOnlyList<AreaStar>> starsOf)
{
    // 怪物的掉落：地點與道具 → 那裡（含全域）給得出它的遭遇列
    private readonly ILookup<(int PlaceId, string ItemId), EncounterRow> monsterDrops = places
        .SelectMany(place => encounters
            .Where(encounter => MonsterPool.InPlace(encounter.Row, place.Id))
            .GroupBy(encounter => encounter.Monster.Id)
            .SelectMany(rows => MonsterDrops.ByStar(starsOf(place.AreaId), [.. rows])
                .GroupBy(drop => drop.Drop.ItemId)
                .SelectMany(drops => RowsGiving([.. drops], [.. rows.Select(encounter => encounter.Row)], starsOf(place.AreaId))
                    .Select(row => (Key: (place.Id, drops.Key), Row: row)))))
        .ToLookup(pair => pair.Key, pair => pair.Row);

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
    private IReadOnlyList<DropPlace> DropsOf(string itemId) => places
        .Select(place => (
            Place: place,
            Listed: place.Drops.Any(drop => drop.ItemId == itemId),
            Rows: monsterDrops[(place.Id, itemId)].ToList()))
        .Where(candidate => candidate.Listed || candidate.Rows.Count > 0)
        .Select(candidate => new DropPlace(
            candidate.Place,
            candidate.Listed ? null : OnlySubPlace(candidate.Rows),
            PlaceRecommendation.RangeOf(candidate.Place, levelBonusOf(candidate.Place.AreaId)).Minimum))
        .OrderBy(drop => drop.RecommendedMinimum)
        .ToList();

    // 同一隻怪的遭遇列裡，自己的等級（含加級）在某顆星碰得到掉落範圍的；沒有單獨一列碰得到（範圍落在兩列中間）時，會掉的星數遇得到的都算
    private static IReadOnlyList<EncounterRow> RowsGiving(
        IReadOnlyList<(DropEntry Drop, int Star)> drops, IReadOnlyList<EncounterRow> rows, IReadOnlyList<AreaStar> stars)
    {
        var met = rows.Where(row => drops.Any(drop => row.MinimumStars <= drop.Star)).ToList();
        var reaching = met.Where(row => drops.Any(drop => row.MinimumStars <= drop.Star && Reaches(row, drop.Drop, stars[drop.Star - 1].LevelBonus))).ToList();
        return reaching.Count > 0 ? reaching : met;
    }

    private static bool Reaches(EncounterRow row, DropEntry drop, int levelBonus) =>
        drop.DropsWithin(row.MinimumLevel + levelBonus, row.MaximumLevel + levelBonus);

    private static int? OnlySubPlace(IReadOnlyList<EncounterRow> rows) =>
        rows.All(row => row.SubPlace == rows[0].SubPlace) ? rows[0].SubPlace : null;
}
