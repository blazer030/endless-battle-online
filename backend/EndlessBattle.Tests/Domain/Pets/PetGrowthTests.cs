using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// 規格 pet-growth「Pet levels and the experience they need」：升下一級要 100 × 目前等級，多的留著、可以連升；到 150 時經驗歸 0、多的丟掉
public class PetGrowthTests
{
    private static Pet At(int level, int experience) => TestPets.Create() with { Level = level, Experience = experience };

    [Fact]
    public void Absorb_LockedMaterialRefusesWholeBatch()
    {
        var recipient = TestPets.Create(carried: false) with { Id = 1 };
        var eligible = recipient with { Id = 2 };
        var locked = recipient with { Id = 3, Locked = true };

        Assert.Equal(["PET_LOCKED"], PetGrowth.CanAbsorb([recipient, eligible, locked], recipient.Id, [eligible.Id, locked.Id]));
    }

    private static MonsterDefinition Species(MonsterRarity? rarity, int meet = 0) =>
        new("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: 10, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 0, Spirit: 0, Element: 0, Meet: meet)
        {
            Experience = 1,
            StatedRarity = rarity,
        };

    // 例表「experience needed」逐列
    [Theory]
    [InlineData(1, 100)]
    [InlineData(2, 200)]
    [InlineData(10, 1000)]
    [InlineData(50, 5000)]
    [InlineData(149, 14900)]
    public void Experience_needed_for_the_next_level(int level, int needed)
    {
        Assert.Equal(needed, PetGrowth.ExperienceToNextLevel(level));
    }

    // Lv 150 已經沒有下一級
    [Fact]
    public void Nothing_is_needed_at_level_150()
    {
        Assert.Equal(0, PetGrowth.ExperienceToNextLevel(150));
    }

    // 規格「Gaining a level keeps the remainder」：Lv 2、150 經驗再得 100 → Lv 3、50
    [Fact]
    public void Gaining_a_level_keeps_the_remainder()
    {
        var grown = PetGrowth.Gain(At(2, 150), 100);

        Assert.Equal((3, 50), (grown.Level, grown.Experience));
    }

    // 一次得到的經驗夠升好幾級：Lv 1、0 經驗得 1000 → 100＋200＋300＋400 → Lv 5、0
    [Fact]
    public void Several_levels_from_one_gain()
    {
        var grown = PetGrowth.Gain(At(1, 0), 1000);

        Assert.Equal((5, 0), (grown.Level, grown.Experience));
    }

    // 規格「Reaching level 150 discards the rest」：Lv 149、0 經驗得 50000 → Lv 150、0
    [Fact]
    public void Reaching_level_150_discards_the_rest()
    {
        var grown = PetGrowth.Gain(At(149, 0), 50000);

        Assert.Equal((150, 0), (grown.Level, grown.Experience));
    }

    // 不夠升級時只累積經驗，其他欄位不變
    [Fact]
    public void Experience_below_the_next_level_is_kept()
    {
        var pet = At(5, 100);

        Assert.Equal(pet with { Experience = 399 }, PetGrowth.Gain(pet, 299));
    }

    // 規格 pet-growth「worth of an absorbed pet」逐列：100 × 等級 × 稀有度倍率（Common 1、Uncommon 2、Rare 4、Legendary 10）
    [Theory]
    [InlineData(1, MonsterRarity.Common, 100)]
    [InlineData(5, MonsterRarity.Common, 500)]
    [InlineData(5, MonsterRarity.Uncommon, 1000)]
    [InlineData(30, MonsterRarity.Rare, 12000)]
    [InlineData(150, MonsterRarity.Legendary, 150000)]
    public void Worth_is_100_times_level_times_the_rarity_multiplier(int level, MonsterRarity rarity, int worth)
    {
        Assert.Equal(worth, PetGrowth.Worth(At(level, 0), Species(rarity)));
    }

    // 稀有度取物種的有效值：內容沒寫、遇敵率不是 0 的是 Uncommon（規格 region-eggs）
    [Fact]
    public void Worth_uses_the_species_effective_rarity()
    {
        Assert.Equal(1000, PetGrowth.Worth(At(5, 0), Species(rarity: null, meet: 30)));
    }
}
