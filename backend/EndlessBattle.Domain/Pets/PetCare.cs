using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Pets;

// 同一級的四種果實效果相同（規格 pets「Fruit menu」）
public sealed record PetFood(string Id, string Name, int Intimacy, long Cost, int SatietyMin, int SatietyMax);

// 餵食（wog_act_pet.php）、飢餓（wog_etc_peo.php）與歲數
public static class PetCare
{
    public const int FeedCooldownSeconds = 10, SatietyFull = 100, IntimacyMax = 100, HungerIntervalSeconds = 900, SecondsPerYear = 864_000, WinsPerIntimacy = 50;

    private const int HungerSatietyMin = 8, HungerSatietyMax = 12;

    // WOG 寫死在程式裡的選單，依選單順序
    public static IReadOnlyList<PetFood> Foods { get; } =
    [
        Small("fruit-vigor-small", "初級活力果實"),
        Small("fruit-aroma-small", "初級香氣果實"),
        Small("fruit-sweet-small", "初級甜味果實"),
        Small("fruit-wild-small", "初級野性果實"),
        Medium("fruit-vigor-medium", "中級活力果實"),
        Medium("fruit-aroma-medium", "中級香氣果實"),
        Medium("fruit-sweet-medium", "中級甜味果實"),
        Medium("fruit-wild-medium", "中級野性果實"),
    ];

    // 依序 TOO_SOON、FULL、NOT_ENOUGH_MONEY，只回第一個成立的；不看主人的能力
    public static IReadOnlyList<string> CanFeed(Pet pet, PetFood food, long money, DateTimeOffset now)
    {
        if (now < NextFeedAt(pet))
        {
            return [ErrorCodes.TooSoon];
        }

        if (pet.Satiety >= SatietyFull)
        {
            return [ErrorCodes.Full];
        }

        return money < food.Cost ? [ErrorCodes.NotEnoughMoney] : [];
    }

    // 只擲飽腹（可以超過 100）；親密度加果實的量、到 100 為止；不改任何能力
    public static Pet Feed(Pet pet, PetFood food, DateTimeOffset now, IRandomSource random)
    {
        var satiety = PhpRandom.Between(random, food.SatietyMin, food.SatietyMax);
        return pet with
        {
            Satiety = pet.Satiety + satiety,
            Intimacy = Math.Min(IntimacyMax, pet.Intimacy + food.Intimacy),
            HungerSince = now,
        };
    }

    // 只看攜帶中的寵物；超過 900 秒扣一次（不論離開多久），只扣飽腹、下限 0；親密度不變
    public static Pet Hunger(Pet pet, DateTimeOffset now, IRandomSource random)
    {
        if (!pet.Carried || (now - pet.HungerSince).TotalSeconds <= HungerIntervalSeconds)
        {
            return pet;
        }

        var satietyLoss = PhpRandom.Between(random, HungerSatietyMin, HungerSatietyMax);
        return pet with
        {
            Satiety = Math.Max(0, pet.Satiety - satietyLoss),
            HungerSince = now,
        };
    }

    // 只顯示，不影響任何數值
    // 帶著打贏的冒險戰鬥：每 50 勝親密度 +1（上限 100）、累計重新開始；親密度 100 時累計維持 0（規格 pets「Winning fights with a carried pet raises intimacy」）
    public static Pet AfterWins(Pet pet, int wins)
    {
        if (wins == 0)
        {
            return pet;
        }

        var total = pet.IntimacyWins + wins;
        var intimacy = Math.Min(IntimacyMax, pet.Intimacy + total / WinsPerIntimacy);
        return pet with { Intimacy = intimacy, IntimacyWins = intimacy == IntimacyMax ? 0 : total % WinsPerIntimacy };
    }

    public static int Age(Pet pet, DateTimeOffset now) =>
        DerivedStats.RoundLikePhp((now - pet.BornAt).TotalSeconds / SecondsPerYear);

    public static DateTimeOffset NextFeedAt(Pet pet) => pet.HungerSince.AddSeconds(FeedCooldownSeconds);

    private static PetFood Small(string id, string name) => new(id, name, Intimacy: 1, Cost: 20, SatietyMin: 10, SatietyMax: 20);

    private static PetFood Medium(string id, string name) => new(id, name, Intimacy: 2, Cost: 50, SatietyMin: 18, SatietyMax: 28);
}
