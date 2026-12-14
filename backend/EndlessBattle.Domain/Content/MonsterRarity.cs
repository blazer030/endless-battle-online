namespace EndlessBattle.Domain.Content;

// 怪物有多難從地區蛋孵到（規格 region-eggs「Monsters carry a rarity and a hatchable flag」）；與描述多常遇到的 MonsterFrequency 不同
public enum MonsterRarity
{
    Common,
    Uncommon,
    Rare,
    Legendary,
}
