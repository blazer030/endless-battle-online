using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Pets;

// 寵物的等級與經驗（規格 pet-growth「Pet levels and the experience they need」）：升下一級要 100 × 目前等級，
// 多的留著、夠就繼續升；上限是怪物的最高等級，到了經驗歸 0、多的丟掉；不看主人的等級
public static class PetGrowth
{
    private const int ExperiencePerLevel = 100;

    // Lv 200 時是 0
    public static int ExperienceToNextLevel(int level) => level >= MonsterLevel.MaximumLevel ? 0 : ExperiencePerLevel * level;

    // 被餵掉時值多少（規格 pet-growth「A pet gains experience only by absorbing another pet」）：100 × 等級 × 物種有效稀有度的倍率
    public static int Worth(Pet pet, MonsterDefinition species) => ExperiencePerLevel * pet.Level * species.Rarity switch
    {
        MonsterRarity.Common => 1,
        MonsterRarity.Uncommon => 2,
        MonsterRarity.Rare => 4,
        _ => 10,
    };

    public static Pet Gain(Pet pet, int experience)
    {
        var (level, total) = (pet.Level, (long)pet.Experience + experience);
        while (level < MonsterLevel.MaximumLevel && total >= ExperienceToNextLevel(level))
        {
            total -= ExperienceToNextLevel(level);
            level++;
        }

        return pet with { Level = level, Experience = level >= MonsterLevel.MaximumLevel ? 0 : (int)total };
    }
}
