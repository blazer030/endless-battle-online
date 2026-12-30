using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Forge;

// 每次獨立擲 r = rand(1, 100)，r ≤ 成功率即成功；材料不論成敗都扣，金錢只算成功的次數
public class SynthesisTests
{
    private static readonly Recipe OreSword = new("forge-sword", "sword", 1, [("ore", 3)], 70, 1000);
    private static readonly Recipe Reforge = new("reforge", "sword", 1, [("sword", 1)], 70, 1000);

    private static double RollOf(int value) => (value - 0.5) / 100;

    [Fact]
    public void Synthesis_CanOnlySpendUnlockedCopies()
    {
        var locked = TestItems.Entry(1, "sword") with { Locked = true };
        var first = TestItems.Entry(3, "sword");
        var last = TestItems.Entry(2, "sword");
        var bag = new[] { locked, first, last };

        Assert.Empty(Check(Reforge, 1, bag));
        foreach (var roll in new[] { 1, 100 })
        {
            var outcome = Synthesis.Attempt(Reforge, 1, bag, new ScriptedRandom(RollOf(roll)));

            Assert.Equal(roll == 1 ? 1 : 0, outcome.Successes);
            Assert.Equal([first with { Quantity = 0 }], Synthesis.TakeMaterials(bag, outcome.MaterialsConsumed));
            Assert.Equal([locked, last], Synthesis.AfterTaking(bag, outcome.MaterialsConsumed));
        }
    }

    [Fact]
    public void Synthesis_RejectsInsufficientUnlockedCopiesBeforeRolling()
    {
        var bag = new[] { TestItems.Entry(1, "sword") with { Locked = true }, TestItems.Entry(2, "sword") };
        var random = new ScriptedRandom(0);

        Assert.Equal(["MISSING_MATERIALS"], Check(Reforge, 2, bag, money: 0));
        Assert.Throws<InvalidOperationException>(() => Synthesis.Attempt(Reforge, 2, bag, random));
        Assert.Equal(0, random.Consumed);
        Assert.Throws<InvalidOperationException>(() => Synthesis.TakeMaterials(bag, [("sword", 2)]));
    }

    [Fact]
    public void Synthesis_LockedEquipmentStillOccupiesSpace()
    {
        var swords = Enumerable.Range(1, InventoryRules.SlotsPerCategory).Select(id => TestItems.Entry(id, "sword")).ToList();
        swords[0] = swords[0] with { Locked = true };

        Assert.Equal(["BAG_FULL"], Check(OreSword, 1, [.. swords, TestItems.Entry(100, "ore", 3)]));
        Assert.Empty(Check(Reforge, 1, swords));
    }

    [Fact]
    public void Synthesis_ConsumesMaterialsEvenOnFailure()
    {
        var bag = new[] { TestItems.Entry(1, "ore", 6) };

        var outcome = Synthesis.Attempt(OreSword, 2, bag, new ScriptedRandom(RollOf(100)));

        Assert.Equal(0, outcome.Successes);
        Assert.Equal([("ore", 6)], outcome.MaterialsConsumed);
        Assert.Equal(0, outcome.Cost);
    }

    // 70 剛好等於成功率也算成功
    [Fact]
    public void Synthesis_ChargesOnlySuccesses()
    {
        var bag = new[] { TestItems.Entry(1, "ore", 9) };

        var outcome = Synthesis.Attempt(OreSword, 3, bag, new ScriptedRandom(0.0, RollOf(1), RollOf(71), RollOf(70)));

        Assert.Equal(2, outcome.Successes);
        Assert.Equal([("ore", 9)], outcome.MaterialsConsumed);
        Assert.Equal(2000, outcome.Cost);
    }

    // 花費照配方自己的：200 元的配方成功 2 次收 400，做 3 次要有 600；0 元的配方沒錢也能做
    [Fact]
    public void Synthesis_UsesTheCostOfTheRecipe()
    {
        var bag = new[] { TestItems.Entry(1, "ore", 9) };
        var cheap = OreSword with { Cost = 200 };

        Assert.Equal(400, Synthesis.Attempt(cheap, 3, bag, new ScriptedRandom(0.0, RollOf(1), RollOf(71), RollOf(70))).Cost);
        Assert.Equal(["NOT_ENOUGH_MONEY"], Check(cheap, 3, bag, money: 599));
        Assert.Empty(Check(cheap, 3, bag, money: 600));
        Assert.Empty(Check(OreSword with { Cost = 0 }, 3, bag, money: 0));
    }

    [Fact]
    public void Synthesis_RollsOncePerAttempt()
    {
        var random = new ScriptedRandom(RollOf(1));

        var outcome = Synthesis.Attempt(OreSword, 4, [TestItems.Entry(1, "ore", 12)], random);

        Assert.Equal(4, outcome.Successes);
        Assert.Equal(4, random.Consumed);
    }

    // 材料可以分散在多格；不夠時 Check 回 MISSING_MATERIALS，Attempt 直接丟例外
    [Fact]
    public void Synthesis_RejectsMissingMaterials()
    {
        var bag = new[] { TestItems.Entry(1, "ore", 2), TestItems.Entry(2, "ore", 3) };

        Assert.Empty(Check(OreSword, 1, bag));
        Assert.Equal(["MISSING_MATERIALS"], Check(OreSword, 2, bag));
        Assert.Equal(["MISSING_MATERIALS"], Check(OreSword, int.MaxValue, bag));
        Assert.Equal(["MISSING_MATERIALS"], Check(OreSword, 1, [TestItems.Entry(1, "dust", 9)]));
        Assert.Throws<InvalidOperationException>(() => Synthesis.Attempt(OreSword, 2, bag, new ScriptedRandom(0.0)));
    }

    [Fact]
    public void Synthesis_RejectsZeroAttempts()
    {
        var bag = new[] { TestItems.Entry(1, "ore", 9) };

        Assert.Equal(["INVALID_QUANTITY"], Check(OreSword, 0, bag));
        Assert.Equal(["INVALID_QUANTITY"], Check(OreSword, -1, bag));
        Assert.Throws<InvalidOperationException>(() => Synthesis.Attempt(OreSword, 0, bag, new ScriptedRandom(0.0)));
    }

    // 金錢要夠全部成功的花費；背包以全部成功估算、扣掉材料之後的格數
    [Fact]
    public void Synthesis_CheckRequiresMoneyAndRoomForAllSuccesses()
    {
        var ore = new[] { TestItems.Entry(1, "ore", 6) };
        var swords = Enumerable.Range(10, InventoryRules.SlotsPerCategory - 1).Select(id => TestItems.Entry(id, "sword")).ToList();

        Assert.Equal(["NOT_ENOUGH_MONEY"], Check(OreSword, 2, ore, money: 1999));
        Assert.Empty(Check(OreSword, 1, [.. ore, .. swords]));
        Assert.Equal(["BAG_FULL"], Check(OreSword, 2, [.. ore, .. swords]));
    }

    [Fact]
    public void Synthesis_TakesMaterialsInBagOrder()
    {
        var bag = new[] { TestItems.Entry(1, "ore", 2), TestItems.Entry(2, "dust", 5), TestItems.Entry(3, "ore", 9) };

        var changed = Synthesis.TakeMaterials(bag, [("ore", 6), ("dust", 1)]);

        Assert.Equal([TestItems.Entry(1, "ore", 0), TestItems.Entry(3, "ore", 5), TestItems.Entry(2, "dust", 4)], changed);
    }

    [Fact]
    public void Synthesis_RequiredMissionNotCompleted_ReportsFirst()
    {
        var locked = new Recipe("locked", "sword", 1, [("ore", 1)], 100, 1000) { RequiredMissionId = "mission-317" };

        // 材料也不夠：前置任務的原因排在最前面
        var reasons = Synthesis.Check(locked, 1, [], 100_000, BagExpansions.None, GetItem, completedMissionIds: new HashSet<string>());

        Assert.Equal(["MISSION_INCOMPLETE"], reasons);
    }

    [Fact]
    public void Synthesis_RequiredMissionCompleted_ChecksTheRest()
    {
        var locked = new Recipe("locked", "sword", 1, [("ore", 1)], 100, 1000) { RequiredMissionId = "mission-317" };

        var reasons = Synthesis.Check(locked, 1, [], 100_000, BagExpansions.None, GetItem, completedMissionIds: new HashSet<string> { "mission-317" });

        Assert.Equal(["MISSING_MATERIALS"], reasons);
    }

    private static IReadOnlyList<string> Check(Recipe recipe, int attempts, IReadOnlyList<InventoryEntry> bag, long money = 100_000) =>
        Synthesis.Check(recipe, attempts, bag, money, BagExpansions.None, GetItem);

    private static ItemDefinition GetItem(string itemId) =>
        itemId == "sword" ? TestItems.Equipment("sword") : TestItems.Item(itemId, ItemCategory.Material);
}
