using EndlessBattle.Domain.Jobs;

namespace EndlessBattle.Application.Admin.Content;

// 奧義的規則與內容載入相同（規格 job-mastery-rewards），對草稿的技能、技能的職業與其他職業判斷，存檔前就拒絕，不寫草稿
public sealed class JobMasterySkillCheck(IContentRecordStore<SkillRecord> skills, IContentRecordStore<JobRecord> jobs) : IContentRecordCheck<JobRecord>
{
    public async Task<ContentFieldError?> FindErrorAsync(JobRecord record, CancellationToken cancellationToken)
    {
        if (record.MasterySkillId is not { } skillId)
        {
            return null;
        }

        var skill = (await skills.ReadAsync(cancellationToken)).FirstOrDefault(skill => skill.Id == skillId);
        var facts = skill is null
            ? null
            : new MasterySkillFacts(
                skill.Levels.Count,
                skill.Levels.Any(level => level.LearningCost != 0 || level.ProficiencyRequired != 0),
                skill.JobIds.Count > 0);
        var otherOwner = (await jobs.ReadAsync(cancellationToken))
            .FirstOrDefault(job => job.Id != record.Id && job.MasterySkillId == skillId)?.Id;
        return MasterySkill.FindProblem(skillId, facts, otherOwner) is { } message
            ? new ContentFieldError("masterySkillId", message)
            : null;
    }
}
