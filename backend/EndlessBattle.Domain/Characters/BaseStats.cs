namespace EndlessBattle.Domain.Characters;

// WOG 七項能力：力量、智力、生命、體質、敏捷、魅力、信仰
public enum BaseStat
{
    Strength,
    Intelligence,
    Life,
    Vitality,
    Agility,
    Charisma,
    Faith,
}

public sealed record BaseStats(int Strength, int Intelligence, int Life, int Vitality, int Agility, int Charisma, int Faith)
{
    public int Of(BaseStat stat) => stat switch
    {
        BaseStat.Strength => Strength,
        BaseStat.Intelligence => Intelligence,
        BaseStat.Life => Life,
        BaseStat.Vitality => Vitality,
        BaseStat.Agility => Agility,
        BaseStat.Charisma => Charisma,
        BaseStat.Faith => Faith,
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "未知的能力"),
    };

    // 只換掉一項，其他不變；跟 Of 成對
    public BaseStats With(BaseStat stat, int value) => stat switch
    {
        BaseStat.Strength => this with { Strength = value },
        BaseStat.Intelligence => this with { Intelligence = value },
        BaseStat.Life => this with { Life = value },
        BaseStat.Vitality => this with { Vitality = value },
        BaseStat.Agility => this with { Agility = value },
        BaseStat.Charisma => this with { Charisma = value },
        BaseStat.Faith => this with { Faith = value },
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "未知的能力"),
    };
}

// 對外的能力代碼（原因代碼 STAT_TOO_LOW:<代碼>、轉職需求），集中在這裡產生
public static class BaseStatCode
{
    public static string Of(BaseStat stat) => stat switch
    {
        BaseStat.Strength => "strength",
        BaseStat.Intelligence => "intelligence",
        BaseStat.Life => "life",
        BaseStat.Vitality => "vitality",
        BaseStat.Agility => "agility",
        BaseStat.Charisma => "charisma",
        BaseStat.Faith => "faith",
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "未知的能力"),
    };

    public static string StatTooLow(BaseStat stat) => ErrorCodes.StatTooLow(Of(stat));
}
