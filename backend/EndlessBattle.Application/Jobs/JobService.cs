using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;

namespace EndlessBattle.Application.Jobs;

public sealed record JobOption(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    string? ParentName,
    int UnlockLevel,
    bool LevelMet,
    int ProficiencyRequired,
    bool ParentProficiencyMet,
    IReadOnlyList<StatCheck> StatRequirements,
    JobGrowth Growth,
    bool Current,
    int ProficiencyPercent,
    bool Eligible);

public sealed class JobService(
    ICharacterRepository characters,
    IJobProficiencyRepository proficiencies,
    IEquipmentRepository equipment,
    IGameContent content,
    IUnitOfWork unitOfWork)
{
    public async Task<IReadOnlyList<JobOption>> ListAsync(long accountId, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var rows = await proficiencies.ListAsync(character.Id, cancellationToken);

        return content.AllJobs.Select(job =>
        {
            var check = JobChange.Evaluate(character, job, rows);
            var own = rows.FirstOrDefault(row => row.JobId == job.Id)?.Proficiency ?? 0;
            return new JobOption(
                job.Id,
                job.Name,
                job.Tier,
                job.ParentId,
                job.ParentId is null ? null : content.GetJob(job.ParentId).Name,
                job.UnlockLevel,
                check.LevelMet,
                job.ProficiencyRequired,
                check.ParentProficiencyMet,
                check.Stats,
                job.Growth,
                check.Current,
                JobProficiencyDisplay.Percent(own),
                check.Eligible);
        }).ToList();
    }

    // 轉職只換職業：裝備、補給、背包、技能欄都不動（2026-12-02 取代設計文件 §5.2 的「裝備全部卸下回背包」）
    public Task<CharacterProfile> ChangeAsync(long accountId, string jobId, CancellationToken cancellationToken) =>
        unitOfWork.RunAsync(async cancellationToken =>
        {
            var character = await FindCharacterAsync(accountId, cancellationToken);
            var target = content.AllJobs.FirstOrDefault(job => job.Id == jobId)
                ?? throw new InputValidationException("找不到職業", [ErrorCodes.JobUnknown]);
            var rows = await proficiencies.ListAsync(character.Id, cancellationToken);

            var check = JobChange.Evaluate(character, target, rows);
            if (!check.Eligible)
            {
                throw new InputValidationException("轉職條件不符", check.Reasons);
            }

            var updated = await characters.UpdateAsync(JobChange.Apply(character, target), cancellationToken);
            return new CharacterProfile(
                updated, rows, await equipment.LoadBonusAsync(updated.Id, content, cancellationToken));
        }, cancellationToken);

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
