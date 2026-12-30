using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

public class PetRulesTests
{
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Release_RequiresAnUnlockedPet(bool carried)
    {
        var pet = TestPets.Create(carried: carried);

        Assert.Equal(["PET_LOCKED"], PetRules.CanRelease(pet with { Locked = true }));
        Assert.Empty(PetRules.CanRelease(pet));
    }

    [Fact]
    public void Carry_StoresThePreviouslyCarried()
    {
        IReadOnlyList<Pet> pets =
        [
            TestPets.Create(name: "甲", carried: true) with { Id = 1 },
            TestPets.Create(name: "乙", carried: false) with { Id = 2 },
            TestPets.Create(name: "丙", carried: false) with { Id = 3 },
        ];

        var carried = PetRules.Carry(pets, petId: 3);

        Assert.Equal([false, false, true], carried.Select(pet => pet.Carried));
        Assert.Equal([1L, 2L, 3L], carried.Select(pet => pet.Id));
    }

    [Theory]
    [InlineData(null, false)]
    [InlineData("", false)]
    [InlineData("   ", false)]
    [InlineData("一二三四五六七八九十一二三", false)]
    [InlineData("一二三四五六七八九十一二", true)]
    [InlineData("  小風  ", true)]
    // 以字碼計：emoji 一個算一個字
    [InlineData("😀😀😀😀😀😀😀😀😀😀😀😀", true)]
    [InlineData("😀😀😀😀😀😀😀😀😀😀😀😀😀", false)]
    public void Rename_RejectsEmptyOrTooLong(string? name, bool valid)
    {
        Assert.Equal(valid ? [] : ["NAME_INVALID"], PetRules.CanRename(name));
    }
}
