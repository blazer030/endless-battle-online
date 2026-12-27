using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Adventure;

public static class DropRoller
{
    private const double ToprFactor = 0.9;

    // 掉落機率是幾分之一：⌊topr × 0.9⌋，傭兵再乘 denominatorFactor；不到 1 表示一定掉落
    public static int Denominator(DropEntry drop, double denominatorFactor = 1) => (int)Math.Floor(drop.Topr * ToprFactor * denominatorFactor);

    // 每項獨立：rand(1, 分母) ≤ 1 才掉落；
    // 分母不到 1 的項目一定掉落且不擲骰。怪物等級不在範圍內的項目跳過、不擲骰。依項目順序回傳道具 id
    public static IReadOnlyList<string> Roll(IReadOnlyList<DropEntry> drops, int monsterLevel, IRandomSource random, double denominatorFactor = 1)
    {
        var dropped = new List<string>();
        foreach (var drop in drops)
        {
            if (!drop.DropsAt(monsterLevel))
            {
                continue;
            }

            var denominator = Denominator(drop, denominatorFactor);
            if (denominator < 1 || PhpRandom.Between(random, 1, denominator) <= 1)
            {
                dropped.Add(drop.ItemId);
            }
        }

        return dropped;
    }
}
