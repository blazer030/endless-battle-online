using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Skills;

public sealed class SkillService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    ISkillBookRepository skillBook,
    ISkillLoadoutRepository loadout,
    IGameContent content,
    AdventureService adventure,
    IUnitOfWork unitOfWork)
{
    public async Task<SkillOverview> GetAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var points = await proficiencies.ListAsync(character.Id, cancellationToken);
        var learned = await skillBook.ListAsync(character.Id, cancellationToken);
        var levels = learned.ToDictionary(skill => skill.SkillId, skill => skill.Level, StringComparer.Ordinal);

        var currentJobSkills = content.SkillsOf(character.JobId);
        var learnedOthers = content.AllSkills.Where(skill => !content.Teaches(character.JobId, skill.Id) && levels.ContainsKey(skill.Id));
        var views = currentJobSkills.Concat(learnedOthers)
            .Select(skill => ToView(character, skill, levels.GetValueOrDefault(skill.Id), TeachingOf(character.JobId, skill, levels)))
            .ToList();

        var slots = await loadout.ListAsync(character.Id, cancellationToken);
        return new SkillOverview(character.JobId, views, slots, JobsOf(character, points, levels));
    }

    // 目前職業排第一，其他職業照內容順序：教過至少一招已學技能的，或奧義已練成的（規格 skill-learning
    // 「Skill overview lists the jobs that teach learned skills」「Skill overview includes mastered mastery skills」）
    private List<JobSkills> JobsOf(Character character, IReadOnlyList<JobProficiency> points, IReadOnlyDictionary<string, int> levels)
    {
        // 內容已沒有的職業略過
        var known = points.Where(row => content.AllJobs.Any(job => job.Id == row.JobId));
        var mastered = MasterySkill.Mastered(known, content.GetJob).Select(skill => skill.SkillId).ToHashSet(StringComparer.Ordinal);
        var others = content.AllJobs.Where(job => job.Id != character.JobId
            && (content.SkillsOf(job.Id).Any(skill => levels.GetValueOrDefault(skill.Id) > 0)
                || job.MasterySkillId is { } masteryId && mastered.Contains(masteryId)));
        return content.AllJobs.Where(job => job.Id == character.JobId).Concat(others)
            .Select(job =>
            {
                var current = job.Id == character.JobId;
                var skills = content.SkillsOf(job.Id)
                    .Where(skill => current || levels.GetValueOrDefault(skill.Id) > 0)
                    .Select(skill => ToJobSkillView(
                        character, skill, levels.GetValueOrDefault(skill.Id),
                        TeachingOf(job.Id, skill, levels)))
                    .Concat(MasteryViewsOf(job, points))
                    .ToList();
                return new JobSkills(job.Id, job.Name, job.Tier, current, skills);
            })
            .ToList();
    }

    // 已練滿的奧義當作已學 Lv 1、只有一級，沒有前置技能也沒有下一級（規格 skill-learning「Skill overview includes mastered mastery skills」）
    private IEnumerable<JobSkillView> MasteryViewsOf(JobDefinition job, IReadOnlyList<JobProficiency> points) =>
        MasterySkill.Mastered(points.Where(row => row.JobId == job.Id), content.GetJob)
            .Select(mastered => content.GetSkill(mastered.SkillId))
            .Select(skill => new JobSkillView(
                skill.Id, skill.Name, skill.Type, skill.Timing, skill.Description, skill.Icon, 1, skill.MaxLevel,
                SkillSummary.RowsOf(skill.LevelAt(1), skill.Role, skill.Timing), null, null, Mastery: true));

    private JobSkillView ToJobSkillView(Character character, SkillDefinition skill, int level, SkillTeaching teaching)
    {
        var check = SkillLearning.Evaluate(character, skill, level, teaching);
        JobSkillNextLevelView? next = null;
        if (!check.AtMaxLevel)
        {
            var target = skill.LevelAt(check.TargetLevel);
            next = new JobSkillNextLevelView(
                target.Level, target.Money, SkillSummary.RowsOf(target, skill.Role, skill.Timing), check.Allowed, check.EnoughMoney);
        }

        return new JobSkillView(
            skill.Id, skill.Name, skill.Type, skill.Timing, skill.Description, skill.Icon, level, skill.MaxLevel,
            level == 0 ? null : SkillSummary.RowsOf(skill.LevelAt(Math.Min(level, skill.MaxLevel)), skill.Role, skill.Timing),
            PrerequisiteOf(skill, check),
            next);
    }

    private SkillPrerequisiteCheckView? PrerequisiteOf(SkillDefinition skill, LearnCheck check) =>
        skill.Prerequisite is { } prerequisite
            ? new SkillPrerequisiteCheckView(prerequisite.SkillId, content.GetSkill(prerequisite.SkillId).Name, prerequisite.Level, check.PrerequisiteMet)
            : null;

    // 學習只扣金幣；角色更新（扣錢、版本鎖）成功後才寫技能書，版本衝突時技能書不動
    public async Task<SkillOverview> LearnAsync(long accountId, string skillId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var skill = FindSkill(skillId)
            ?? throw new InputValidationException("不存在的技能", [ErrorCodes.SkillUnknown]);
        var levels = (await skillBook.ListAsync(character.Id, cancellationToken))
            .ToDictionary(learned => learned.SkillId, learned => learned.Level, StringComparer.Ordinal);
        var currentLevel = levels.GetValueOrDefault(skill.Id);
        var teaching = TeachingOf(character.JobId, skill, levels);

        var check = SkillLearning.Evaluate(character, skill, currentLevel, teaching);
        if (!check.Allowed)
        {
            throw new InputValidationException("無法學習技能", check.Reasons);
        }

        var (updated, learnedSkill) = SkillLearning.Apply(character, skill, currentLevel, teaching);
        await characters.UpdateAsync(updated, cancellationToken);
        await skillBook.UpsertAsync(character.Id, learnedSkill, cancellationToken);
        return await GetAsync(accountId, cancellationToken);
    }

    // 未列出的欄位視為清空
    public async Task<SkillOverview> SetSlotsAsync(long accountId, IReadOnlyList<SkillSlot> requested, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var learned = await skillBook.ListAsync(character.Id, cancellationToken);
        var mastered = MasterySkill.Mastered(await proficiencies.ListAsync(character.Id, cancellationToken), content.GetJob);

        var reasons = SkillLoadout.Validate(requested, learned, mastered, content.GetSkill);
        if (reasons.Count > 0)
        {
            throw new InputValidationException("技能欄位不正確", reasons);
        }

        var slots = requested.OrderBy(slot => slot.Slot).ToList();
        // 先用換之前的欄位結算沒在看的時間（不開遭遇），之後的戰鬥才用新欄位（同改設定）。
        // 寫入用結算後的角色走版本鎖：期間角色被別的請求改過（轉職、推進）時 409、欄位不變
        var settled = await adventure.SettleAsync(accountId, cancellationToken);
        await unitOfWork.RunAsync(async cancellationToken =>
        {
            await characters.UpdateAsync(settled.Character, cancellationToken);
            await loadout.ReplaceAsync(character.Id, slots, cancellationToken);
        }, cancellationToken);
        return await GetAsync(accountId, cancellationToken);
    }

    private SkillDefinition? FindSkill(string skillId) =>
        content.AllSkills.FirstOrDefault(skill => skill.Id == skillId);

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);

    private SkillTeaching TeachingOf(string jobId, SkillDefinition skill, IReadOnlyDictionary<string, int> levels) =>
        new(content.Teaches(jobId, skill.Id), skill.Prerequisite is { } prerequisite ? levels.GetValueOrDefault(prerequisite.SkillId) : 0);

    private SkillView ToView(Character character, SkillDefinition skill, int level, SkillTeaching teaching)
    {
        var check = SkillLearning.Evaluate(character, skill, level, teaching);
        NextLevelView? next = null;
        if (!check.AtMaxLevel)
        {
            var target = skill.LevelAt(check.TargetLevel);
            next = new NextLevelView(target.Level, target.Money, SkillSummary.Of(target, skill.Timing), check.Allowed, check.EnoughMoney);
        }

        // 內容縮減等級上限時，已學等級以上限計
        var current = level == 0 ? null : skill.LevelAt(Math.Min(level, skill.MaxLevel));
        return new SkillView(
            skill.Id, skill.Name, skill.Type, skill.Timing, skill.Description, skill.Icon, level, skill.MaxLevel,
            current is null ? null : SkillSummary.Of(current, skill.Timing),
            teaching.Teaches,
            PrerequisiteOf(skill, check),
            next);
    }
}
