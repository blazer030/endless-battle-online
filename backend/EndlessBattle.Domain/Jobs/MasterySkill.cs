using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Jobs;

// 奧義（規格 job-mastery-rewards）：職業練滿 Lv 5 自動會的技能，內容載入與後台存檔共用這裡的檢查
public static class MasterySkill
{
    public const int MasteryLevel = 5;

    // 已練滿（熟練度 Lv 5）的職業教的奧義，當作已學 Lv 1；轉職後照樣算
    public static IReadOnlyList<LearnedSkill> Mastered(IEnumerable<JobProficiency> proficiency, Func<string, JobDefinition> jobOf) =>
        proficiency
            .Select(row => (Row: row, Job: jobOf(row.JobId)))
            .Where(pair => pair.Job.MasterySkillId is not null
                && ProficiencyLevel.Of(pair.Row.Proficiency, pair.Job.ProficiencyLevelCosts).Level >= MasteryLevel)
            .Select(pair => new LearnedSkill(pair.Job.MasterySkillId!, 1))
            .ToList();

    // 一個職業的奧義有沒有問題：skill 是 null 表示技能不存在；otherOwner 是已經指到同一個技能的另一個職業
    public static string? FindProblem(string skillId, MasterySkillFacts? skill, string? otherOwner) => skill switch
    {
        null => $"奧義 {skillId} 不存在",
        { LevelCount: not 1 } => $"奧義 {skillId} 必須剛好一級",
        { Priced: true } => $"奧義 {skillId} 的金幣與技能點花費必須是 0",
        { Taught: true } => $"奧義 {skillId} 不能列在 job-skills",
        _ when otherOwner is not null => $"奧義 {skillId} 已經是職業 {otherOwner} 的奧義",
        _ => null,
    };

    // 照內容順序檢查每個職業，回傳第一個有問題的職業；共用同一個奧義時指出後面那個
    public static MasterySkillProblem? FindProblem(IReadOnlyList<JobDefinition> jobs, Func<string, MasterySkillFacts?> skillOf)
    {
        var owners = new Dictionary<string, string>();
        foreach (var job in jobs)
        {
            if (job.MasterySkillId is not { } skillId)
            {
                continue;
            }

            if (FindProblem(skillId, skillOf(skillId), owners.GetValueOrDefault(skillId)) is { } message)
            {
                return new(job.Id, message);
            }

            owners[skillId] = job.Id;
        }

        return null;
    }
}

// 檢查奧義需要的技能資訊：等級數、有沒有任何一級要花金幣或技能點、job-skills 有沒有職業教它
public sealed record MasterySkillFacts(int LevelCount, bool Priced, bool Taught);

public sealed record MasterySkillProblem(string JobId, string Message);
