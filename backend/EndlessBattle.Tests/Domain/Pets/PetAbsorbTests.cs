using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// 規格 pet-growth「A pet gains experience only by absorbing another pet」「Absorbing a pet is refused in four cases」：
// 被餵掉的寵物從清單消失，吃的那隻得到 100 × 等級 × 稀有度倍率；被餵掉那隻的經驗、加成、親密度、個性都不帶過來；沒有亂數
public class PetAbsorbTests
{
    private static MonsterRarity RarityOf(Pet pet) => MonsterRarity.Common;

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

        var pets = PetGrowth.Absorb([eater, eaten], 1, [2], RarityOf);

        Assert.Equal([eater with { Level = 2, Experience = 0 }], pets);
    }

    // 規格「Absorbing a pet is refused in four cases」的 refusals 表逐列，照順序只回第一個
    [Theory]
    [InlineData("not the character's", "stored pet", "PET_UNKNOWN")]
    [InlineData("stored pet A", "stored pet B, not the character's", "PET_UNKNOWN")]
    [InlineData("stored pet A", "the same pet A", "SAME_PET")]
    [InlineData("stored pet A", "stored pet B, the carried pet", "PET_CARRIED")]
    [InlineData("stored pet A", "locked pet B, the carried pet", "PET_CARRIED")]
    [InlineData("level 150 pet", "locked pet B", "PET_LOCKED")]
    [InlineData("level 150 pet", "stored pet B", "MAX_LEVEL")]
    public void Absorbing_is_refused(string absorbing, string absorbed, string reason)
    {
        var pets = new[] { Stored(1), Stored(2), Stored(3) with { Carried = true }, Stored(4, level: 150), Stored(5) with { Locked = true } };
        long IdOf(string pet) => pet switch
        {
            "not the character's" => 99,
            "stored pet" or "stored pet A" or "the same pet A" => 1,
            "stored pet B" => 2,
            "the carried pet" => 3,
            "level 150 pet" => 4,
            "locked pet B" => 5,
            _ => throw new ArgumentOutOfRangeException(nameof(pet)),
        };

        Assert.Equal([reason], PetGrowth.CanAbsorb(pets, IdOf(absorbing), [.. absorbed.Split(", ").Select(IdOf)]));
    }

    // 好幾個原因都成立時照順序只回第一個：不認識的 → 自己 → 攜帶中 → 鎖定 → 滿級
    [Theory]
    [InlineData(99, new long[] { 99 }, "PET_UNKNOWN")]
    [InlineData(4, new long[] { 2, 3, 4, 99 }, "PET_UNKNOWN")]
    [InlineData(4, new long[] { 2, 3, 4 }, "SAME_PET")]
    [InlineData(4, new long[] { 2, 3 }, "PET_CARRIED")]
    [InlineData(4, new long[] { 2 }, "PET_LOCKED")]
    public void Only_the_first_reason_is_reported(long petId, long[] absorbedPetIds, string reason)
    {
        var pets = new[] { Stored(2) with { Locked = true }, Stored(3) with { Carried = true }, Stored(4, level: 150) };

        Assert.Equal([reason], PetGrowth.CanAbsorb(pets, petId, absorbedPetIds));
    }

    // 規格「A repeated id counts once」：同一隻 Lv 1 的 Common 列兩次只算 100 → Lv 2、0
    [Fact]
    public void A_repeated_id_counts_once()
    {
        IReadOnlyList<Pet> pets = [Stored(1), Stored(2)];

        Assert.Empty(PetGrowth.CanAbsorb(pets, 1, [2, 2]));
        Assert.Equal([Stored(1, level: 2)], PetGrowth.Absorb(pets, 1, [2, 2], RarityOf));
    }

    // 每一隻照自己物種的稀有度計價：Lv 1 Common 100＋Lv 1 Rare 400 → 100 升 Lv 2、200 升 Lv 3，剩 200
    [Fact]
    public void Each_absorbed_pet_counts_by_its_own_rarity()
    {
        var pets = PetGrowth.Absorb(
            [Stored(1), Stored(2), Stored(3)], 1, [2, 3], pet => pet.Id == 3 ? MonsterRarity.Rare : MonsterRarity.Common);

        Assert.Equal([Stored(1, level: 3, experience: 200)], pets);
    }

    [Fact]
    public void Absorb_LockedRecipientGainsExperienceAndKeepsLock()
    {
        var recipient = Stored(1) with { Locked = true };
        IReadOnlyList<Pet> pets = [recipient, Stored(2)];

        Assert.Empty(PetGrowth.CanAbsorb(pets, 1, [2]));
        Assert.Equal([recipient with { Level = 2 }], PetGrowth.Absorb(pets, 1, [2], RarityOf));
    }

    // 攜帶中的寵物可以吃別隻：吃完仍是攜帶中
    [Fact]
    public void A_carried_pet_may_absorb()
    {
        var carried = Stored(1) with { Carried = true };
        IReadOnlyList<Pet> pets = [carried, Stored(2)];

        Assert.Empty(PetGrowth.CanAbsorb(pets, 1, [2]));
        Assert.Equal([carried with { Level = 2 }], PetGrowth.Absorb(pets, 1, [2], RarityOf));
    }

    // 規格「A pet may pass its owner」：Lv 2、0 經驗吃 Lv 3 的 Common（300）→ 升到 Lv 3 用掉 200，剩 100；不看主人的等級
    [Fact]
    public void A_pet_may_pass_its_owner()
    {
        var pets = PetGrowth.Absorb([Stored(1, level: 2), Stored(2, level: 3)], 1, [2], RarityOf);

        Assert.Equal((3, 100), (Assert.Single(pets).Level, pets[0].Experience));
    }

    // 其他寵物照原樣留著、順序不變
    [Fact]
    public void The_other_pets_stay()
    {
        var third = Stored(3) with { Carried = true };

        var pets = PetGrowth.Absorb([Stored(1), Stored(2), third], 1, [2], RarityOf);

        Assert.Equal([1L, 3L], pets.Select(pet => pet.Id));
        Assert.Equal(third, pets[1]);
    }
}
