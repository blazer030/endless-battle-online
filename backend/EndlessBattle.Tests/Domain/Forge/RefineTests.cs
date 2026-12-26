using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Forge;

// 成敗先擲 r = rand(1, 100)，10n > r 失敗；成功後各能力依序擲 rand(min, max)，
// 順序見規格 character-stats「Refine stones roll maximum HP and removed stat keys are refused」：力量、智力、敏捷、精神、物理攻擊、魔法攻擊、物理護甲、魔法護甲、HP 上限
public class RefineTests
{
    private static readonly ItemDefinition Sword = TestItems.Equipment("sword") with { RefineMax = 10 };

    private static ItemDefinition Stone(int level, StatRange? at = null, StatRange? df = null) =>
        TestItems.Item($"refine-stone-{level}", ItemCategory.RefineStone) with
        {
            Refine = new RefineStoneSpec(level, 1, at ?? new StatRange(1, 2), null, df, null, null, null, null, null),
        };

    private static InventoryEntry Equipment(int refineLevel) => TestItems.Entry(1, "sword") with { RefineLevel = refineLevel };

    // ScriptedRandom 的值 v 對 Between(low, high) 取 ⌊v × (high − low + 1)⌋ + low
    private static double RollOf(int value, int low = 1, int high = 100) => (value - low + 0.5) / (high - low + 1);

    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(3)]
    [InlineData(4)]
    [InlineData(5)]
    [InlineData(6)]
    [InlineData(7)]
    [InlineData(8)]
    [InlineData(9)]
    [InlineData(10)]
    public void Refine_SuccessRateIs101Minus10n(int n)
    {
        var succeeded = Refine.Attempt(Equipment(n - 1), Sword, Stone(n), useSafeStone: false, new ScriptedRandom(0.0, RollOf(10 * n)));
        var failed = Refine.Attempt(Equipment(n - 1), Sword, Stone(n), useSafeStone: false, new ScriptedRandom(0.0, RollOf(10 * n - 1)));

        Assert.True(succeeded.Success);
        Assert.Equal(n, succeeded.Entry.RefineLevel);
        Assert.False(failed.Success);
        Assert.Equal(n - 1, failed.Entry.RefineLevel);
    }

    // 擲 100 成功；at [1, 2] 擲 2、df [3, 5] 擲 4，累加到原有的 at 1
    [Fact]
    public void Refine_SuccessAddsRolledBonus()
    {
        var equipment = Equipment(0) with { RefineBonus = StatBonus.Zero with { Attack = 1 } };
        var random = new ScriptedRandom(0.0, RollOf(100), RollOf(2, 1, 2), RollOf(4, 3, 5));

        var outcome = Refine.Attempt(equipment, Sword, Stone(1, df: new StatRange(3, 5)), useSafeStone: false, random);

        Assert.True(outcome.Success);
        Assert.Equal(StatBonus.Zero with { Attack = 3, Defense = 4 }, outcome.Entry.RefineBonus);
        Assert.Equal(3, random.Consumed);
        Assert.Equal(StatBonus.Zero with { Attack = 1 }, equipment.RefineBonus);
    }

    // 只有 HP 上限範圍 25～50 的精鍊石：成功（擲 100）後擲 HP 上限 40
    [Fact]
    public void Refine_RollsMaximumHealthPoints()
    {
        var stone = TestItems.Item("health-refine-stone-1", ItemCategory.RefineStone) with
        {
            Refine = new RefineStoneSpec(1, 1, null, null, null, null, null, null, null, null, MaxHealthPoints: new StatRange(25, 50)),
        };
        var random = new ScriptedRandom(0.0, RollOf(100), RollOf(40, 25, 50));

        var outcome = Refine.Attempt(Equipment(0), Sword, stone, useSafeStone: false, random);

        Assert.Equal(StatBonus.Zero with { MaxHealthPoints = 40 }, outcome.Entry.RefineBonus);
        Assert.Equal(2, random.Consumed);
    }

    // +4 失敗（擲 39 < 40）：裝備原封不動、只扣精鍊石，失敗不再擲能力
    [Fact]
    public void Refine_FailureKeepsEquipment()
    {
        var equipment = Equipment(3) with
        {
            RefineBonus = StatBonus.Zero with { Attack = 7 },
            Sockets = [new SocketedStone(1, "attack-stone", StatBonus.Zero with { Attack = 5 })],
            Holes = 2,
        };
        var random = new ScriptedRandom(0.0, RollOf(39));

        var outcome = Refine.Attempt(equipment, Sword, Stone(4), useSafeStone: false, random);

        Assert.False(outcome.Success);
        Assert.Same(equipment, outcome.Entry);
        Assert.True(outcome.ConsumedStone);
        Assert.False(outcome.ConsumedSafeStone);
        Assert.Equal(1, random.Consumed);
    }

    // 失敗時扣安全精鍊石、保留精鍊石；成功時照常扣精鍊石，安全精鍊石不動
    [Fact]
    public void Refine_SafeStoneKeepsRefineStone()
    {
        var failed = Refine.Attempt(Equipment(0), Sword, Stone(1), useSafeStone: true, new ScriptedRandom(0.0, RollOf(9)));
        var succeeded = Refine.Attempt(Equipment(0), Sword, Stone(1), useSafeStone: true, new ScriptedRandom(0.0, RollOf(10)));

        Assert.Equal((false, false, true), (failed.Success, failed.ConsumedStone, failed.ConsumedSafeStone));
        Assert.Equal(0, failed.Entry.RefineLevel);
        Assert.Equal((true, true, false), (succeeded.Success, succeeded.ConsumedStone, succeeded.ConsumedSafeStone));
    }

    // 目標等級 n = 目前 + 1 必須等於石頭等級；違規時 Attempt 不擲骰直接拒絕
    [Fact]
    public void Refine_RequiresNextLevelStone()
    {
        Assert.Equal(["WRONG_STONE_LEVEL"], Refine.Check(Equipment(2), Sword, Stone(2)));
        Assert.Equal(["WRONG_STONE_LEVEL"], Refine.Check(Equipment(2), Sword, Stone(4)));
        Assert.Empty(Refine.Check(Equipment(2), Sword, Stone(3)));
        var random = new ScriptedRandom(0.99);
        Assert.Throws<InvalidOperationException>(() => Refine.Attempt(Equipment(2), Sword, Stone(2), useSafeStone: false, random));
        Assert.Equal(0, random.Consumed);
    }

    [Fact]
    public void Refine_StopsAtMax()
    {
        var capped = Sword with { RefineMax = 4 };

        Assert.Equal(["AT_REFINE_MAX"], Refine.Check(Equipment(4), capped, Stone(5)));
        Assert.Empty(Refine.Check(Equipment(3), capped, Stone(4)));
    }

    [Fact]
    public void Refine_RejectsNonEquipmentAndNonRefineStone()
    {
        var ore = TestItems.Item("ore", ItemCategory.Material);

        Assert.Equal(["NOT_EQUIPMENT"], Refine.Check(Equipment(0), ore, Stone(1)));
        Assert.Equal(["NOT_REFINE_STONE"], Refine.Check(Equipment(0), Sword, ore));
    }
}
