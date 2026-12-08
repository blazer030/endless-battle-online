using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Application.Balance;
using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Characters;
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
        // 規格 balance-report「Job abilities comparison」：四項能力都要給、各 0～99,999；用正式內容的職業，照內容順序
        admin.MapGet("/balance/job-abilities", Results<Ok<IReadOnlyList<JobAbilitiesResponse>>, BadRequest<ContentFieldError>> (
                int? strength, int? intelligence, int? agility, int? spirit, JobAbilitiesService service, IGameContent content) =>
            {
                if (JobAbilitiesService.FindInvalidStat(strength, intelligence, agility, spirit) is { } field)
                {
                    return TypedResults.BadRequest(new ContentFieldError(
                        field, $"要給 {JobAbilitiesService.MinimumStat}～{JobAbilitiesService.MaximumStat} 的整數"));
                }

                var stats = new BaseStats(strength!.Value, intelligence!.Value, agility!.Value, spirit!.Value);
                return TypedResults.Ok<IReadOnlyList<JobAbilitiesResponse>>(
                    service.Compare(content.AllJobs, stats).Select(JobAbilitiesResponse.From).ToList());
            })
            .WithTags("Admin Balance");

        return admin;
    }
}
