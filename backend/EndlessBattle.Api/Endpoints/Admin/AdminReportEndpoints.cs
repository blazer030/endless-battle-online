using EndlessBattle.Application.Admin;
using EndlessBattle.Application.Balance;
using Microsoft.AspNetCore.Http.HttpResults;

namespace EndlessBattle.Api.Endpoints.Admin;

// SkillLevel 省略時為 Max；StatProfile 是 assumptions.statProfiles 裡的代碼，省略時為 balanced
public sealed record ReportRequest(ReportSource Source, BalanceSkillLevel? SkillLevel, string? StatProfile);

public sealed record ReportRefusal(string Error);

public sealed record BaselineSaved(DateTimeOffset SavedAt);

public static class AdminReportEndpoints
{
    public static RouteGroupBuilder MapAdminReportEndpoints(this RouteGroupBuilder admin)
    {
        admin.MapPost("/reports", async Task<Results<Ok<BalanceReport>, BadRequest, NotFound, Conflict<ReportRefusal>>> (
                ReportRequest request, ContentReportService service, CancellationToken cancellationToken) =>
            {
                if (BalanceStatProfile.FromCode(request.StatProfile ?? BalanceStatProfile.BalancedCode) is not { } profile)
                {
                    return TypedResults.BadRequest();
                }

                var options = new BalanceReportOptions(request.SkillLevel ?? BalanceSkillLevel.Max, StatProfile: profile);
                return await service.BuildAsync(request.Source, options, cancellationToken) switch
                {
                    { Outcome: ReportOutcome.Built, Report: { } report } => TypedResults.Ok(report),
                    { Outcome: ReportOutcome.InvalidDraft } result => TypedResults.Conflict(new ReportRefusal(result.Error ?? "")),
                    _ => TypedResults.NotFound(),
                };
            })
            .WithTags("Admin Reports");

        admin.MapPut("/reports/baseline", async (ContentReportService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(new BaselineSaved(await service.SaveBaselineAsync(cancellationToken))))
            .WithTags("Admin Reports");

        // skillLevel 省略時為 Max、statProfile 省略時為 balanced；基準裡沒有那一種分配方式時 404
        admin.MapGet("/reports/baseline", async Task<Results<Ok<ReportBaseline>, NotFound>> (
                BalanceSkillLevel? skillLevel, string? statProfile, ContentReportService service, CancellationToken cancellationToken) =>
            await service.LoadBaselineAsync(skillLevel ?? BalanceSkillLevel.Max, statProfile ?? BalanceStatProfile.BalancedCode, cancellationToken) is { } baseline
                ? TypedResults.Ok(baseline)
                : TypedResults.NotFound())
            .WithTags("Admin Reports");

        return admin;
    }
}
