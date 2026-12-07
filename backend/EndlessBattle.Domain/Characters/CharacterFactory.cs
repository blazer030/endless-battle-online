using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Characters;

public static class CharacterFactory
{
    public const int TotalPoints = 10;
    public const int StartingBonus = 10;
    public const int UnallocatedStatValue = 10;
    public const long StartingMoney = 2000;
    public const int StartingLevel = 1;
    public const long StartingNextLevelExperience = 1000;
    public const int StartingJobTier = 1;

    // 違反規則時丟 CharacterCreationException
    public static Character Create(
        long accountId,
        CreateCharacterCommand command,
        JobDefinition job,
        int startingPlaceId,
        int? startingSubPlace,
        DateTimeOffset now)
    {
        var allocation = command.Allocation;
        ValidateAllocation(allocation);
        ValidateChoice(command.Sex, CharacterOptions.Sexes.Count, "性別", ErrorCodes.SexInvalid);
        ValidateChoice(command.Element, CharacterOptions.Elements.Count, "屬性", ErrorCodes.ElementInvalid);
        ValidateChoice(command.Birth, CharacterOptions.Births.Count, "出生地", ErrorCodes.BirthInvalid);
        if (job.Tier != StartingJobTier)
        {
            throw new CharacterCreationException("只能選擇初階職業", ErrorCodes.JobNotFirstTier);
        }

        // 內容載入保證初階職業有起始值
        var starting = job.Starting ?? throw new InvalidOperationException($"初階職業 {job.Id} 沒有起始 HP、SP");

        return new Character(
            Id: 0,
            AccountId: accountId,
            Name: command.Name,
            Level: StartingLevel,
            Experience: 0,
            NextLevelExperience: StartingNextLevelExperience,
            Money: StartingMoney,
            Sex: command.Sex,
            Element: command.Element,
            Birth: command.Birth,
            JobId: job.Id,
            Base: new BaseStats(
                Strength: allocation.Strength + StartingBonus,
                Intelligence: allocation.Intelligence + StartingBonus,
                Life: allocation.Life + StartingBonus,
                Vitality: UnallocatedStatValue,
                Agility: allocation.Agility + StartingBonus,
                Charisma: UnallocatedStatValue,
                Faith: UnallocatedStatValue),
            HealthPoints: starting.MaxHealthPoints,
            ManaPoints: starting.MaxManaPoints,
            BaseMaxHealthPoints: starting.MaxHealthPoints,
            BaseMaxManaPoints: starting.MaxManaPoints,
            PlaceId: startingPlaceId,
            SubPlace: startingSubPlace,
            LastSettledAt: now,
            BagExpansions: BagExpansions.None,
            Version: 0);
    }

    // 每項至少 1 點、總和剛好 10（WOG 允許沒分完，這裡不允許：沒分完沒有好處，多半是誤點）
    private static void ValidateAllocation(StatAllocation allocation)
    {
        int[] points = [allocation.Strength, allocation.Intelligence, allocation.Life, allocation.Agility];
        if (points.Any(point => point < 1))
        {
            throw new CharacterCreationException("每項能力至少要分配 1 點", ErrorCodes.StatBelowOne);
        }

        // 先擋單項過大，避免加總溢位
        if (points.Any(point => point > TotalPoints) || points.Sum() != TotalPoints)
        {
            throw new CharacterCreationException($"能力點數必須剛好分完 {TotalPoints} 點", ErrorCodes.PointsNotSpent);
        }
    }

    private static void ValidateChoice(int value, int count, string label, string reason)
    {
        if (value < 1 || value > count)
        {
            throw new CharacterCreationException($"{label}選項無效", reason);
        }
    }
}
