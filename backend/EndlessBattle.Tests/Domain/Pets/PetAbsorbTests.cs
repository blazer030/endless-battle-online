using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// 規格 pet-growth「A pet gains experience only by absorbing another pet」「Absorbing a pet is refused in four cases」：
// 被餵掉的寵物從清單消失，吃的那隻得到 100 × 等級 × 稀有度倍率；被餵掉那隻的經驗、加成、親密度、個性都不帶過來；沒有亂數
public class PetAbsorbTests
{
    private static readonly MonsterDefinition CommonSpecies =
        new("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: 10, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 0, Spirit: 0, Element: 0, Meet: 0)
        {
            Experience = 1,
            StatedRarity = MonsterRarity.Common,
        };

    // A 吃的、B 被餵掉的；兩隻都在獸欄，C 是攜帶中的
    private static Pet Stored(long id, int level = 1, int experience = 0) =>
        TestPets.Create(name: $"寵物{id}", carried: false) with { Id = id, Level = level, Experience = experience };

    // 規格「Absorbing removes the other pet and gives its worth」：Lv 1、0 經驗吃 Lv 1 的 Common → Lv 2、0；
    // 被餵掉的有經驗 50、親密度 80、四項果實 100、個性危急，都不帶過來（吃的那隻親密度、果實、個性不變）
    [Fact]
    public void Absorbing_gives_the_worth_and_removes_the_other_pet()
    {
        var eater = Stored(1) with { Intimacy = 20, FruitPoints = new PetBonusPoints(3, 4, 5, 6) };
        var eaten = Stored(2, experience: 50) with { Intimacy = 80, FruitPoints = new PetBonusPoints(100, 100, 100, 100), Personality = PetPersonality.Desperate };

        var pets = PetGrowth.Absorb([eater, eaten], 1, 2, CommonSpecies);

        Assert.Equal([eater with { Level = 2, Experience = 0 }], pets);
    }

    // 規格「Absorbing a pet is refused in four cases」的 refusals 表逐列，照順序只回第一個
    [Theory]
    [InlineData("not the character's", "stored pet", "PET_UNKNOWN")]
    [InlineData("stored pet A", "not the character's", "PET_UNKNOWN")]
    [InlineData("stored pet A", "the same pet A", "SAME_PET")]
    [InlineData("stored pet A", "the carried pet", "PET_CARRIED")]
    [InlineData("level 200 pet", "stored pet B", "MAX_LEVEL")]
    public void Absorbing_is_refused(string absorbing, string absorbed, string reason)
    {
        var pets = new[] { Stored(1), Stored(2), Stored(3) with { Carried = true }, Stored(4, level: 200) };
        long IdOf(string pet) => pet switch
        {
            "not the character's" => 99,
            "stored pet" or "stored pet A" or "the same pet A" => 1,
            "stored pet B" => 2,
            "the carried pet" => 3,
            _ => 4,
        };

        Assert.Equal([reason], PetGrowth.CanAbsorb(pets, IdOf(absorbing), IdOf(absorbed)));
    }

    // 什麼都不對時只回第一個：不是這個角色的 id 兩邊相同 → PET_UNKNOWN
    [Fact]
    public void Only_the_first_reason_is_reported()
    {
        Assert.Equal(["PET_UNKNOWN"], PetGrowth.CanAbsorb([Stored(1)], 99, 99));
    }

    // 攜帶中的寵物可以吃別隻：吃完仍是攜帶中
    [Fact]
    public void A_carried_pet_may_absorb()
    {
        var carried = Stored(1) with { Carried = true };
        IReadOnlyList<Pet> pets = [carried, Stored(2)];

        Assert.Empty(PetGrowth.CanAbsorb(pets, 1, 2));
        Assert.Equal([carried with { Level = 2 }], PetGrowth.Absorb(pets, 1, 2, CommonSpecies));
    }

    // 規格「A pet may pass its owner」：Lv 2、0 經驗吃 Lv 3 的 Common（300）→ 升到 Lv 3 用掉 200，剩 100；不看主人的等級
    [Fact]
    public void A_pet_may_pass_its_owner()
    {
        var pets = PetGrowth.Absorb([Stored(1, level: 2), Stored(2, level: 3)], 1, 2, CommonSpecies);

        Assert.Equal((3, 100), (Assert.Single(pets).Level, pets[0].Experience));
    }

    // 其他寵物照原樣留著、順序不變
    [Fact]
    public void The_other_pets_stay()
    {
        var third = Stored(3) with { Carried = true };

        var pets = PetGrowth.Absorb([Stored(1), Stored(2), third], 1, 2, CommonSpecies);

        Assert.Equal([1L, 3L], pets.Select(pet => pet.Id));
        Assert.Equal(third, pets[1]);
    }
}
