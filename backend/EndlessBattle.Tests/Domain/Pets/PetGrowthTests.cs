using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// 規格 pet-growth「Pet levels and the experience they need」：升下一級要 100 × 目前等級，多的留著、可以連升；到 200 時經驗歸 0、多的丟掉
public class PetGrowthTests
{
    private static Pet At(int level, int experience) => TestPets.Create() with { Level = level, Experience = experience };

    // 例表「experience needed」逐列
    [Theory]
    [InlineData(1, 100)]
    [InlineData(2, 200)]
    [InlineData(10, 1000)]
    [InlineData(50, 5000)]
    [InlineData(199, 19900)]
    public void Experience_needed_for_the_next_level(int level, int needed)
    {
        Assert.Equal(needed, PetGrowth.ExperienceToNextLevel(level));
    }

    // Lv 200 已經沒有下一級
    [Fact]
    public void Nothing_is_needed_at_level_200()
    {
        Assert.Equal(0, PetGrowth.ExperienceToNextLevel(200));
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

    // 規格「Reaching level 200 discards the rest」：Lv 199、0 經驗得 50000 → Lv 200、0
    [Fact]
    public void Reaching_level_200_discards_the_rest()
    {
        var grown = PetGrowth.Gain(At(199, 0), 50000);

        Assert.Equal((200, 0), (grown.Level, grown.Experience));
    }

    // 不夠升級時只累積經驗，其他欄位不變
    [Fact]
    public void Experience_below_the_next_level_is_kept()
    {
        var pet = At(5, 100);

        Assert.Equal(pet with { Experience = 399 }, PetGrowth.Gain(pet, 299));
    }
}
