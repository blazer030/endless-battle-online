using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// 規格 region-eggs「An egg hatches a monster of its place by rarity」：先擲稀有度 rand(1, 權重和)，再在那個稀有度裡平均選一隻
public class EggHatchingTests
{
    private static MonsterDefinition Monster(string id, int meet = 0, MonsterRarity? rarity = null, bool? hatchable = null, string? missionId = null) =>
        new(id, id, 10, 0, 1, 1, 1, 1, 1, 1, 0, meet, MissionId: missionId) { Experience = 1, StatedRarity = rarity, StatedHatchable = hatchable };

    // 擲出 rand(1, outOf) 的 value：NextInt(outOf) 取到 value − 1
    private static double Rolling(int value, int outOf) => (value - 0.5) / outOf;

    private static readonly MonsterDefinition Slime = Monster("史萊姆");
    private static readonly MonsterDefinition Rabbit = Monster("飛兔");
    private static readonly MonsterDefinition Bee = Monster("毒蜂", meet: 35);

    // 規格「Rarity roll with two rarities present」：史萊姆、飛兔是 Common，毒蜂是 Uncommon，權重和 70 + 22 = 92
    [Theory]
    [InlineData(1, MonsterRarity.Common)]
    [InlineData(70, MonsterRarity.Common)]
    [InlineData(71, MonsterRarity.Uncommon)]
    [InlineData(92, MonsterRarity.Uncommon)]
    public void The_rarity_roll_walks_common_then_uncommon(int roll, MonsterRarity rarity)
    {
        var hatched = EggHatching.Choose([Slime, Rabbit, Bee], new ScriptedRandom(0.0, Rolling(roll, 92)));

        Assert.Equal(rarity, hatched.Rarity);
    }

    // 規格「All four rarities present」：權重和 100，擲 93 是 Rare、100 是 Legendary
    [Theory]
    [InlineData(93, "稀有")]
    [InlineData(100, "傳說")]
    public void All_four_rarities_present(int roll, string expected)
    {
        MonsterDefinition[] candidates =
        [
            Slime, Bee, Monster("稀有", rarity: MonsterRarity.Rare), Monster("傳說", rarity: MonsterRarity.Legendary),
        ];

        Assert.Equal(expected, EggHatching.Choose(candidates, new ScriptedRandom(0.0, Rolling(roll, 100))).Id);
    }

    // 同一隻怪的遭遇列有好幾列時只算一次，順序照第一次出現：Common 兩隻，第二次擲 NextInt(2)
    [Theory]
    [InlineData(0.0, "飛兔")]
    [InlineData(0.99, "史萊姆")]
    public void Each_monster_counts_once_in_the_order_of_its_first_row(double pick, string expected)
    {
        var hatched = EggHatching.Choose([Rabbit, Slime, Rabbit, Rabbit], new ScriptedRandom(0.0, 0.0, pick));

        Assert.Equal(expected, hatched.Id);
    }

    // 規格「A monster marked not hatchable never hatches」：不可孵的怪與任務怪都不算候選，也不算進稀有度
    [Fact]
    public void A_monster_that_cannot_hatch_never_hatches()
    {
        MonsterDefinition[] candidates =
        [
            Slime, Monster("封印獸", meet: 35, hatchable: false), Monster("首領", meet: 60, missionId: "mission-267"),
        ];

        for (var seed = 0; seed < 100; seed++)
        {
            Assert.Equal("史萊姆", EggHatching.Choose(candidates, new SeededRandom(seed)).Id);
        }
    }
}
