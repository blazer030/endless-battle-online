namespace EndlessBattle.Domain.Characters;

// 四項能力：力量、智力、敏捷、精神
public enum BaseStat
{
    Strength,
    Intelligence,
    Agility,
    Spirit,
}

public sealed record BaseStats(int Strength, int Intelligence, int Agility, int Spirit)
{
    public int Of(BaseStat stat) => stat switch
    {
        BaseStat.Strength => Strength,
        BaseStat.Intelligence => Intelligence,
        BaseStat.Agility => Agility,
        BaseStat.Spirit => Spirit,
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "未知的能力"),
    };

    // 只換掉一項，其他不變；跟 Of 成對
    public BaseStats With(BaseStat stat, int value) => stat switch
    {
        BaseStat.Strength => this with { Strength = value },
        BaseStat.Intelligence => this with { Intelligence = value },
        BaseStat.Agility => this with { Agility = value },
        BaseStat.Spirit => this with { Spirit = value },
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
        BaseStat.Agility => "agility",
        BaseStat.Spirit => "spirit",
        _ => throw new ArgumentOutOfRangeException(nameof(stat), stat, "未知的能力"),
    };

    public static string StatTooLow(BaseStat stat) => ErrorCodes.StatTooLow(Of(stat));
}
