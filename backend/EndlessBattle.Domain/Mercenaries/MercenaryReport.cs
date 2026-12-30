namespace EndlessBattle.Domain.Mercenaries;

// 傭兵戰報：Remaining 在解除僱用時為 0；Experience、Money 是打折後的合計；Recent 是最後幾場，依時間
public sealed record MercenaryReport(
    string MercenaryId,
    string Name,
    int Fights,
    int Wins,
    long Experience,
    long Money,
    int LevelsGained,
    int Remaining,
    bool Dismissed,
    IReadOnlyList<MercenaryFight> Recent)
{
    private const int RecentFights = 5;

    public static MercenaryReport Of(MercenaryContract contract, MercenaryRun run) => new(
        contract.MercenaryId,
        contract.Name,
        run.Fights.Count,
        run.Fights.Count(fight => fight.Result == MercenaryFightResult.Won),
        run.Fights.Sum(fight => fight.Experience),
        run.Fights.Sum(fight => fight.Money),
        run.LevelsGained,
        run.Contract?.Remaining ?? 0,
        Dismissed: run.Contract is null,
        run.Fights.TakeLast(RecentFights).ToList());
}
