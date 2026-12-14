using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Pets;

// 地區蛋孵出哪隻怪（規格 region-eggs「An egg hatches a monster of its place by rarity」）：
// 候選是蛋的地點遭遇列裡可孵的怪，同一隻只算一次、照第一次出現的順序；
// 先在候選實際有的稀有度之間擲 rand(1, 權重和)，照 Common→Legendary 累加比對，再在那個稀有度裡 NextInt 平均選一隻
public static class EggHatching
{
    private static readonly IReadOnlyDictionary<MonsterRarity, int> Weights = new Dictionary<MonsterRarity, int>
    {
        [MonsterRarity.Common] = 70,
        [MonsterRarity.Uncommon] = 22,
        [MonsterRarity.Rare] = 7,
        [MonsterRarity.Legendary] = 1,
    };

    public static MonsterDefinition Choose(IReadOnlyList<MonsterDefinition> encountered, IRandomSource random)
    {
        var candidates = encountered.Where(monster => monster.Hatchable).DistinctBy(monster => monster.Id).ToList();
        if (candidates.Count == 0)
        {
            throw new InvalidOperationException("這個地點沒有可孵的怪");
        }

        var present = Enum.GetValues<MonsterRarity>().Where(rarity => candidates.Any(monster => monster.Rarity == rarity)).ToList();
        var roll = PhpRandom.Between(random, 1, present.Sum(rarity => Weights[rarity]));
        var chosen = present.Last();
        foreach (var rarity in present)
        {
            roll -= Weights[rarity];
            if (roll <= 0)
            {
                chosen = rarity;
                break;
            }
        }

        var ofRarity = candidates.Where(monster => monster.Rarity == chosen).ToList();
        return ofRarity[random.NextInt(ofRarity.Count)];
    }
}
