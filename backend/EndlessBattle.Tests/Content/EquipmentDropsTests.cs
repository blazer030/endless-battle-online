using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 equipment-drops：正式內容的怪物與地點都不掉裝備；規則只管正式內容
public class EquipmentDropsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly ItemCategory[] EquipmentCategories =
        [ItemCategory.Weapon, ItemCategory.Body, ItemCategory.Hand, ItemCategory.Foot, ItemCategory.Head, ItemCategory.Accessory];

    // 給比對舊掉落的測試用：道具是不是裝備看正式內容的類別
    internal static bool IsEquipment(string itemId) => EquipmentCategories.Contains(Content.GetItem(itemId).Category);

    // 規格「No drop is equipment」
    [Fact]
    public void OfficialContent_DropsNoEquipment()
    {
        Assert.Empty(Content.AllMonsters.SelectMany(monster => monster.Drops.Where(drop => IsEquipment(drop.ItemId)).Select(drop => $"{monster.Id} {drop.ItemId}")));
        Assert.Empty(Content.AllPlaces.SelectMany(place => place.Drops.Where(drop => IsEquipment(drop.ItemId)).Select(drop => $"地點 {place.Id} {drop.ItemId}")));
    }
}
