using EndlessBattle.Application.Content;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Economy;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// SellPrice 是商店收購一個的價錢，不收時 null。UsedIn 是用它做得出來的公開道具
public sealed record InfoItemView(
    ItemDefinition Item, long? SellPrice, string? EggPlaceName, InfoWeaponSkillView? WeaponSkill, InfoItemSourcesView Sources, IReadOnlyList<string> UsedIn);

// Rows 與登入後的技能頁同一份
public sealed record InfoWeaponSkillView(WeaponSkillSpec Skill, IReadOnlyList<SkillDetailRow> Rows);

// UnreleasedDrop：其他來源全空，但沒公開的地區會掉
public sealed record InfoItemSourcesView(
    ShopSource? Shop,
    IReadOnlyList<InfoMonsterDropSourceView> MonsterDrops,
    IReadOnlyList<InfoPlaceDropSourceView> PlaceDrops,
    IReadOnlyList<InfoRecipeSourceView> Recipes,
    IReadOnlyList<HonourExchange> Honour,
    IReadOnlyList<string> Boxes,
    bool UnreleasedDrop);

// Stars 是大區的哪幾顆星會以這個機率掉，由小到大；每顆星都會時 null
public sealed record InfoMonsterDropSourceView(MonsterDefinition Monster, PlaceDefinition Place, int Denominator, IReadOnlyList<int>? Stars);

public sealed record InfoPlaceDropSourceView(PlaceDefinition Place, AreaDefinition Area, int Denominator);

// RequiredMissionTitle 是要先完成的任務，不用時 null
public sealed record InfoRecipeSourceView(Recipe Recipe, string? RequiredMissionTitle);

// 資訊頁道具分頁的全部資料，不用登入：拿得到的道具，加上配方的材料與勳章所收的東西
public sealed class InfoItemService(IGameContent content)
{
    public IReadOnlyList<InfoItemView> GetAll()
    {
        var places = InfoWorld.PublicPlaces(content);
        var monsterDrops = MonsterDrops(places).ToLookup(drop => drop.ItemId, drop => drop.Source);
        var placeDrops = places
            .SelectMany(entry => LikeliestDrops(entry.Place.Drops).Select(drop => (drop.ItemId, Source: new InfoPlaceDropSourceView(entry.Place, entry.Area, drop.Denominator))))
            .OrderBy(entry => entry.Source.Denominator)
            .ToLookup(entry => entry.ItemId, entry => entry.Source);

        var obtainable = Obtainable(item => item.ShopSellable || monsterDrops.Contains(item.Id) || placeDrops.Contains(item.Id));
        var publicIds = obtainable
            .Concat(content.AllRecipes.SelectMany(recipe => recipe.Materials.Select(material => material.ItemId)))
            .Concat(content.HonourShop.SelectMany(exchange => exchange.Cost.Select(cost => cost.ItemId)))
            .ToHashSet();

        var recipes = content.AllRecipes.Concat(content.RefineStoneRecipes.Where(recipe => MadeFrom(recipe, obtainable))).ToList();
        var recipesByResult = recipes.ToLookup(recipe => recipe.ResultItemId);
        var honourByResult = content.HonourShop.ToLookup(exchange => exchange.ItemId);
        var boxes = Boxes().Where(box => obtainable.Contains(box.Id)).ToList();
        var unreleased = UnreleasedDrops([.. places.Select(entry => entry.Place.Id)]);
        var items = content.AllItems.Where(item => publicIds.Contains(item.Id)).ToList();
        var usedIn = recipes
            .SelectMany(recipe => recipe.Materials.Select(material => (material.ItemId, recipe.ResultItemId)))
            .ToLookup(pair => pair.ItemId, pair => pair.ResultItemId);

        return [.. items.OrderBy(item => item.Category).Select(ToView)];

        InfoItemView ToView(ItemDefinition item)
        {
            var results = usedIn[item.Id].ToHashSet();
            return new(
                item,
                Shop.Buys(item) ? Shop.SellPrice(item, 1) : null,
                item.EggPlaceId is { } placeId ? content.GetPlace(placeId).Name : null,
                item.WeaponSkill is { } skill ? ToWeaponSkillView(skill) : null,
                SourcesOf(item),
                results.Count == 0 ? [] : [.. items.Where(result => results.Contains(result.Id)).Select(result => result.Id)]);
        }

        InfoItemSourcesView SourcesOf(ItemDefinition item)
        {
            var sources = new InfoItemSourcesView(
                item.ShopSellable ? new ShopSource(item.ShopLevel, item.Price) : null,
                [.. monsterDrops[item.Id]],
                [.. placeDrops[item.Id]],
                [.. recipesByResult[item.Id].Select(recipe => new InfoRecipeSourceView(
                    recipe, recipe.RequiredMissionId is { } missionId ? content.GetMission(missionId).Title : null))],
                [.. honourByResult[item.Id]],
                [.. boxes.Where(box => ConsumableUse.Gives(box, item)).Select(box => box.Id)],
                UnreleasedDrop: false);
            return sources with { UnreleasedDrop = IsEmpty(sources) && unreleased.Contains(item.Id) };
        }
    }

    // 拿得到的道具：直接拿得到的，加上從拿得到的東西開得出、做得出的，直到不再增加
    private HashSet<string> Obtainable(Func<ItemDefinition, bool> isSoldOrDropped)
    {
        var obtainable = content.AllItems.Where(isSoldOrDropped).Select(item => item.Id)
            .Concat(content.AllRecipes.Select(recipe => recipe.ResultItemId))
            .Concat(content.HonourShop.Select(exchange => exchange.ItemId).OfType<string>())
            .ToHashSet();
        int before;
        do
        {
            before = obtainable.Count;
            foreach (var box in Boxes().Where(box => obtainable.Contains(box.Id)))
            {
                obtainable.UnionWith(content.AllItems.Where(item => ConsumableUse.Gives(box, item)).Select(item => item.Id));
            }

            obtainable.UnionWith(content.RefineStoneRecipes.Where(recipe => MadeFrom(recipe, obtainable)).Select(recipe => recipe.ResultItemId).ToList());
        }
        while (obtainable.Count > before);

        return obtainable;
    }

    private IReadOnlyList<ItemDefinition> Boxes() =>
        [.. content.AllItems.Where(item => item.Consumable is ConsumableKind.StoneBox or ConsumableKind.RefineBox)];

    private static bool MadeFrom(Recipe recipe, HashSet<string> obtainable) => recipe.Materials.All(material => obtainable.Contains(material.ItemId));

    // 沒公開的地點列的，與在那裡遇得到的怪物掉的
    private HashSet<string> UnreleasedDrops(HashSet<int> publicPlaceIds)
    {
        var places = content.AllPlaces.Where(place => !publicPlaceIds.Contains(place.Id)).ToList();
        return
        [
            .. places.SelectMany(place => place.Drops).Select(drop => drop.ItemId),
            .. places
                .SelectMany(place => InfoWorld.EncountersIn(content, place).GroupBy(encounter => encounter.Monster.Id)
                    .SelectMany(rows => DropsByStar(content.GetArea(place.AreaId), [.. rows])))
                .Select(drop => drop.Drop.ItemId),
        ];
    }

    // 照怪物的內容順序；同一隻怪同一件道具一個機率一筆，照第一個星數排
    private IEnumerable<(string ItemId, InfoMonsterDropSourceView Source)> MonsterDrops(IReadOnlyList<(AreaDefinition Area, PlaceDefinition Place)> places)
    {
        var met = places
            .SelectMany(entry => InfoWorld.EncountersIn(content, entry.Place).GroupBy(encounter => encounter.Monster.Id).Select(rows => (entry.Area, entry.Place, Rows: rows)))
            .DistinctBy(entry => entry.Rows.Key)
            .ToDictionary(entry => entry.Rows.Key);
        return content.AllMonsters
            .Where(monster => met.ContainsKey(monster.Id))
            .SelectMany(monster =>
            {
                var (area, place, encounters) = met[monster.Id];
                return DropsByStar(area, [.. encounters])
                    .GroupBy(drop => (drop.Drop.ItemId, Denominator: InfoWorld.DenominatorOf(drop.Drop)), drop => drop.Star)
                    .Select(stars => (stars.Key, Stars: stars.Distinct().ToList()))
                    .OrderBy(drop => drop.Stars[0])
                    .Select(drop => (drop.Key.ItemId, new InfoMonsterDropSourceView(
                        monster, place, drop.Key.Denominator, drop.Stars.Count == area.Stars.Count ? null : drop.Stars)));
            });
    }

    // 同一隻怪的遭遇列在大區每顆星掉得到的：那一星的掉落裡，遇得到的等級（含加級）有一級會掉的；照星數排
    private static IEnumerable<(DropEntry Drop, int Star)> DropsByStar(AreaDefinition area, IReadOnlyList<PlaceEncounter> encounters) =>
        area.Stars.SelectMany((star, index) =>
        {
            var number = index + 1;
            var levels = encounters
                .Select(encounter => encounter.Row)
                .Where(row => row.MinimumStars <= number)
                .SelectMany(row => Enumerable.Range(row.MinimumLevel + star.LevelBonus, row.MaximumLevel - row.MinimumLevel + 1))
                .ToHashSet();
            return encounters[0].Monster.DropsAtStar(number).Where(drop => levels.Any(drop.DropsAt)).Select(drop => (drop, number));
        });

    // 同一份掉落表把一件道具列兩次時，取機率高的那筆
    private static IEnumerable<(string ItemId, int Denominator)> LikeliestDrops(IReadOnlyList<DropEntry> drops) =>
        drops.GroupBy(drop => drop.ItemId).Select(group => (group.Key, group.Min(InfoWorld.DenominatorOf)));

    private static bool IsEmpty(InfoItemSourcesView sources) =>
        sources.Shop is null && sources.MonsterDrops.Count == 0 && sources.PlaceDrops.Count == 0
        && sources.Recipes.Count == 0 && sources.Honour.Count == 0 && sources.Boxes.Count == 0;

    private InfoWeaponSkillView ToWeaponSkillView(WeaponSkillSpec weaponSkill)
    {
        var skill = content.GetSkill(weaponSkill.SkillId);
        return new(weaponSkill, SkillSummary.RowsOf(skill.LevelAt(weaponSkill.Level), skill.Role, skill.Timing));
    }
}
