using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Progression;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Infrastructure.Persistence;

public sealed class JobProficiencyRepository(EndlessBattleDbContext context) : IJobProficiencyRepository
{
    public async Task<IReadOnlyList<JobProficiency>> ListAsync(long characterId, CancellationToken cancellationToken) =>
        await context.CharacterJobProficiencies.AsNoTracking()
            .Where(row => row.CharacterId == characterId)
            .OrderBy(row => row.JobId)
            .Select(row => new JobProficiency(row.JobId, row.Proficiency))
            .ToListAsync(cancellationToken);

    // 單一 upsert 由資料庫累加，同時寫入也不會遺失差值
    public async Task AddAsync(
        long characterId, string jobId, long proficiencyDelta, CancellationToken cancellationToken) =>
        await context.Database.ExecuteSqlInterpolatedAsync(
            $"""
            INSERT INTO character_job_proficiency (character_id, job_id, proficiency)
            VALUES ({characterId}, {jobId}, {proficiencyDelta})
            ON DUPLICATE KEY UPDATE proficiency = proficiency + {proficiencyDelta}
            """,
            cancellationToken);
}
