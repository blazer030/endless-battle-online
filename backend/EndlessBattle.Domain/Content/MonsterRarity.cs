namespace EndlessBattle.Domain.Content;

// 怪物有多難從地區蛋孵到（規格 region-eggs「Monsters carry a rarity and a hatchable flag」）；與描述多常遇到的 MonsterFrequency 不同
public enum MonsterRarity
{
    Common,
    Uncommon,
    Rare,
    Legendary,
}

public static class MonsterRarities
{
    // 只認四個名稱本身（大小寫相同）；Enum.TryParse 會把 "3"、"Uncommon, Rare" 當成 Legendary
    public static bool TryParse(string? text, out MonsterRarity rarity)
    {
        foreach (var value in Enum.GetValues<MonsterRarity>())
        {
            if (string.Equals(value.ToString(), text, StringComparison.Ordinal))
            {
                rarity = value;
                return true;
            }
        }

        rarity = default;
        return false;
    }
}
