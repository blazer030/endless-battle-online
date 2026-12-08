using System.Text.RegularExpressions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Support;

// 原版匯入的紀錄 id 是「種類-原版編號」；其餘是保留的自訂內容（gaps.md「保留的自訂內容」）
public static partial class CustomContent
{
    public static bool IsCustom(string id) => !OriginalId().IsMatch(id);

    // 奧義是 EBO 新增的技能（規格 job-mastery-rewards），編號沿用 skill-n，但不是從原版匯入
    public static IEnumerable<SkillDefinition> ImportedSkills(JsonGameContent content) =>
        content.AllSkills.Where(skill => content.AllJobs.All(job => job.MasterySkillId != skill.Id));

    [GeneratedRegex(@"^(item|monster|job|skill|mission|recipe|honour|mercenary)-\d+$")]
    private static partial Regex OriginalId();
}
