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
    public static int Worth(Pet pet, MonsterDefinition species) => Worth(pet, species.Rarity);

    // 物種已從內容檔移除時呼叫端以 Common 計
    public static int Worth(Pet pet, MonsterRarity rarity) => ExperiencePerLevel * pet.Level * rarity switch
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

    // 餵寵物（規格 pet-growth「Absorbing a pet is refused in four cases」）：照順序只回第一個原因；攜帶中的可以吃別隻，但不能被吃
    public static IReadOnlyList<string> CanAbsorb(IReadOnlyList<Pet> pets, long petId, long absorbedPetId)
    {
        var pet = pets.FirstOrDefault(candidate => candidate.Id == petId);
        var absorbed = pets.FirstOrDefault(candidate => candidate.Id == absorbedPetId);
        if (pet is null || absorbed is null)
        {
            return [ErrorCodes.PetUnknown];
        }

        if (petId == absorbedPetId)
        {
            return [ErrorCodes.SamePet];
        }

        if (absorbed.Carried)
        {
            return [ErrorCodes.PetCarried];
        }

        return pet.Level >= MonsterLevel.MaximumLevel ? [ErrorCodes.MaxLevel] : [];
    }

    // 被餵掉的從清單移除，吃的那隻得到它的價值；其他寵物與吃的那隻的親密度、加成、個性都不變。先用 CanAbsorb 檢查
    public static IReadOnlyList<Pet> Absorb(IReadOnlyList<Pet> pets, long petId, long absorbedPetId, MonsterDefinition absorbedSpecies) =>
        Absorb(pets, petId, absorbedPetId, absorbedSpecies.Rarity);

    public static IReadOnlyList<Pet> Absorb(IReadOnlyList<Pet> pets, long petId, long absorbedPetId, MonsterRarity absorbedRarity)
    {
        var worth = Worth(pets.Single(pet => pet.Id == absorbedPetId), absorbedRarity);
        return pets
            .Where(pet => pet.Id != absorbedPetId)
            .Select(pet => pet.Id == petId ? Gain(pet, worth) : pet)
            .ToList();
    }
}
