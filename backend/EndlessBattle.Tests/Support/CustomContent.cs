using System.Text.RegularExpressions;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Support;

// 原版匯入的紀錄 id 是「種類-原版編號」；其餘是保留的自訂內容（gaps.md「保留的自訂內容」）
public static partial class CustomContent
{
    public static bool IsCustom(string id) => !OriginalId().IsMatch(id);

    // 中央大陸、魔法王國、蠻荒邊境、末日王城與禁區重做的怪物（規格 central-continent-monsters、magic-kingdom-monsters、wild-frontier-monsters、doom-kingdom-monsters、restricted-zone-monsters）：編號的樣子和原版一樣，但沒有原版紀錄，和原版對照的測試都要先濾掉
    public static readonly IReadOnlySet<string> RedesignedMonsterIds = Enumerable.Range(1001, 211).Select(number => $"monster-{number}").ToHashSet();

    public static bool IsRedesignedMonster(string id) => RedesignedMonsterIds.Contains(id);

    // 奧義、一階職業的新技能（skill-701～708，規格 tier-one-job-skills）、劍士的新技能（skill-711～713，規格 tier-two-swordsman-skills）
    // 、騎士的新技能（skill-721～723，規格 tier-two-knight-skills）、刺客的新技能（skill-731～733，規格 tier-two-assassin-skills）、
    // 魔導師的新技能（skill-741～743，規格 tier-two-mage-skills）、吟遊詩人的新技能（skill-751～753，規格 tier-two-bard-skills）、格鬥家的新技能（skill-761～763，規格 tier-two-fighter-skills）、祈禱師的新技能（skill-771～773，規格 tier-two-priest-skills）、元素劍士的新技能（skill-791～793，規格 tier-two-elemental-swordsman）、咒術師的新技能（skill-801～803，規格 tier-two-hexer-skills）與馴獸師的新技能（skill-781～783，規格 tier-two-tamer-skills）、
    // 中央大陸、魔法王國、蠻荒邊境、末日王城與禁區怪物專用技能（skill-1001～1011，規格 central-continent-monsters；skill-1012～1030，規格 magic-kingdom-monsters；skill-1031～1045，規格 wild-frontier-monsters；skill-1046～1064，規格 doom-kingdom-monsters；skill-1065～1087，規格 restricted-zone-monsters）
    // 是 EBO 新增的技能，編號沿用 skill-n，但不是從原版匯入
    public static IEnumerable<SkillDefinition> ImportedSkills(JsonGameContent content) =>
        content.AllSkills.Where(skill => content.AllJobs.All(job => job.MasterySkillId != skill.Id) && !NewSkillIds.Contains(skill.Id));

    private static readonly HashSet<string> NewSkillIds =
        [.. Enumerable.Range(701, 8).Concat(Enumerable.Range(711, 3)).Concat(Enumerable.Range(721, 3)).Concat(Enumerable.Range(731, 3)).Concat(Enumerable.Range(741, 3)).Concat(Enumerable.Range(751, 3)).Concat(Enumerable.Range(761, 3)).Concat(Enumerable.Range(771, 3)).Concat(Enumerable.Range(781, 3)).Concat(Enumerable.Range(791, 3)).Concat(Enumerable.Range(801, 3)).Concat(Enumerable.Range(1001, 87)).Select(number => $"skill-{number}")];

    [GeneratedRegex(@"^(item|monster|job|skill|mission|recipe|honour|mercenary)-\d+$")]
    private static partial Regex OriginalId();
}
