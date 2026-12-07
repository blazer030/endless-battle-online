using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Pets;

// 餵食時寵物能力的上限：攻＝有效力量＋裝備物理攻擊、魔＝有效智力＋裝備魔法攻擊、防＝裝備物理與魔法護甲較高者。
// 戰鬥數值改由職業決定後，餵食上限仍照這個算法（規格 pets 的 OVER_OWNER 沒有改）
public sealed record PetOwnerLimits(int Attack, int Magic, int Defense)
{
    public static PetOwnerLimits From(Character owner, EquipmentBonus equipment)
    {
        var total = equipment.Effective(owner.Base);
        var bonus = equipment.Total;
        return new PetOwnerLimits(
            Attack: bonus.Attack + total.Strength,
            Magic: bonus.MagicAttack + total.Intelligence,
            Defense: Math.Max(bonus.Defense, bonus.MagicDefense));
    }
}
