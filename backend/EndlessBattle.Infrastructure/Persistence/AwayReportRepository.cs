using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Infrastructure.Persistence.Models;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Infrastructure.Persistence;

public sealed class AwayReportRepository(EndlessBattleDbContext context) : IAwayReportRepository
{
    private static readonly JsonSerializerOptions GainsOptions = new(JsonSerializerDefaults.Web) { Converters = { new JsonStringEnumConverter() } };

    public async Task<AwayReport?> FindAsync(long characterId, CancellationToken cancellationToken)
    {
        var row = await context.CharacterAwayReports.AsNoTracking().SingleOrDefaultAsync(row => row.CharacterId == characterId, cancellationToken);
        if (row is null)
        {
            return null;
        }

        var gains = JsonSerializer.Deserialize<Gains>(row.Gains, GainsOptions)
            ?? throw new InvalidOperationException("離開期間報告的收穫是空的");
        return new AwayReport(
            new DateTimeOffset(row.StartedAt, TimeSpan.Zero), row.LevelBefore, gains.Summary, gains.Items, gains.DiscardedItems, gains.MissionIds, gains.LevelUps, gains.Mercenary);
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
        row.Gains = JsonSerializer.Serialize(
            new Gains(report.Summary, report.Items, report.DiscardedItems, report.MissionIds, report.LevelUps, report.Mercenary), GainsOptions);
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

    // gains 欄的形狀；鍵名就是這裡與各 Domain 型別的屬性名稱（camelCase）
    private sealed record Gains(
        AdvanceSummary Summary,
        IReadOnlyList<AwayItem> Items,
        int DiscardedItems,
        IReadOnlyList<string> MissionIds,
        LevelUpTotals? LevelUps,
        MercenaryReport? Mercenary);
}
