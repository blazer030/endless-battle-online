using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;

namespace EndlessBattle.Application.Characters;

public static class LevelBonusLoader
{
    // 角色在所有職業已達到的等級獎勵（規格 job-mastery-rewards），每次由熟練度點數算出來
    public static async Task<IReadOnlyList<JobBonus>> LoadLevelBonusesAsync(
        this IJobProficiencyRepository proficiencies, long characterId, IGameContent content, CancellationToken cancellationToken) =>
        ReachedLevelBonuses.Of(await proficiencies.ListAsync(characterId, cancellationToken), content.GetJob);
}
