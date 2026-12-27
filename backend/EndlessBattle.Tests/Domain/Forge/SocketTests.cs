using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Items;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Forge;

// 孔位從 1 起算
public class SocketTests
{
    private static readonly ItemDefinition Sword = TestItems.Equipment("sword", holes: 2);
    private static readonly ItemDefinition Attack = FixedStone("attack-stone", StatBonus.Zero with { Attack = 5 });
    private static readonly ItemDefinition Guard = FixedStone("guard-stone", StatBonus.Zero with { Defense = 3 });

    private static ItemDefinition FixedStone(string id, StatBonus bonus) =>
        TestItems.Item(id, ItemCategory.Stone) with { Stone = new StoneSpec(false, bonus, null, null) };

    private static ItemDefinition KindStone(string id, string kind) =>
        TestItems.Item(id, ItemCategory.Stone) with { Stone = new StoneSpec(false, StatBonus.Zero, null, null) { Kind = kind } };

    private static ItemDefinition? FindStone(string id) => id switch
    {
        "attack-stone" => Attack,
        "guard-stone" => Guard,
        "attack-1" => KindStone(id, "physicalAttack"),
        _ => null,
    };

    private static InventoryEntry Equipment(int holes = 2, params SocketedStone[] sockets) =>
        TestItems.Entry(1, "sword") with { Holes = holes, Sockets = sockets };

    [Fact]
    public void Socket_RejectsDuplicateStoneKind()
    {
        var equipment = Equipment(2, new SocketedStone(1, "attack-stone", Attack.Stone!.Fixed));

        Assert.Equal(["DUPLICATE_STONE"], Socket.CheckInsert(equipment, Sword, 2, Attack, FindStone));
        Assert.Empty(Socket.CheckInsert(equipment, Sword, 2, Guard, FindStone));
        Assert.Throws<InvalidOperationException>(() => Socket.Insert(equipment, 2, Attack, FindStone, new ScriptedRandom(0.0)));
    }

    // 規格 forge「Another level of the same kind is rejected」：等級、道具 id 都不同，種類一樣就算重複
    [Fact]
    public void Another_level_of_the_same_kind_is_rejected()
    {
        var equipment = Equipment(2, new SocketedStone(1, "attack-1", StatBonus.Zero with { Attack = 10 }));

        Assert.Equal(["DUPLICATE_STONE"], Socket.CheckInsert(equipment, Sword, 2, KindStone("attack-3", "physicalAttack"), FindStone));
        Assert.Throws<InvalidOperationException>(() => Socket.Insert(equipment, 2, KindStone("attack-3", "physicalAttack"), FindStone, new ScriptedRandom(0.0)));
    }

    // 規格 forge「Stones of different kinds share an item」
    [Fact]
    public void Stones_of_different_kinds_share_an_item()
    {
        var equipment = Equipment(2, new SocketedStone(1, "attack-1", StatBonus.Zero with { Attack = 10 }));

        Assert.Empty(Socket.CheckInsert(equipment, Sword, 2, KindStone("strength-1", "strength"), FindStone));
    }

    // 規格 forge「Stones without a kind are compared by item」；跟有種類的也不算重複
    [Fact]
    public void Stones_without_a_kind_are_compared_by_item()
    {
        var equipment = Equipment(3, new SocketedStone(1, "attack-stone", Attack.Stone!.Fixed), new SocketedStone(2, "attack-1", StatBonus.Zero with { Attack = 10 }));
        var sword = TestItems.Equipment("sword", holes: 3);

        Assert.Empty(Socket.CheckInsert(equipment, sword, 3, Guard, FindStone));
        Assert.Equal(["DUPLICATE_STONE"], Socket.CheckInsert(equipment, sword, 3, Attack, FindStone));
    }

    // 內容裡已經沒有的魔石不擋別的魔石
    [Fact]
    public void A_socketed_stone_missing_from_the_content_blocks_nothing()
    {
        var equipment = Equipment(2, new SocketedStone(1, "gone", StatBonus.Zero with { Attack = 10 }));

        Assert.Empty(Socket.CheckInsert(equipment, Sword, 2, KindStone("attack-3", "physicalAttack"), FindStone));
    }

    // 孔位必須在 1～裝備自己的孔數之間且是空的
    [Fact]
    public void Socket_RejectsInvalidHoleAndItems()
    {
        var equipment = Equipment(2, new SocketedStone(1, "guard-stone", Guard.Stone!.Fixed));

        Assert.Equal(["NOT_EQUIPMENT"], Socket.CheckInsert(equipment, TestItems.Item("ore", ItemCategory.Material), 2, Attack, FindStone));
        Assert.Equal(["NOT_STONE"], Socket.CheckInsert(equipment, Sword, 2, TestItems.Item("ore", ItemCategory.Material), FindStone));
        Assert.Equal(["HOLE_OUT_OF_RANGE"], Socket.CheckInsert(equipment, Sword, 0, Attack, FindStone));
        Assert.Equal(["HOLE_OUT_OF_RANGE"], Socket.CheckInsert(equipment, Sword, 3, Attack, FindStone));
        Assert.Equal(["HOLE_OCCUPIED"], Socket.CheckInsert(equipment, Sword, 1, Attack, FindStone));
    }

    // 隨機魔石在鑲嵌當下依力量、智力、敏捷、精神、物理攻擊、魔法攻擊、物理護甲、魔法護甲、HP 上限的順序各擲一次 rand(min, max)，
    // 結果寫進孔位後固定；前 4 項與物理護甲、魔法護甲範圍是 [0, 0]
    [Fact]
    public void Socket_RandomStoneRollsOnce()
    {
        var chaos = TestItems.Item("chaos-stone", ItemCategory.Stone) with
        {
            Stone = new StoneSpec(
                true,
                StatBonus.Zero,
                StatBonus.Zero with { Attack = 1, MagicAttack = 1, MaxHealthPoints = 10 },
                StatBonus.Zero with { Attack = 10, MagicAttack = 10, MaxHealthPoints = 50 }),
        };
        var equipment = Equipment();
        double[] zeros = [0.0, 0.0, 0.0, 0.0];
        var random = new ScriptedRandom(0.0, [.. zeros, 0.65, 0.25, 0.0, 0.0, 20.5 / 41]);

        var outcome = Socket.Insert(equipment, 2, chaos, FindStone, random);

        var rolled = StatBonus.Zero with { Attack = 7, MagicAttack = 3, MaxHealthPoints = 30 };
        Assert.Equal(new SocketedStone(2, "chaos-stone", rolled), outcome.Socket);
        Assert.Equal([outcome.Socket], outcome.Entry.Sockets);
        Assert.Equal(9, random.Consumed);
        Assert.Empty(equipment.Sockets);
    }

    [Fact]
    public void Socket_FixedStoneConsumesNoRng()
    {
        var random = new ScriptedRandom(0.0);

        var outcome = Socket.Insert(Equipment(), 1, Attack, FindStone, random);

        Assert.Equal(new SocketedStone(1, "attack-stone", StatBonus.Zero with { Attack = 5 }), outcome.Socket);
        Assert.Equal(0, random.Consumed);
    }

    // rand(1, 100) < 25 回收（24%），否則魔石消失；兩者都會清空該孔
    [Fact]
    public void Unsocket_RecoversAt24Percent()
    {
        var equipment = Equipment(2, new SocketedStone(1, "attack-stone", Attack.Stone!.Fixed), new SocketedStone(2, "guard-stone", Guard.Stone!.Fixed));

        var recovered = Socket.Remove(equipment, 1, new ScriptedRandom(0.0, 0.235));
        var lost = Socket.Remove(equipment, 1, new ScriptedRandom(0.0, 0.245));

        Assert.True(recovered.Recovered);
        Assert.Equal("attack-stone", recovered.StoneId);
        Assert.Equal(["guard-stone"], recovered.Entry.Sockets.Select(socket => socket.StoneId));
        Assert.False(lost.Recovered);
        Assert.Equal(["guard-stone"], lost.Entry.Sockets.Select(socket => socket.StoneId));
        Assert.Equal(2, equipment.Sockets.Count);
    }

    [Fact]
    public void Unsocket_RejectsEmptyOrOutOfRangeHole()
    {
        var equipment = Equipment(2, new SocketedStone(1, "attack-stone", Attack.Stone!.Fixed));

        Assert.Equal(["HOLE_EMPTY"], Socket.CheckRemove(equipment, Sword, 2));
        Assert.Equal(["HOLE_OUT_OF_RANGE"], Socket.CheckRemove(equipment, Sword, 3));
        Assert.Equal(["NOT_EQUIPMENT"], Socket.CheckRemove(equipment, TestItems.Item("ore", ItemCategory.Material), 1));
        Assert.Empty(Socket.CheckRemove(equipment, Sword, 1));
    }

    // rand(1, 100) ≤ 8 成功，同一筆道具孔數 +1；失敗時裝備原封不動
    [Fact]
    public void Drill_SucceedsAt8Percent()
    {
        var equipment = Equipment(2, new SocketedStone(1, "attack-stone", Attack.Stone!.Fixed));

        var succeeded = Socket.Drill(equipment, Sword, new ScriptedRandom(0.0, 0.075));
        var failed = Socket.Drill(equipment, Sword, new ScriptedRandom(0.0, 0.085));

        Assert.True(succeeded.Success);
        Assert.Equal(equipment with { Holes = 3 }, succeeded.Entry);
        Assert.False(failed.Success);
        Assert.Same(equipment, failed.Entry);
    }

    [Fact]
    public void Drill_StopsAtFourHoles()
    {
        Assert.Equal(["MAX_HOLES"], Socket.CheckDrill(Equipment(4), Sword));
        Assert.Empty(Socket.CheckDrill(Equipment(3), Sword));
        Assert.Equal(["NOT_EQUIPMENT"], Socket.CheckDrill(Equipment(0), TestItems.Item("ore", ItemCategory.Material)));
    }
}
