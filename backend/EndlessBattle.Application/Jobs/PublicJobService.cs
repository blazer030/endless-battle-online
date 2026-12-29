using EndlessBattle.Domain.Characters;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Jobs;

public sealed record GrowthRangeView(int Minimum, int Maximum);

public sealed record JobGrowthView(
    GrowthRangeView Strength,
    GrowthRangeView Intelligence,
    GrowthRangeView Agility,
    GrowthRangeView Spirit,
    GrowthRangeView MaxHealthPoints,
    GrowthRangeView MaxManaPoints);

// Stat 用完整名稱（strength、intelligence…）
public sealed record JobStatRequirementView(string Stat, int Minimum);

public sealed record SkillLevelSummaryView(int Level, string Summary);

// Prerequisite 在沒有前置技能時為 null；Levels 從 1 到最高級，Summary 與技能頁同一份文字
public sealed record JobSkillView(
    string Id,
    string Name,
    string Description,
    SkillType SlotType,
    int MaxLevel,
    SkillPrerequisiteView? Prerequisite,
    IReadOnlyList<SkillLevelSummaryView> Levels);

public sealed record PublicJobView(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    IReadOnlyList<JobStatRequirementView> StatRequirements,
    string MainStat,
    JobGrowthView Growth,
    int? StartingHealthPoints,
    int? StartingManaPoints,
    IReadOnlyList<JobSkillView> Skills,
    IReadOnlyList<JobBonus> Bonuses,
    IReadOnlyList<JobRequirementView> ProficiencyRequirements);

// 轉職條件：職業、它的名稱與需要的熟練度等級
public sealed record JobRequirementView(string JobId, string Name, int Level);

// 不用登入就能看的職業列表：職業定義加上各自教的技能，依內容檔中的順序
public sealed class PublicJobService(IGameContent content)
{
    public IReadOnlyList<PublicJobView> GetAll() => content.AllJobs.Select(ToView).ToList();

    private PublicJobView ToView(JobDefinition job) => new(
        job.Id,
        job.Name,
        job.Tier,
        job.ParentId,
        StatRequirementsOf(job),
        BaseStatCode.Of(job.MainStat),
        GrowthOf(job.Growth),
        job.Starting?.MaxHealthPoints,
        job.Starting?.MaxManaPoints,
        content.SkillsOf(job.Id).Select(ToView).ToList(),
        job.Bonuses,
        ProficiencyRequirementsOf(job, content));

    public static IReadOnlyList<JobStatRequirementView> StatRequirementsOf(JobDefinition job) =>
        job.StatRequirements.Select(requirement => new JobStatRequirementView(BaseStatCode.Of(requirement.Stat), requirement.Minimum)).ToList();

    public static IReadOnlyList<JobRequirementView> ProficiencyRequirementsOf(JobDefinition job, IGameContent content) =>
        job.ProficiencyRequirements
            .Select(requirement => new JobRequirementView(requirement.JobId, content.GetJob(requirement.JobId).Name, requirement.Level))
            .ToList();

    public static JobGrowthView GrowthOf(JobGrowth growth) => new(
        Range(growth.Strength),
        Range(growth.Intelligence),
        Range(growth.Agility),
        Range(growth.Spirit),
        Range(growth.MaxHealthPoints),
        Range(growth.MaxManaPoints));

    private JobSkillView ToView(SkillDefinition skill) => new(
        skill.Id,
        skill.Name,
        skill.Description,
        skill.Type,
        skill.MaxLevel,
        skill.Prerequisite is { } prerequisite
            ? new SkillPrerequisiteView(prerequisite.SkillId, content.GetSkill(prerequisite.SkillId).Name, prerequisite.Level)
            : null,
        skill.Levels.Select(level => new SkillLevelSummaryView(level.Level, SkillSummary.Of(level, skill.Timing))).ToList());

    private static GrowthRangeView Range(StatRange range) => new(range.Minimum, range.Maximum);
}
