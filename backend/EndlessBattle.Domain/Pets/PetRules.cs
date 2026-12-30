using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Pets;

public static class PetRules
{
    // 攜帶＋獸欄
    public const int MaxPets = 50, NameMaxLength = 12;

    // 最高等級比怪物的 200 低（規格 pet-growth「Pet levels and the experience they need」）；
    // 取得（PetCapture）、成長（PetGrowth）、內容檢查與 API 回的 maxLevel 都從這裡來
    public const int MinimumLevel = MonsterLevel.MinimumLevel, MaximumLevel = 150;

    // 同時只攜帶一隻：指定的攜帶，其餘全部放回獸欄
    public static IReadOnlyList<Pet> Carry(IReadOnlyList<Pet> pets, long petId) =>
        pets.Select(pet => pet with { Carried = pet.Id == petId }).ToList();

    public static IReadOnlyList<string> CanRelease(Pet pet) => pet.Locked ? [ErrorCodes.PetLocked] : [];

    // 去頭尾空白後 1～12 字；以字碼計算，與資料庫 VARCHAR(12) 一致
    public static IReadOnlyList<string> CanRename(string? name)
    {
        var length = name?.Trim().EnumerateRunes().Count() ?? 0;
        return length is >= 1 and <= NameMaxLength ? [] : [ErrorCodes.NameInvalid];
    }
}
