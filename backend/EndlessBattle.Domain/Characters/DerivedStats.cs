using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Characters;

public sealed record DerivedStats(int Attack, int MagicAttack, int Defense, int MagicDefense, int MaxHealthPoints, int MaxManaPoints)
{
    public static DerivedStats From(Character character) => From(character, EquipmentBonus.Zero);

    // 物攻、魔攻＝有效力量、智力＋裝備；物防、魔防只看裝備；HP 上限＝基礎上限＋裝備，SP 上限＝基礎上限
    public static DerivedStats From(Character character, EquipmentBonus equipment)
    {
        var total = equipment.Effective(character.Base);
        var bonus = equipment.Total;
        return new DerivedStats(
            Attack: bonus.Attack + total.Strength,
            MagicAttack: bonus.MagicAttack + total.Intelligence,
            Defense: bonus.Defense,
            MagicDefense: bonus.MagicDefense,
            MaxHealthPoints: character.BaseMaxHealthPoints + bonus.MaxHealthPoints,
            MaxManaPoints: character.BaseMaxManaPoints);
    }

    // 與 PHP round 相同：.5 遠離零進位
    public static int RoundLikePhp(double value) => (int)Math.Round(value, MidpointRounding.AwayFromZero);
}
