using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Application.Balance;

public enum BalanceSkillLevel
{
    First,
    Max,
}

// DuelsPerMonster：職業對照對每隻怪打幾場單挑
public sealed record BalanceReportOptions(BalanceSkillLevel SkillLevel = BalanceSkillLevel.Max, int DuelsPerMonster = 100);

// 報告採用的參考角色假設；和遊戲規則無關
public sealed record BalanceAssumptions(
    StatAllocation Allocation, int Seed, double SimulatedHours, int MaxReportedLevel, BalanceSkillLevel SkillLevel, int DuelsPerMonster);

// Required：該商店等級這項能力的最低需求，沒有需求時為 null；Level：達到需求的最低等級，超過上限時為 null
public sealed record WearLevelCell(int ShopLevel, int? Required, int? Level);

// Stat 是 str、smart、agi、au 之一
public sealed record WearLevelRow(string JobId, string JobName, string Stat, IReadOnlyList<WearLevelCell> Cells);

// NextTierHours：比身上武器高一階的整套商店裝備要賺幾小時；沒有下一階或淨收入不是正數時為 null，後者 NextTierUnaffordable 為 true
public sealed record AdventureResult(
    int Fights,
    int Wins,
    double WinRate,
    int Losses,
    int Timeouts,
    double ExpPerHour,
    double GrossMoneyPerHour,
    double NetMoneyPerHour,
    int LevelsGained,
    double? NextTierHours,
    bool NextTierUnaffordable);

public sealed record AdventureRow(
    int PlaceId,
    string PlaceName,
    bool Restricted,
    int Level,
    string JobId,
    string JobName,
    IReadOnlyList<int> EquipmentShopLevels,
    AdventureResult WithoutSkills,
    AdventureResult WithSkills);

// 一格單挑的合計；RoundsSurvived 在完全沒損血時為 null
public sealed record DuelTotals(int Duels, int Wins, long DamageDealt, double Seconds, long HealthPointsLost, int Rounds, int MaxHealthPoints)
{
    public double WinRate => Duels == 0 ? 0 : (double)Wins / Duels;

    public double DamagePerSecond => Seconds == 0 ? 0 : DamageDealt / Seconds;

    public double? RoundsSurvived => HealthPointsLost == 0 ? null : MaxHealthPoints / ((double)HealthPointsLost / Rounds);
}

// 職業對照的一格：勝率、每秒傷害、能撐幾回合來自滿血單挑，每小時經驗來自帶技能的冒險模擬
public sealed record MatchupRow(
    int PlaceId,
    string PlaceName,
    bool Restricted,
    int Level,
    string JobId,
    string JobName,
    IReadOnlyList<int> EquipmentShopLevels,
    double WinRate,
    double DamagePerSecond,
    double? RoundsSurvived,
    double ExpPerHour);

public sealed record BalanceReport(
    BalanceAssumptions Assumptions,
    IReadOnlyList<int> ShopLevels,
    IReadOnlyList<WearLevelRow> WearLevels,
    IReadOnlyList<AdventureRow> Adventures,
    IReadOnlyList<MatchupRow> Matchups);
