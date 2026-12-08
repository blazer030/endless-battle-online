using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Forge;

// ConsumedStone／ConsumedSafeStone：這次要扣掉的精鍊石與安全精鍊石（各 1 顆）
public sealed record RefineOutcome(bool Success, InventoryEntry Entry, bool ConsumedStone, bool ConsumedSafeStone);

public static class Refine
{
    // 原因代碼依序為 NOT_EQUIPMENT、NOT_REFINE_STONE、WRONG_STONE_LEVEL、AT_REFINE_MAX（WOG 先比等級再比上限），只回第一個
    public static IReadOnlyList<string> Check(InventoryEntry equipment, ItemDefinition equipmentDef, ItemDefinition stone)
    {
        if (!equipmentDef.IsEquipment)
        {
            return [ErrorCodes.NotEquipment];
        }

        if (stone.Refine is null)
        {
            return [ErrorCodes.NotRefineStone];
        }

        var target = equipment.RefineLevel + 1;
        if (stone.Refine.Level != target)
        {
            return [ErrorCodes.WrongStoneLevel];
        }

        return target > equipmentDef.RefineMax ? [ErrorCodes.AtRefineMax] : [];
    }

    // 擲 r = rand(1, 100)，10n > r 失敗（成功率 101 − 10n %）；成功才依序擲各能力
    public static RefineOutcome Attempt(
        InventoryEntry equipment, ItemDefinition equipmentDef, ItemDefinition stone, bool useSafeStone, IRandomSource random)
    {
        ForgeGuard.Ensure(Check(equipment, equipmentDef, stone));
        var spec = stone.Refine ?? throw new InvalidOperationException("Check 已確認是精鍊石");
        var target = equipment.RefineLevel + 1;
        var roll = PhpRandom.Between(random, 1, 100);
        if (10 * target > roll)
        {
            // 失敗只損石頭：用安全精鍊石時改扣安全精鍊石、保留精鍊石；裝備永不損毀
            return new RefineOutcome(false, equipment, ConsumedStone: !useSafeStone, ConsumedSafeStone: useSafeStone);
        }

        var bonus = equipment.RefineBonus + Roll(spec, random);
        return new RefineOutcome(true, equipment with { RefineLevel = target, RefineBonus = bonus }, ConsumedStone: true, ConsumedSafeStone: false);
    }

    // 依 StatBonus 的欄位順序擲骰（引數由左至右求值），沒有範圍的能力不擲
    private static StatBonus Roll(RefineStoneSpec spec, IRandomSource random) => new(
        Roll(spec.Strength, random),
        Roll(spec.Intelligence, random),
        Roll(spec.Agility, random),
        Roll(spec.Spirit, random),
        Roll(spec.Attack, random),
        Roll(spec.MagicAttack, random),
        Roll(spec.Defense, random),
        Roll(spec.MagicDefense, random),
        Roll(spec.MaxHealthPoints, random),
        Roll(spec.ArmorPenetration, random),
        Roll(spec.Hit, random),
        Roll(spec.Evasion, random),
        Roll(spec.PhysicalCritical, random),
        Roll(spec.MagicCritical, random),
        Roll(spec.PhysicalCriticalResistance, random),
        Roll(spec.MagicCriticalResistance, random),
        Roll(spec.MagicResistance, random),
        Roll(spec.StatusResistance, random));

    private static int Roll(StatRange? range, IRandomSource random) =>
        range is null ? 0 : PhpRandom.Between(random, range.Minimum, range.Maximum);
}
