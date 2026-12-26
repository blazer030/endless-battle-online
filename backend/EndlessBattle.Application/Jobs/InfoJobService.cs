using EndlessBattle.Application.Content;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Jobs;

// Money 是學到這一級的費用；Rows 與登入後的技能頁同一份
public sealed record InfoSkillLevelView(int Level, long Money, IReadOnlyList<SkillDetailRow> Rows);

public sealed record InfoSkillView(SkillDefinition Skill, bool Mastery, IReadOnlyList<InfoSkillLevelView> Levels);

// Job 是內容定義；Skills 是職業教的技能（照技能頁的順序），有奧義時排在最後；Growth、StatRequirements 與 ProficiencyRequirements 是跟公開職業清單同一種整理好的寫法
public sealed record InfoJobView(
    JobDefinition Job,
    string MainStat,
    JobGrowthView Growth,
    IReadOnlyList<JobStatRequirementView> StatRequirements,
    IReadOnlyList<JobRequirementView> ProficiencyRequirements,
    IReadOnlyList<InfoSkillView> Skills);

// 資訊頁職業分頁的全部資料，不用登入；依內容檔中的順序
public sealed class InfoJobService(IGameContent content)
{
    public IReadOnlyList<InfoJobView> GetAll() => content.AllJobs.Select(ToView).ToList();

    private InfoJobView ToView(JobDefinition job) => new(
        job,
        BaseStatCode.Of(job.MainStat),
        PublicJobService.GrowthOf(job.Growth),
        PublicJobService.StatRequirementsOf(job),
        PublicJobService.ProficiencyRequirementsOf(job, content),
        SkillsOf(job));

    private List<InfoSkillView> SkillsOf(JobDefinition job)
    {
        var skills = content.SkillsOf(job.Id).Select(skill => ToView(skill, mastery: false)).ToList();
        if (job.MasterySkillId is { } masteryId)
        {
            skills.Add(ToView(content.GetSkill(masteryId), mastery: true));
        }

        return skills;
    }

    private static InfoSkillView ToView(SkillDefinition skill, bool mastery) => new(
        skill,
        mastery,
        skill.Levels.Select(level => new InfoSkillLevelView(level.Level, level.Money, SkillSummary.RowsOf(level, skill.Role, skill.Timing))).ToList());
}
