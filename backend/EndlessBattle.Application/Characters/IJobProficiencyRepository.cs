using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Characters;

public interface IJobProficiencyRepository
{
    // 依職業 id 排序；沒有任何紀錄時回傳空清單
    Task<IReadOnlyList<JobProficiency>> ListAsync(long characterId, CancellationToken cancellationToken);

    // 沒有紀錄就新增，有就把差值加上去。前提：呼叫前已用版本檢查更新過角色列，
    // proficiencyDelta 是封頂後的量（ProficiencyLevel.Gain），這裡不再檢查上限
    Task AddAsync(long characterId, string jobId, long proficiencyDelta, long skillPointsDelta, CancellationToken cancellationToken);

    // 技能點不足 cost（含沒有紀錄）時不扣，丟 ConflictException
    Task SpendSkillPointsAsync(long characterId, string jobId, long cost, CancellationToken cancellationToken);
}
