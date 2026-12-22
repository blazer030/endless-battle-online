using System.Text.Json;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.World;
using EndlessBattle.Domain;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Persistence.Models;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Infrastructure.Persistence;

public sealed class AreaStarsRepository(EndlessBattleDbContext context) : IAreaStarsRepository
{
    public async Task<IReadOnlyList<AreaStars>> ListAsync(long characterId, CancellationToken cancellationToken)
    {
        var rows = await context.CharacterAreaStars.AsNoTracking()
            .Where(row => row.CharacterId == characterId)
            .OrderBy(row => row.AreaId)
            .ToListAsync(cancellationToken);
        return rows
            .Select(row => new AreaStars(row.AreaId, row.UnlockedStars, row.SelectedStars, JsonSerializer.Deserialize<int[]>(row.LiberationProgress) ?? []))
            .ToList();
    }

    public async Task SaveAsync(long characterId, AreaStars stars, CancellationToken cancellationToken)
    {
        var row = await context.CharacterAreaStars.SingleOrDefaultAsync(
            candidate => candidate.CharacterId == characterId && candidate.AreaId == stars.AreaId, cancellationToken);
        if (row is null)
        {
            row = new CharacterAreaStar { CharacterId = characterId, AreaId = stars.AreaId };
            context.CharacterAreaStars.Add(row);
        }

        row.UnlockedStars = stars.Unlocked;
        row.SelectedStars = stars.Selected;
        row.LiberationProgress = JsonSerializer.Serialize(stars.LiberationProgress);
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (MySqlErrors.IsDuplicateKey(exception))
        {
            throw new ConflictException("星數已被其他請求變更", [ErrorCodes.ConcurrentUpdate], exception);
        }
    }
}
