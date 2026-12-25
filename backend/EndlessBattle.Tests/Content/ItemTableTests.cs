using System.Text.RegularExpressions;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 釘住正式內容檔裡從原版匯入的道具與配方，以及保留的自訂道具（gaps.md「保留的自訂內容」）
public partial class ItemTableTests
{
    private static readonly JsonGameContent Content =
        JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static IEnumerable<ItemDefinition> CustomItems => Content.AllItems.Where(item => CustomContent.IsCustom(item.Id));

    [GeneratedRegex(@"^recipe-\d+$")]
    private static partial Regex OriginalRecipeId();

    [Fact]
    public void Items_KeepOnlyCustomItemsWithoutCounterpart()
    {
        string[] custom = ["bag-expansion-ticket", "large-stone-box", "refine-box", "safe-refine-stone", "stone-box", .. Enumerable.Range(1, 21).Select(placeId => $"region-egg-{placeId}")];

        Assert.Equal(custom.Order(), CustomItems.Select(item => item.Id).Order());
    }

    // 背包擴充券：道具分類、一張 +5 格、商店道具 Lv4 賣 10,000
    [Fact]
    public void BagExpansionTicket_IsSoldAtShopLevel4()
    {
        var ticket = Content.GetItem("bag-expansion-ticket");

        Assert.Equal(
            ("背包擴充券", ItemCategory.Consumable, ConsumableKind.BagExpansion, 5, 10_000L, 4, true),
            (ticket.Name, ticket.Category, ticket.Consumable, ticket.Amount, ticket.Price, ticket.ShopLevel, ticket.ShopSellable));
    }

    // 舊的 5 種背包已刪除，擴充券是唯一的背包擴充道具
    [Fact]
    public void Items_HaveNoEarlierBagItems()
    {
        string[] earlierBags = ["item-455", "item-456", "item-533", "item-542", "item-1332"];

        Assert.DoesNotContain(Content.AllItems, item => earlierBags.Contains(item.Id));
        Assert.Equal(["bag-expansion-ticket"], Content.AllItems.Where(item => item.Consumable == ConsumableKind.BagExpansion).Select(item => item.Id));
    }

    // 倉庫已拿掉：7 種倉庫櫃與做倉庫櫃的 3 個配方刪除，沒有倉庫擴充道具
    [Fact]
    public void Items_HaveNoDepotCabinets()
    {
        string[] cabinets = ["item-1838", "item-1839", "item-1840", "item-1841", "item-1850", "item-1851", "item-1852"];
        string[] recipes = ["recipe-168", "recipe-169", "recipe-170"];

        Assert.DoesNotContain(Content.AllItems, item => cabinets.Contains(item.Id));
        Assert.DoesNotContain(Content.AllRecipes, recipe => recipes.Contains(recipe.Id));
        Assert.DoesNotContain(Content.AllItems, item => item.Consumable.ToString() == "DepotExpansion");
    }

    // 規格 bag-capacity「No depot or bank」：原本掉 5 格倉庫櫃的兩隻怪改掉背包擴充券；兩隻都隨怪物重做移出，
    // 改由所在的地點掉：monster-399 是久遠戰場、monster-409 是最果之島
    [Fact]
    public void Tickets_DropInsteadOfCabinets()
    {
        Assert.DoesNotContain(Content.AllMonsters, monster => monster.Id is "monster-399" or "monster-409");
        Assert.Contains(new DropEntry("bag-expansion-ticket", 8880), Content.GetPlace(6).Drops);
        Assert.Contains(new DropEntry("bag-expansion-ticket", 7030), Content.GetPlace(15).Drops);
        Assert.DoesNotContain(
            Content.AllMonsters.SelectMany(monster => monster.Drops).Concat(Content.AllPlaces.SelectMany(place => place.Drops)),
            drop => drop.ItemId == "item-1838");
    }

    [Fact]
    public void Recipes_UseShippedItems()
    {
        // 原版 196 筆配方扣掉做倉庫櫃的 3 筆與帶任務前置的 23 筆，成品與材料都是匯入的原版道具
        Assert.Equal(193 - 23, Content.AllRecipes.Count);
        Assert.All(Content.AllRecipes, recipe =>
        {
            Assert.Matches(OriginalRecipeId(), recipe.Id);
            Assert.InRange(recipe.SuccessRate, 1, 100);
            Assert.All(recipe.Materials.Select(material => material.ItemId).Prepend(recipe.ResultItemId), itemId =>
                Assert.False(CustomContent.IsCustom(itemId)));
        });
    }

    // 鍛造消耗的道具：原版的分離魔石LV1（商店有賣）、劣質打孔石（勳章所兌換），安全精鍊石是保留的自訂道具
    [Fact]
    public void ForgeTools_UseOriginalItems()
    {
        Assert.Equal(
            [("item-1378", "分離魔石LV1", true), ("item-3361", "劣質打孔石", false), ("safe-refine-stone", "安全精鍊石", true)],
            new[] { ForgeTools.StoneRemover, ForgeTools.HoleDriller, ForgeTools.SafeRefineStone }
                .Select(Content.GetItem)
                .Select(item => (item.Id, item.Name, item.ShopSellable)));
        Assert.All(
            new[] { ForgeTools.StoneRemover, ForgeTools.HoleDriller, ForgeTools.SafeRefineStone }.Select(Content.GetItem),
            item => Assert.Equal((ItemCategory.Material, (RefineStoneSpec?)null), (item.Category, item.Refine)));
    }

    // 保留的自訂消耗品：寶箱、寶盒、寵物蛋不在商店販賣（從勳章所兌換）；背包擴充券另見 BagExpansionTicket_IsSoldAtShopLevel4
    [Fact]
    public void KeptConsumables_MatchTable()
    {
        (string Id, string Name, ConsumableKind Kind, int Amount, long Price)[] expected =
        [
            ("stone-box", "魔石寶箱", ConsumableKind.StoneBox, 1, 1000),
            ("large-stone-box", "大魔石寶箱", ConsumableKind.StoneBox, 2, 3000),
            ("refine-box", "精鍊寶盒", ConsumableKind.RefineBox, 3, 1500),
        ];

        // 地區蛋另見 JsonGameContentTests.Official_content_holds_one_egg_per_place
        var items = CustomItems.Where(item => item.Category == ItemCategory.Consumable && item.Consumable is not (ConsumableKind.BagExpansion or ConsumableKind.PetEgg)).ToList();

        Assert.Equal(expected, items.Select(item => (item.Id, item.Name, item.Consumable, item.Amount, item.Price)));
        Assert.All(items, item => Assert.False(item.ShopSellable));
    }
}
