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

        var report = Read(row);
        if (report is null)
        {
            await DeleteAsync(characterId, row.StartedAt, cancellationToken);
        }

        return report;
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

    // 先鎖住那一列再讀：另一個請求已經取走時，等它提交後就讀不到
    public async Task<AwayReport?> TakeAsync(long characterId, CancellationToken cancellationToken)
    {
        var rows = await context.CharacterAwayReports
            .FromSql($"SELECT * FROM character_away_reports WHERE character_id = {characterId} FOR UPDATE")
            .AsNoTracking()
            .ToListAsync(cancellationToken);
        if (rows is not [var row])
        {
            return null;
        }

        await DeleteAsync(characterId, row.StartedAt, cancellationToken);
        return Read(row);
    }

    // 讀不懂時記警告、回 null，由呼叫端清掉：收穫早就存進角色了，少的只是回報，不能讓每個請求都卡在這一列
    private AwayReport? Read(CharacterAwayReport row)
    {
        try
        {
            return AwayReportJson.Deserialize(new DateTimeOffset(row.StartedAt, TimeSpan.Zero), row.LevelBefore, row.Gains);
        }
        catch (JsonException exception)
        {
            LogUnreadable(logger, row.CharacterId, exception);
            return null;
        }
    }

    private Task DeleteAsync(long characterId, DateTime startedAt, CancellationToken cancellationToken) =>
        context.CharacterAwayReports.Where(row => row.CharacterId == characterId && row.StartedAt == startedAt).ExecuteDeleteAsync(cancellationToken);

    [LoggerMessage(LogLevel.Warning, "角色 {CharacterId} 待交付的離開期間報告讀不懂，已丟棄")]
    private static partial void LogUnreadable(ILogger logger, long characterId, Exception exception);
}
