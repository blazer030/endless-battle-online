using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Battle;

// 地 1 → 水 2 → 火 3 → 木 4 → 風 5 → 毒 6 → 地：前者剋後者；0 為無屬性
public static class ElementTable
{
    public const double Advantage = 1.2;
    public const double Disadvantage = 0.8;
    public const double Neutral = 1.0;

    // 六個屬性的編號與名稱
    public static readonly IReadOnlyList<CharacterOption> Elements =
        [new(1, "地"), new(2, "水"), new(3, "火"), new(4, "木"), new(5, "風"), new(6, "毒")];

    // 屬性名稱；0 或不認得的編號是「無」
    public static string Name(int element) => Elements.FirstOrDefault(option => option.Id == element)?.Name ?? "無";

    public static double Multiplier(int attackerElement, int defenderElement)
    {
        if (attackerElement == 0 || defenderElement == 0)
        {
            return Neutral;
        }

        // 與 WOG s_check(攻方 − 守方) 相同
        return (attackerElement - defenderElement) switch
        {
            -1 or 5 => Advantage,
            1 or -5 => Disadvantage,
            _ => Neutral,
        };
    }
}
