using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Progression;

public class RewardFormulasTests
{
    private static readonly MonsterDefinition SnowSprite = new(
        "snow-sprite", "雪精", Level: 3, HealthPoints: 60, ManaPoints: 0, Attack: 14, MagicAttack: 8, Defense: 5, MagicDefense: 5, Agility: 8, Spirit: 5, Element: 2, Meet: 50) { Experience = 14 };

    // 規格 monster-experience「A defeated monster gives its fixed experience」：打倒的經驗就是內容寫的數字，不收角色等級、不擲骰
    [Fact]
    public void 打倒的經驗就是內容的數字() =>
        Assert.Equal(13, RewardFormulas.Experience(SnowSprite with { Experience = 13 }));

    // 規格 monster-experience「Surviving the round limit gives partial experience」的例子表：
    // round(經驗 × 0.36 × (傷害值 ÷ 怪物 HP)²)，傷害值＝round(min(造成的傷害, 怪物 HP) ÷ 1.5)；不看角色等級、不擲骰。
    // 最後一列：怪物 HP 0 回 0，不除以零
    [Theory]
    [InlineData(1000, 300, 300, 160)]
    [InlineData(1000, 300, 900, 160)]
    [InlineData(1000, 300, 150, 40)]
    [InlineData(1000, 300, 0, 0)]
    [InlineData(13, 32, 32, 2)]
    [InlineData(1000, 0, 50, 0)]
    public void 超限的部分經驗(int experience, int healthPoints, int damageDealt, long expected) =>
        Assert.Equal(expected, RewardFormulas.TimeoutExperience(SnowSprite with { Experience = experience, HealthPoints = healthPoints }, damageDealt));

    // round 而非 floor：rand(1, 3) 0.0 → 1；rand(7, 1) 對調成 rand(1, 7) = NextInt(7) + 1，0.5 → ⌊3.5⌋ = 3 → 4
    // 1 × 4 × 0.4 = 1.6 → round 2（floor 會是 1）
    [Fact]
    public void Money_RoundsHalfUp()
    {
        var money = RewardFormulas.Money(SnowSprite, new ScriptedRandom(0.5, 0.0));

        Assert.Equal(2, money);
    }

    // rand(3/2.5, 3) 截成 rand(1, 3) = NextInt(3) + 1，0.99 → 3
    // rand((14+8)/3, 60/(14+8) × 0.4) = rand(7.33, 1.09) 截成 rand(7, 1)，對調成 rand(1, 7) = NextInt(7) + 1，0.99 → 7
    // 3 × 7 × 0.4 = 8.4 → round 8
    [Fact]
    public void Money_SwapsRangeWhenInverted()
    {
        var money = RewardFormulas.Money(SnowSprite, new ScriptedRandom(0.99));

        Assert.Equal(8, money);
    }

    // At + Mat = 0：WOG 的 hp/(at+mat) 除以零得 false，rand(0, false) = rand(0, 0) = 0，金錢為 0
    // 即使兩次擲骰都取上限（0.99）也一樣是 0
    [Fact]
    public void Money_GivesNothingForMonsterWithoutAttackStats()
    {
        var harmless = SnowSprite with { Attack = 0, MagicAttack = 0 };

        var money = RewardFormulas.Money(harmless, new ScriptedRandom(0.99));

        Assert.Equal(0, money);
    }

    // 最小重現：Lv1、Hp 5、At 0、Mat 0；rand(0.4, 1) = rand(0, 1)，0.99 → 1
    // 若把除數當 1：rand(0, 5 × 0.4) = rand(0, 2)，0.99 → 2，1 × 2 × 0.4 = 0.8 → 1；WOG 第二個 rand 為 0 → 0
    [Fact]
    public void Money_ZeroAttackSumYieldsZero()
    {
        var minimal = new MonsterDefinition("minimal", "最小", Level: 1, HealthPoints: 5, ManaPoints: 0, Attack: 0, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 1, Spirit: 0, Element: 0, Meet: 0) { Experience = 0 };

        Assert.Equal(0, RewardFormulas.Money(minimal, new ScriptedRandom(0.99)));
    }
}
