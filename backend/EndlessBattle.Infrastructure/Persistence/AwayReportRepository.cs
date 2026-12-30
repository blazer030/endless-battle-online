using System.Text.Json;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Infrastructure.Persistence.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace EndlessBattle.Infrastructure.Persistence;

public sealed partial class AwayReportRepository(EndlessBattleDbContext context, ILogger<AwayReportRepository> logger) : IAwayReportRepository
{
    public async Task<AwayReport?> FindAsync(long characterId, CancellationToken cancellationToken)
    {
        var row = await context.CharacterAwayReports.AsNoTracking().SingleOrDefaultAsync(row => row.CharacterId == characterId, cancellationToken);
        if (row is null)
        {
            return null;
        }

        try
        {
            return AwayReportJson.Deserialize(new DateTimeOffset(row.StartedAt, TimeSpan.Zero), row.LevelBefore, row.Gains);
        }
        catch (JsonException exception)
        {
            // 收穫早就存進角色了，少的只是回報：丟掉，不讓每個請求都卡在這一列
            LogUnreadable(logger, characterId, exception);
            await context.CharacterAwayReports
                .Where(stored => stored.CharacterId == characterId && stored.StartedAt == row.StartedAt)
                .ExecuteDeleteAsync(cancellationToken);
            return null;
        }
    }

    public async Task SaveAsync(long characterId, AwayReport report, CancellationToken cancellationToken)
    {
        var row = await context.CharacterAwayReports.SingleOrDefaultAsync(row => row.CharacterId == characterId, cancellationToken);
        if (row is null)
        {
            row = new CharacterAwayReport { CharacterId = characterId };
            context.CharacterAwayReports.Add(row);
        }

        row.StartedAt = report.StartedAt.UtcDateTime;
        row.LevelBefore = report.LevelBefore;
        row.Gains = AwayReportJson.Serialize(report);
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (MySqlErrors.IsDuplicateKey(exception))
        {
            throw new ConflictException("離開期間報告已被其他請求變更", [ErrorCodes.ConcurrentUpdate], exception);
        }
    }

    public async Task RemoveAsync(long characterId, CancellationToken cancellationToken)
    {
        if (await context.CharacterAwayReports.SingleOrDefaultAsync(row => row.CharacterId == characterId, cancellationToken) is { } row)
        {
            context.CharacterAwayReports.Remove(row);
            await context.SaveChangesAsync(cancellationToken);
        }
    }

    [LoggerMessage(LogLevel.Warning, "角色 {CharacterId} 待交付的離開期間報告讀不懂，已丟棄")]
    private static partial void LogUnreadable(ILogger logger, long characterId, Exception exception);
}
