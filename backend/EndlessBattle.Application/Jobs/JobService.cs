using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Skills;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Jobs;

public sealed record JobOption(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    string? ParentName,
    IReadOnlyList<StatCheck> StatRequirements,
    BaseStat MainStat,
    JobGrowth Growth,
    JobStartingValues? Starting,
    bool Current,
    bool Eligible)
{
    // 這個職業的熟練度：封頂後的點數、等級、這一級的進度與下一級要的點數（沒當過為 0 點、Lv 0）
    public required ProficiencyLevel Proficiency { get; init; }

    // 轉職條件，照內容順序；Name 是條件職業的名稱
    public IReadOnlyList<JobOptionRequirement> ProficiencyRequirements { get; init; } = [];

    // 職業教的技能，照技能內容順序
    public IReadOnlyList<JobOptionSkill> Skills { get; init; } = [];

    public IReadOnlyList<JobBonus> Bonuses { get; init; } = [];

    // 熟練度 Lv 1～5 的等級獎勵，照等級排；Reached 是角色在這個職業的熟練度等級已達到
    public IReadOnlyList<JobOptionLevelBonus> LevelBonuses { get; init; } = [];

    // 奧義，沒有時為 null
    public JobOptionMasterySkill? MasterySkill { get; init; }
}

public sealed record JobOptionLevelBonus(int Level, JobBonus Bonus, bool Reached);

// Rows 是奧義唯一一級的數值列；Mastered 是這個職業已練滿
public sealed record JobOptionMasterySkill(
    string Id,
    string Name,
    SkillType SlotType,
    SkillTiming Timing,
    string Description,
    string? Icon,
    IReadOnlyList<SkillDetailRow> Rows,
    bool Mastered);

// Level 是角色目前的技能等級（沒學為 0）；Levels 是 1～MaxLevel 每級的數值列（同技能頁）
public sealed record JobOptionSkill(
    string Id,
    string Name,
    string Description,
    SkillType SlotType,
    string? Icon,
    int MaxLevel,
    int Level,
    JobOptionSkillPrerequisite? Prerequisite,
    IReadOnlyList<JobOptionSkillLevel> Levels);

public sealed record JobOptionRequirement(string JobId, string Name, int Level, int CurrentLevel, bool Met);

public sealed record JobOptionSkillPrerequisite(string SkillId, string Name, int Level);

public sealed record JobOptionSkillLevel(int Level, IReadOnlyList<SkillDetailRow> Rows);

public sealed class JobService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    ISkillBookRepository skillBook,
    IEquipmentRepository equipment,
    IGameContent content,
    IUnitOfWork unitOfWork)
{
    public async Task<IReadOnlyList<JobOption>> ListAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var rows = await proficiencies.ListAsync(character.Id, cancellationToken);
        var adjusted = await AdjustedStatsAsync(character, rows, cancellationToken);
        var levels = (await skillBook.ListAsync(character.Id, cancellationToken))
            .ToDictionary(learned => learned.SkillId, learned => learned.Level, StringComparer.Ordinal);

        return content.AllJobs.Select(job =>
        {
            var check = JobChange.Evaluate(character, adjusted, job, rows, content.GetJob);
            var own = rows.FirstOrDefault(row => row.JobId == job.Id)?.Proficiency ?? 0;
            var proficiency = ProficiencyLevel.Of(own, job.ProficiencyLevelCosts);
            return new JobOption(
                job.Id,
                job.Name,
                job.Tier,
                job.ParentId,
                job.ParentId is null ? null : content.GetJob(job.ParentId).Name,
                check.Stats,
                job.MainStat,
                job.Growth,
                job.Starting,
                check.Current,
                check.Eligible)
            {
                Proficiency = proficiency,
                ProficiencyRequirements = check.Requirements
                    .Select(requirement => new JobOptionRequirement(
                        requirement.JobId, content.GetJob(requirement.JobId).Name, requirement.Level, requirement.CurrentLevel, requirement.Met))
                    .ToList(),
                Skills = content.SkillsOf(job.Id).Select(skill => ToSkill(skill, levels.GetValueOrDefault(skill.Id))).ToList(),
                Bonuses = job.Bonuses,
                LevelBonuses = job.ProficiencyLevelBonuses
                    .Select(entry => new JobOptionLevelBonus(entry.Level, entry.Bonus, proficiency.Level >= entry.Level))
                    .ToList(),
                MasterySkill = job.MasterySkillId is { } masteryId
                    ? ToMasterySkill(content.GetSkill(masteryId), proficiency.Level >= Domain.Jobs.MasterySkill.MasteryLevel)
                    : null,
            };
        }).ToList();
    }

    private static JobOptionMasterySkill ToMasterySkill(SkillDefinition skill, bool mastered) => new(
        skill.Id, skill.Name, skill.Type, skill.Timing, skill.Description, skill.Icon, SkillSummary.RowsOf(skill.LevelAt(1), skill.Role, skill.Timing), mastered);

    private JobOptionSkill ToSkill(SkillDefinition skill, int level) => new(
        skill.Id,
        skill.Name,
        skill.Description,
        skill.Type,
        skill.Icon,
        skill.MaxLevel,
        level,
        skill.Prerequisite is { } prerequisite
            ? new JobOptionSkillPrerequisite(prerequisite.SkillId, content.GetSkill(prerequisite.SkillId).Name, prerequisite.Level)
            : null,
        skill.Levels.Select(skillLevel => new JobOptionSkillLevel(skillLevel.Level, SkillSummary.RowsOf(skillLevel, skill.Role, skill.Timing))).ToList());

    // 轉職只換職業：裝備、補給、背包、技能欄都不動（2026-12-02 取代設計文件 §5.2 的「裝備全部卸下回背包」）
    public Task<CharacterProfile> ChangeAsync(long accountId, string jobId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var target = content.AllJobs.FirstOrDefault(job => job.Id == jobId)
                ?? throw new InputValidationException("找不到職業", [ErrorCodes.JobUnknown]);
            var rows = await proficiencies.ListAsync(character.Id, cancellationToken);

            var check = JobChange.Evaluate(character, await AdjustedStatsAsync(character, rows, cancellationToken), target, rows, content.GetJob);
            if (!check.Eligible)
            {
                throw new InputValidationException("轉職條件不符", check.Reasons);
            }

            // 新職業可能讓裝備失效、HP 上限變低：目前 HP 跟著壓到上限
            var changed = JobChange.Apply(character, target);
            var bonus = await equipment.LoadBonusAsync(changed, ReachedLevelBonuses.Of(rows, content.GetJob), content, cancellationToken);
            var updated = await characters.UpdateAsync(Vitals.CapHealthPoints(changed, DerivedStats.MaxHealthPointsOf(changed, bonus)), cancellationToken);
            return new CharacterProfile(updated, rows, bonus);
        }, cancellationToken);

    // 轉職的能力條件看調整後的能力：裸點＋有效裝備＋已達到的等級獎勵，再套現職補正（規格 job-change）
    private async Task<BaseStats> AdjustedStatsAsync(Character character, IReadOnlyList<JobProficiency> rows, CancellationToken cancellationToken)
    {
        var levelBonuses = ReachedLevelBonuses.Of(rows, content.GetJob);
        var bonus = await equipment.LoadBonusAsync(character, levelBonuses, content, cancellationToken);
        return DerivedStats.From(character, content.GetJob(character.JobId), levelBonuses, bonus).Stats;
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
