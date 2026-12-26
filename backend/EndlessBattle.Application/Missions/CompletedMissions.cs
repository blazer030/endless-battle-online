using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Application.Missions;

public static class CompletedMissions
{
    // 這個角色已完成的任務
    public static async Task<IReadOnlySet<string>> CompletedIdsAsync(this IMissionRepository missions, long characterId, CancellationToken cancellationToken) =>
        (await missions.ListAsync(characterId, cancellationToken))
            .Where(record => record.State == MissionState.Completed)
            .Select(record => record.MissionId)
            .ToHashSet();
}
