using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Forge;

public sealed record SocketOutcome(InventoryEntry Entry, SocketedStone Socket);

// Recovered 為 true 時 StoneId 的魔石回到背包，否則消失
public sealed record RemoveOutcome(bool Recovered, InventoryEntry Entry, string StoneId);

public sealed record DrillOutcome(bool Success, InventoryEntry Entry);

// 孔位從 1 起算；同一件裝備同一種魔石只能鑲一顆
public static class Socket
{
    public const int MaxHoles = 4;

    // 原因代碼依序為 NOT_EQUIPMENT、NOT_STONE、HOLE_OUT_OF_RANGE、HOLE_OCCUPIED、DUPLICATE_STONE，只回第一個
    public static IReadOnlyList<string> CheckInsert(InventoryEntry equipment, ItemDefinition equipmentDef, int hole, ItemDefinition stone, Func<string, ItemDefinition?> findItem) =>
        equipmentDef.IsEquipment ? InsertReasons(equipment, hole, stone, findItem) : [ErrorCodes.NotEquipment];

    public static SocketOutcome Insert(
        InventoryEntry equipment, int hole, ItemDefinition stone, Func<string, ItemDefinition?> findItem, IRandomSource random)
    {
        ForgeGuard.Ensure(InsertReasons(equipment, hole, stone, findItem));
        var spec = stone.Stone ?? throw new InvalidOperationException("InsertReasons 已確認是魔石");
        var socket = new SocketedStone(hole, stone.Id, spec.Random ? Roll(spec.Min ?? StatBonus.Zero, spec.Max ?? StatBonus.Zero, random) : spec.Fixed);
        return new SocketOutcome(equipment with { Sockets = [.. equipment.Sockets.Append(socket).OrderBy(other => other.Hole)] }, socket);
    }

    // 原因代碼依序為 NOT_EQUIPMENT、HOLE_OUT_OF_RANGE、HOLE_EMPTY，只回第一個
    public static IReadOnlyList<string> CheckRemove(InventoryEntry equipment, ItemDefinition equipmentDef, int hole) =>
        equipmentDef.IsEquipment ? RemoveReasons(equipment, hole) : [ErrorCodes.NotEquipment];

    // 擲 rand(1, 100) < 25 回收（24%）；不論成敗該孔都清空
    public static RemoveOutcome Remove(InventoryEntry equipment, int hole, IRandomSource random)
    {
        ForgeGuard.Ensure(RemoveReasons(equipment, hole));
        var removed = equipment.Sockets.Single(socket => socket.Hole == hole);
        var recovered = PhpRandom.Between(random, 1, 100) < 25;
        return new RemoveOutcome(recovered, Emptied(equipment, hole), removed.StoneId);
    }

    // 拆掉之後的裝備：不論回收與否都一樣，擲骰前就能先算
    public static InventoryEntry Emptied(InventoryEntry equipment, int hole) =>
        equipment with { Sockets = [.. equipment.Sockets.Where(socket => socket.Hole != hole)] };

    // 原因代碼依序為 NOT_EQUIPMENT、MAX_HOLES，只回第一個
    public static IReadOnlyList<string> CheckDrill(InventoryEntry equipment, ItemDefinition equipmentDef)
    {
        if (!equipmentDef.IsEquipment)
        {
            return [ErrorCodes.NotEquipment];
        }

        return equipment.Holes >= MaxHoles ? [ErrorCodes.MaxHoles] : [];
    }

    // 擲 rand(1, 100) ≤ 8 成功：同一筆道具的孔數 +1（不換道具 id）
    public static DrillOutcome Drill(InventoryEntry equipment, ItemDefinition equipmentDef, IRandomSource random)
    {
        ForgeGuard.Ensure(CheckDrill(equipment, equipmentDef));
        return PhpRandom.Between(random, 1, 100) <= 8
            ? new DrillOutcome(true, equipment with { Holes = equipment.Holes + 1 })
            : new DrillOutcome(false, equipment);
    }

    private static IReadOnlyList<string> RemoveReasons(InventoryEntry equipment, int hole)
    {
        if (!InRange(equipment, hole))
        {
            return [ErrorCodes.HoleOutOfRange];
        }

        return equipment.Sockets.Any(socket => socket.Hole == hole) ? [] : [ErrorCodes.HoleEmpty];
    }

    private static bool InRange(InventoryEntry equipment, int hole) => hole >= 1 && hole <= Math.Min(equipment.Holes, MaxHoles);

    // 固定魔石不擲骰；隨機魔石依 StatBonus 的欄位順序（Strength、Intelligence、Agility、Spirit、Attack、MagicAttack、Defense、MagicDefense、MaxHealthPoints）各擲一次，範圍 [0, 0] 也照擲
    private static StatBonus Roll(StatBonus min, StatBonus max, IRandomSource random) => new(
        PhpRandom.Between(random, min.Strength, max.Strength),
        PhpRandom.Between(random, min.Intelligence, max.Intelligence),
        PhpRandom.Between(random, min.Agility, max.Agility),
        PhpRandom.Between(random, min.Spirit, max.Spirit),
        PhpRandom.Between(random, min.Attack, max.Attack),
        PhpRandom.Between(random, min.MagicAttack, max.MagicAttack),
        PhpRandom.Between(random, min.Defense, max.Defense),
        PhpRandom.Between(random, min.MagicDefense, max.MagicDefense),
        PhpRandom.Between(random, min.MaxHealthPoints, max.MaxHealthPoints),
        // 穿甲與八個戰鬥值是後來加的：上下限相同（多半都是 0）時不擲，不改變其他魔石的擲骰順序
        RollAdded(min.ArmorPenetration, max.ArmorPenetration, random),
        RollAdded(min.Hit, max.Hit, random),
        RollAdded(min.Evasion, max.Evasion, random),
        RollAdded(min.PhysicalCritical, max.PhysicalCritical, random),
        RollAdded(min.MagicCritical, max.MagicCritical, random),
        RollAdded(min.PhysicalCriticalResistance, max.PhysicalCriticalResistance, random),
        RollAdded(min.MagicCriticalResistance, max.MagicCriticalResistance, random),
        RollAdded(min.MagicResistance, max.MagicResistance, random),
        RollAdded(min.StatusResistance, max.StatusResistance, random));

    private static int RollAdded(int minimum, int maximum, IRandomSource random) =>
        minimum == maximum ? minimum : PhpRandom.Between(random, minimum, maximum);

    private static IReadOnlyList<string> InsertReasons(
        InventoryEntry equipment, int hole, ItemDefinition stone, Func<string, ItemDefinition?> findItem)
    {
        if (stone.Stone is null)
        {
            return [ErrorCodes.NotStone];
        }

        if (!InRange(equipment, hole))
        {
            return [ErrorCodes.HoleOutOfRange];
        }

        if (equipment.Sockets.Any(socket => socket.Hole == hole))
        {
            return [ErrorCodes.HoleOccupied];
        }

        return equipment.Sockets.Any(socket => IsDuplicate(socket)) ? [ErrorCodes.DuplicateStone] : [];

        // 有種類的比種類（不論等級），沒有種類的比道具
        bool IsDuplicate(SocketedStone socket) => stone.Stone.Kind is { } kind
            ? findItem(socket.StoneId)?.Stone?.Kind == kind
            : socket.StoneId == stone.Id;
    }
}
