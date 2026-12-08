using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Domain.Jobs;

// 每個條件各自報告有沒有達成（職業清單用）；不能轉時的錯誤代碼依序
// SAME_JOB、每個沒達到的熟練度條件各一個 PROFICIENCY_LEVEL_TOO_LOW:<jobId>（照內容順序）、STAT_TOO_LOW:<stat>。角色等級不是條件
public sealed record StatCheck(BaseStat Stat, int Minimum, bool Met);

// CurrentLevel 是角色在那個職業的熟練度等級
public sealed record ProficiencyRequirementCheck(string JobId, int Level, int CurrentLevel, bool Met);

public sealed record JobChangeCheck(bool Current, IReadOnlyList<ProficiencyRequirementCheck> Requirements, IReadOnlyList<StatCheck> Stats)
{
    public bool Eligible => !Current && Requirements.All(requirement => requirement.Met) && Stats.All(stat => stat.Met);

    public IReadOnlyList<string> Reasons =>
    [
        .. Current ? [ErrorCodes.SameJob] : Array.Empty<string>(),
        .. Requirements.Where(requirement => !requirement.Met).Select(requirement => ErrorCodes.ProficiencyLevelTooLow(requirement.JobId)),
        .. Stats.Where(stat => !stat.Met).Select(stat => BaseStatCode.StatTooLow(stat.Stat)),
    ];
}

public static class JobChange
{
    // adjustedStats 是角色調整後的四項能力（DerivedStats.Stats：裸點＋有效裝備＋已達到的等級獎勵，再套現職補正）。
    // jobOf 查條件裡的職業（取它的等級門檻）；內容載入時已確認條件的職業都存在
    public static JobChangeCheck Evaluate(
        Character character, BaseStats adjustedStats, JobDefinition target, IReadOnlyList<JobProficiency> proficiency, Func<string, JobDefinition> jobOf)
    {
        long PointsOf(string jobId) => proficiency.FirstOrDefault(row => row.JobId == jobId)?.Proficiency ?? 0;

        var requirements = target.ProficiencyRequirements
            .Select(requirement =>
            {
                var currentLevel = ProficiencyLevel.Of(PointsOf(requirement.JobId), jobOf(requirement.JobId).ProficiencyLevelCosts).Level;
                return new ProficiencyRequirementCheck(requirement.JobId, requirement.Level, currentLevel, currentLevel >= requirement.Level);
            })
            .ToList();

        // 比調整後的能力值（規格 job-change）；只在要求轉職的當下檢查，之後能力掉下來也不會被轉回
        var stats = target.StatRequirements
            .Select(requirement => new StatCheck(requirement.Stat, requirement.Minimum, adjustedStats.Of(requirement.Stat) >= requirement.Minimum))
            .ToList();

        return new JobChangeCheck(character.JobId == target.Id, requirements, stats);
    }

    public static Character Apply(Character character, JobDefinition target) => character with { JobId = target.Id };
}
