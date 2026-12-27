namespace EndlessBattle.Domain.Items;

// 魔石的九種種類，用它加的那一項能力命名（跟內容檔的能力鍵同名）
public static class StoneKinds
{
    // 只留下那個種類的能力，負的當 0
    private static readonly Dictionary<string, Func<StatBonus, StatBonus>> KeepOnly = new()
    {
        ["strength"] = bonus => StatBonus.Zero with { Strength = Math.Max(0, bonus.Strength) },
        ["intelligence"] = bonus => StatBonus.Zero with { Intelligence = Math.Max(0, bonus.Intelligence) },
        ["agility"] = bonus => StatBonus.Zero with { Agility = Math.Max(0, bonus.Agility) },
        ["spirit"] = bonus => StatBonus.Zero with { Spirit = Math.Max(0, bonus.Spirit) },
        ["physicalAttack"] = bonus => StatBonus.Zero with { Attack = Math.Max(0, bonus.Attack) },
        ["magicAttack"] = bonus => StatBonus.Zero with { MagicAttack = Math.Max(0, bonus.MagicAttack) },
        ["physicalArmor"] = bonus => StatBonus.Zero with { Defense = Math.Max(0, bonus.Defense) },
        ["magicArmor"] = bonus => StatBonus.Zero with { MagicDefense = Math.Max(0, bonus.MagicDefense) },
        ["maxHealthPoints"] = bonus => StatBonus.Zero with { MaxHealthPoints = Math.Max(0, bonus.MaxHealthPoints) },
    };

    // 有種類的魔石一定是固定的，而且只加那一項能力；沒有種類或合規則時為 null。內容載入與後台存檔都用這一個
    public static string? ErrorOf(StoneSpec stone)
    {
        if (stone.Kind is not { } kind)
        {
            return null;
        }

        if (!KeepOnly.TryGetValue(kind, out var keepOnly))
        {
            return $"kind 不是九種種類之一：{kind}";
        }

        if (stone.Random)
        {
            return "隨機魔石不能有 kind";
        }

        return stone.Fixed == StatBonus.Zero || keepOnly(stone.Fixed) != stone.Fixed
            ? $"kind 是 {kind}，fixed 必須加這一項能力、不能加別的"
            : null;
    }
}
