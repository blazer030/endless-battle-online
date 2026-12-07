using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 character-stats：道具的生命、體質、信仰照等值換成 HP 上限 ×25、物防、魔防；能力藥水另有例外
public class OfficialItemStatsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static bool HasRemovedStat(StatBonus? bonus) => bonus is { } value && (value.Life != 0 || value.Vitality != 0 || value.Faith != 0);

    [Fact]
    public void OfficialItems_HaveNoLifeVitalityOrFaithBonus()
    {
        Assert.Empty(Content.AllItems.Where(item => HasRemovedStat(item.Bonus)).Select(item => item.Id));
        Assert.Empty(Content.AllItems
            .Where(item => item.Stone is { } stone && (HasRemovedStat(stone.Fixed) || HasRemovedStat(stone.Min) || HasRemovedStat(stone.Max)))
            .Select(item => item.Id));
        Assert.Empty(Content.AllItems
            .Where(item => item.Refine is { } refine && (refine.Life is not null || refine.Vitality is not null || refine.Faith is not null))
            .Select(item => item.Id));
    }

    // item-1384 巨石槌原本是力量 5、智力 13、體質 14、魅力 15、信仰 16、物攻 225
    // item-589 生命魔石LV1 原本是生命 3、HP 上限 15；item-1893 綠精鍊石LV1 原本是生命 2～3
    [Fact]
    public void ConvertedEquipment_KeepsWhatItGave()
    {
        var hammer = Content.GetItem("item-1384");
        Assert.Equal(StatBonus.Zero with { Strength = 5, Intelligence = 13, Charisma = 15, Attack = 225, Defense = 14, MagicDefense = 16 }, hammer.Bonus);
        Assert.Equal(145, hammer.Requires.Strength);

        Assert.Equal(StatBonus.Zero with { MaxHealthPoints = 90 }, Content.GetItem("item-589").Stone!.Fixed);
        Assert.Equal(new StatRange(50, 75), Content.GetItem("item-1893").Refine!.MaxHealthPoints);
    }

    [Theory]
    [InlineData("item-283", 3, 0, 0, 0, 0)]
    [InlineData("item-284", 0, 0, 3, 0, 0)]
    [InlineData("item-285", 0, 3, 0, 0, 0)]
    [InlineData("item-286", 0, 0, 0, 0, 75)]
    [InlineData("item-287", 0, 0, 0, 0, 75)]
    [InlineData("item-288", 0, 0, 0, 3, 0)]
    [InlineData("item-289", 0, 0, 0, 3, 0)]
    public void StatPotions_GiveBaseMaximumHealthOrSpirit(string itemId, int strength, int intelligence, int agility, int spirit, int maxHealthPoints) =>
        Assert.Equal(
            StatBonus.Zero with { Strength = strength, Intelligence = intelligence, Agility = agility, Charisma = spirit, MaxHealthPoints = maxHealthPoints },
            Content.GetItem(itemId).Bonus);
}
