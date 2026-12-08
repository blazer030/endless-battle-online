using EndlessBattle.Application.Admin;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Application.Balance;
using Microsoft.AspNetCore.Http.HttpResults;

namespace EndlessBattle.Api.Endpoints.Admin;

// 職業能力對照的一筆：八個戰鬥值攤平；不打的那種傷害是 0；breakdown 跟遊戲的能力明細同一個形狀
public sealed record JobAbilitiesResponse(
    string JobId,
    string Name,
    int Tier,
    int PhysicalDamage,
    int MagicDamage,
    int Stability,
    int Hit,
    int Evasion,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    int MagicResistance,
    int StatusResistance,
    int PhysicalArmor,
    int MagicArmor,
    int PhysicalCriticalDamage,
    int MagicCriticalDamage,
    StatBreakdownResponse Breakdown)
{
    public static JobAbilitiesResponse From(JobAbilities abilities) => new(
        abilities.JobId,
        abilities.Name,
        abilities.Tier,
        abilities.PhysicalDamage,
        abilities.MagicDamage,
        abilities.Stability,
        abilities.Ratings.Hit,
        abilities.Ratings.Evasion,
        abilities.Ratings.PhysicalCritical,
        abilities.Ratings.MagicCritical,
        abilities.Ratings.PhysicalCriticalResistance,
        abilities.Ratings.MagicCriticalResistance,
        abilities.Ratings.MagicResistance,
        abilities.Ratings.StatusResistance,
        abilities.PhysicalArmor,
        abilities.MagicArmor,
        abilities.PhysicalCriticalDamage,
        abilities.MagicCriticalDamage,
        StatBreakdownResponse.From(abilities.Breakdown));
}

public static class AdminBalanceEndpoints
{
    public static RouteGroupBuilder MapAdminBalanceEndpoints(this RouteGroupBuilder admin)
    {
        // 規格 balance-report「Job abilities comparison」：四項能力都要給、是 0～99,999 的整數；有草稿時用草稿的職業（比照平衡報告），照內容順序
        admin.MapGet("/balance/job-abilities", async Task<Results<Ok<IReadOnlyList<JobAbilitiesResponse>>, BadRequest<ContentFieldError>, Conflict<ReportRefusal>>> (
                string? strength, string? intelligence, string? agility, string? spirit, ContentJobAbilitiesService service, CancellationToken cancellationToken) =>
            {
                var input = JobAbilitiesService.Parse(strength, intelligence, agility, spirit);
                if (input.Stats is not { } stats)
                {
                    return TypedResults.BadRequest(new ContentFieldError(
                        input.InvalidStat!, $"要給 {JobAbilitiesService.MinimumStat}～{JobAbilitiesService.MaximumStat} 的整數"));
                }

                var result = await service.CompareAsync(stats, cancellationToken);
                return result.Entries is { } entries
                    ? TypedResults.Ok<IReadOnlyList<JobAbilitiesResponse>>(entries.Select(JobAbilitiesResponse.From).ToList())
                    : TypedResults.Conflict(new ReportRefusal(result.DraftError ?? ""));
            })
            .WithTags("Admin Balance");

        return admin;
    }
}
