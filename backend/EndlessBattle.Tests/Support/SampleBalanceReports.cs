using EndlessBattle.Application.Balance;
using EndlessBattle.Application.Content;

namespace EndlessBattle.Tests.Support;

// 固定資料只用來辨識來源與選項。真正的戰鬥和經驗由 BalanceReportServiceTests 驗證。
public sealed class SampleBalanceReports : IBalanceReportBuilder
{
    public int Built { get; private set; }

    public BalanceReport Build(IGameContent content, BalanceReportOptions options)
    {
        Built++;
        var profile = options.StatProfile.Code;
        var tag = options.SkillLevel == BalanceSkillLevel.First ? 100 : 200;
        string[] profiles = ["balanced", "strength", "intelligence", "agility", "spirit"];
        var marker = tag + Array.IndexOf(profiles, profile) + 1;
        var assumptions = new BalanceAssumptions(20261104, 8, options.SkillLevel, options.DuelsPerMonster,
            options.SensitivityDuelsPerMonster, 0.1, profile, profiles);
        // 用載入的地點推薦等級當標記，讓測試能分辨真正讀到哪份內容。
        MatchupRow Row(int id) => new(id, $"地點{id}", content.GetPlace(id).Recommended.Minimum,
            "warrior", "戰士", 0.4, marker, 20, 150);
        return new BalanceReport(assumptions, [Row(1), Row(2)], [new SensitivityRow("warrior", "戰士", "strength", 0.15, null, 0)]);
    }

    public IReadOnlyList<BalanceReport> Build(IGameContent content, BalanceReportOptions options, IReadOnlyList<BalanceStatProfile> profiles) =>
        profiles.Select(profile => Build(content, options with { StatProfile = profile })).ToArray();
}
