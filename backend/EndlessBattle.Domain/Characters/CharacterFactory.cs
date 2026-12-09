using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Characters;

public static class CharacterFactory
{
    public const int StartingStatValue = 10;
    public const int MainStatBonus = 5;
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
            Base: StartingBase(job.MainStat),
            HealthPoints: starting.MaxHealthPoints,
            ManaPoints: starting.MaxManaPoints,
            BaseMaxHealthPoints: starting.MaxHealthPoints,
            BaseMaxManaPoints: starting.MaxManaPoints,
            PlaceId: startingPlaceId,
            SubPlace: startingSubPlace,
            LastSettledAt: now,
            BagExpansions: BagExpansions.None,
            Version: 0)
        {
            AwaitingFirstEntry = true,
        };
    }

    // 四項各 10，職業的主能力 +5
    private static BaseStats StartingBase(BaseStat mainStat)
    {
        var even = new BaseStats(StartingStatValue, StartingStatValue, StartingStatValue, StartingStatValue);
        return even.With(mainStat, StartingStatValue + MainStatBonus);
    }

    private static void ValidateChoice(int value, int count, string label, string reason)
    {
        if (value < 1 || value > count)
        {
            throw new CharacterCreationException($"{label}選項無效", reason);
        }
    }
}
