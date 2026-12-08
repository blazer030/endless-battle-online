using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Jobs;

// 奧義（規格 job-mastery-rewards）：職業練滿 Lv 5 自動會的技能，內容載入與後台存檔共用這裡的檢查
public static class MasterySkill
{
    // 回傳第一個有問題的職業；skillOf 找不到技能時回 null，isTaught 是 job-skills 有沒有任何職業教這個技能
    public static MasterySkillProblem? FindProblem(
        IReadOnlyList<JobDefinition> jobs, Func<string, SkillDefinition?> skillOf, Func<string, bool> isTaught)
    {
        var owners = new Dictionary<string, string>();
        foreach (var job in jobs)
        {
            if (job.MasterySkillId is not { } skillId)
            {
                continue;
            }

            var message = skillOf(skillId) switch
            {
                null => $"的奧義 {skillId} 不存在",
                { MaxLevel: not 1 } => $"的奧義 {skillId} 必須剛好一級",
                { Levels: [{ Money: not 0 } or { Proficiency: not 0 }] } => $"的奧義 {skillId} 的金幣與技能點花費必須是 0",
                _ when isTaught(skillId) => $"的奧義 {skillId} 不能列在 job-skills",
                _ when owners.TryGetValue(skillId, out var owner) => $"的奧義 {skillId} 已經是職業 {owner} 的奧義",
                _ => null,
            };
            if (message is not null)
            {
                return new(job.Id, message);
            }

            owners[skillId] = job.Id;
        }

        return null;
    }
}

public sealed record MasterySkillProblem(string JobId, string Message);
