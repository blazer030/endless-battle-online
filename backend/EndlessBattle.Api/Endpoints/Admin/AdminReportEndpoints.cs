using EndlessBattle.Application.Admin;
using EndlessBattle.Application.Balance;
using Microsoft.AspNetCore.Http.HttpResults;

namespace EndlessBattle.Api.Endpoints.Admin;

// SkillLevel 省略時為 Max
public sealed record ReportRequest(ReportSource Source, BalanceSkillLevel? SkillLevel);

public sealed record ReportRefusal(string Error);

public sealed record BaselineSaved(DateTimeOffset SavedAt);

public static class AdminReportEndpoints
{
    public static RouteGroupBuilder MapAdminReportEndpoints(this RouteGroupBuilder admin)
    {
        admin.MapPost("/reports", async Task<Results<Ok<BalanceReport>, NotFound, Conflict<ReportRefusal>>> (
                ReportRequest request, ContentReportService service, CancellationToken cancellationToken) =>
            await service.BuildAsync(request.Source, new BalanceReportOptions(request.SkillLevel ?? BalanceSkillLevel.Max), cancellationToken) switch
            {
                { Outcome: ReportOutcome.Built, Report: { } report } => TypedResults.Ok(report),
                { Outcome: ReportOutcome.InvalidDraft } result => TypedResults.Conflict(new ReportRefusal(result.Error ?? "")),
                _ => TypedResults.NotFound(),
            })
            .WithTags("Admin Reports");

        admin.MapPut("/reports/baseline", async (ContentReportService service, CancellationToken cancellationToken) =>
                TypedResults.Ok(new BaselineSaved(await service.SaveBaselineAsync(cancellationToken))))
            .WithTags("Admin Reports");

        // skillLevel 省略時為 Max
        admin.MapGet("/reports/baseline", async Task<Results<Ok<ReportBaseline>, NotFound>> (
                BalanceSkillLevel? skillLevel, ContentReportService service, CancellationToken cancellationToken) =>
            await service.LoadBaselineAsync(skillLevel ?? BalanceSkillLevel.Max, cancellationToken) is { } baseline
                ? TypedResults.Ok(baseline)
                : TypedResults.NotFound())
            .WithTags("Admin Reports");

        return admin;
    }
}
