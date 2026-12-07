using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Application.Balance;

public enum BalanceSkillLevel
{
    First,
    Max,
}

// DuelsPerMonster：職業對照對每隻怪打幾場單挑；SensitivityDuelsPerMonster：能力敏感度的場數（正式內容要在 15 秒內算完，比職業對照少）
public sealed record BalanceReportOptions(
    BalanceSkillLevel SkillLevel = BalanceSkillLevel.Max,
    int DuelsPerMonster = 100,
    int SensitivityDuelsPerMonster = 50,
    BalanceStatProfile StatProfile = default);

// 參考角色的能力分配：Favored 為 null 時總點數平均分給每一項；否則那一項拿總點數的一半（捨去），其餘平均分給其他項。
// 平均分配除不盡的餘數，依列舉順序各補 1 給前面幾項
public readonly record struct BalanceStatProfile(BaseStat? Favored)
{
    public const string BalancedCode = "balanced";

    public static BalanceStatProfile Balanced => default;

    // balanced 排第一，其餘依 BaseStat 列舉順序；能力項目改了，分配方式跟著變
    public static IReadOnlyList<BalanceStatProfile> All { get; } =
        [Balanced, .. Enum.GetValues<BaseStat>().Select(stat => new BalanceStatProfile(stat))];

    public string Code => Favored is { } stat ? BaseStatCode.Of(stat) : BalancedCode;

    // 不在清單裡的代碼為 null
    public static BalanceStatProfile? FromCode(string code) =>
        All.Where(profile => profile.Code == code).Cast<BalanceStatProfile?>().FirstOrDefault();

    public BaseStats Spread(int total)
    {
        var spread = new BaseStats(0, 0, 0, 0, 0, 0, 0);
        var rest = total;
        var favoredStat = Favored;
        if (favoredStat is { } favored)
        {
            spread = spread.With(favored, total / 2);
            rest -= total / 2;
        }

        var others = Enum.GetValues<BaseStat>().Where(stat => stat != favoredStat).ToList();
        for (var index = 0; index < others.Count; index++)
        {
            spread = spread.With(others[index], rest / others.Count + (index < rest % others.Count ? 1 : 0));
        }

        return spread;
    }
}

// 報告採用的參考角色假設；和遊戲規則無關
public sealed record BalanceAssumptions(
    StatAllocation Allocation,
    int Seed,
    double SimulatedHours,
    int MaxReportedLevel,
    BalanceSkillLevel SkillLevel,
    int DuelsPerMonster,
    int SensitivityDuelsPerMonster,
    double StatIncrease,
    string StatProfile,
    IReadOnlyList<string> StatProfiles);

// Required：該商店等級這項能力的最低需求，沒有需求時為 null；Level：達到需求的最低等級，超過上限時為 null
public sealed record WearLevelCell(int ShopLevel, int? Required, int? Level);

// Stat 是 str、smart、agi、au 之一
public sealed record WearLevelRow(string JobId, string JobName, string Stat, IReadOnlyList<WearLevelCell> Cells);

// 一格單挑的合計；RoundsSurvived 在完全沒損血時為 null
public sealed record DuelTotals(int Duels, int Wins, long DamageDealt, double Seconds, long HealthPointsLost, int Rounds, int MaxHealthPoints)
{
    public double WinRate => Duels == 0 ? 0 : (double)Wins / Duels;

    public double DamagePerSecond => Seconds == 0 ? 0 : DamageDealt / Seconds;

    public double? RoundsSurvived => HealthPointsLost == 0 ? null : MaxHealthPoints / ((double)HealthPointsLost / Rounds);
}

// 職業對照的一格：StatTotal 是參考角色的能力總點數（同一個地區相同）；勝率、每秒傷害、能撐幾回合來自滿血單挑，每小時經驗來自帶技能的冒險模擬
public sealed record MatchupRow(
    int PlaceId,
    string PlaceName,
    bool Restricted,
    int StatTotal,
    string JobId,
    string JobName,
    double WinRate,
    double DamagePerSecond,
    double? RoundsSurvived,
    double ExpPerHour);

// 能力敏感度的一格：Stat 是 BaseStatCode 的代碼；每秒傷害、能撐幾回合是相對變化，勝率是差值；都是各地區的平均，沒有地區可算時為 null
public sealed record SensitivityRow(
    string JobId,
    string JobName,
    string Stat,
    double? DamagePerSecondChange,
    double? RoundsSurvivedChange,
    double? WinRateChange);

// 某項能力加了之後，各地區單挑結果的平均變化
public static class StatSensitivity
{
    public const double Increase = 0.1;

    // 加 10%，無條件進位，至少 1
    public static int RaiseBy(int value) => Math.Max(1, (int)Math.Ceiling(value * Increase));

    // 每秒傷害：之前是 0 的地區不算；能撐幾回合：之前或之後算不出來的地區不算；勝率：每個地區都算
    public static (double? DamagePerSecond, double? RoundsSurvived, double? WinRate) Change(IReadOnlyList<(DuelTotals Before, DuelTotals After)> places)
    {
        var damage = places
            .Where(place => place.Before.DamagePerSecond != 0)
            .Select(place => (place.After.DamagePerSecond - place.Before.DamagePerSecond) / place.Before.DamagePerSecond);
        var rounds = places
            .Where(place => place.Before.RoundsSurvived is not null && place.After.RoundsSurvived is not null)
            .Select(place => (place.After.RoundsSurvived!.Value - place.Before.RoundsSurvived!.Value) / place.Before.RoundsSurvived.Value);
        var winRate = places.Select(place => place.After.WinRate - place.Before.WinRate);
        return (AverageOrNull(damage), AverageOrNull(rounds), AverageOrNull(winRate));
    }

    private static double? AverageOrNull(IEnumerable<double> values)
    {
        var list = values.ToList();
        return list.Count == 0 ? null : list.Average();
    }
}

public sealed record BalanceReport(
    BalanceAssumptions Assumptions,
    IReadOnlyList<int> ShopLevels,
    IReadOnlyList<WearLevelRow> WearLevels,
    IReadOnlyList<MatchupRow> Matchups,
    IReadOnlyList<SensitivityRow> Sensitivities);
