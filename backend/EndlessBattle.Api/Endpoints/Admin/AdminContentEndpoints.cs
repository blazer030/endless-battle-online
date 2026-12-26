using EndlessBattle.Application.Admin;
using EndlessBattle.Application.Admin.Content;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace EndlessBattle.Api.Endpoints.Admin;

public static class AdminContentEndpoints
{
    public static RouteGroupBuilder MapAdminContentEndpoints(this RouteGroupBuilder admin)
    {
        var content = admin.MapGroup("/content").WithTags("Admin Content");

        MapRecords<MonsterRecord>(content, "monsters");
        MapRecords<ItemRecord>(content, "items");
        MapRecords<JobRecord>(content, "jobs");
        MapRecords<SkillRecord>(content, "skills");
        MapRecords<AreaRecord>(content, "areas");
        MapRecords<PlaceRecord>(content, "places");
        MapRecords<EncounterRecord>(content, "encounters");

        // 只有遇怪列能刪除，其他種類沒有 DELETE
        content.MapDelete("/encounters/{id}", async Task<Results<Ok<DraftStatus>, NotFound, Conflict<PublishRefusal>>> (
                string id, ContentRecordService<EncounterRecord> service, CancellationToken cancellationToken) =>
            await service.DeleteAsync(id, cancellationToken) switch
            {
                { DraftError: { } error } => InvalidDraft(error),
                { Outcome: ContentWriteOutcome.Saved, Draft: { } draft } => TypedResults.Ok(draft),
                _ => TypedResults.NotFound(),
            });
        content.MapPost("/skills/preview", async Task<Results<Ok<SkillPreview>, BadRequest<ContentFieldError>>> (
                HttpRequest request, CancellationToken cancellationToken) =>
            {
                var body = await ContentRecordBody.ReadAsync<SkillPreviewRequest>(request, cancellationToken);
                return body.Error is null
                    ? TypedResults.Ok(SkillPreviewText.Of(body.Record!))
                    : TypedResults.BadRequest(body.Error);
            })
            .Accepts<SkillPreviewRequest>("application/json");
        MapList<MissionSummaryRecord>(content, "missions");

        // 任務不開放編輯；沒有這條，只有 GET 的路徑會回 405 而不是 404
        content.MapPost("/missions", () => TypedResults.NotFound()).ExcludeFromDescription();
        content.MapPut("/missions", () => TypedResults.NotFound()).ExcludeFromDescription();

        return admin;
    }

    private static void MapRecords<TRecord>(RouteGroupBuilder content, string kind)
        where TRecord : class, IContentRecord
    {
        MapList<TRecord>(content, kind);

        content.MapGet($"/{kind}/{{id}}", async Task<Results<Ok<TRecord>, NotFound, Conflict<PublishRefusal>>> (
                string id, ContentRecordService<TRecord> service, CancellationToken cancellationToken) =>
            await service.FindAsync(id, cancellationToken) switch
            {
                { Error: { } error } => InvalidDraft(error),
                { Record: { } record } => TypedResults.Ok(record),
                _ => TypedResults.NotFound(),
            });

        content.MapPut($"/{kind}/{{id}}", async Task<Results<Ok<DraftStatus>, BadRequest<ContentFieldError>, NotFound, Conflict<PublishRefusal>>> (
                string id, HttpRequest request, ContentRecordService<TRecord> service, CancellationToken cancellationToken) =>
            {
                var body = await ContentRecordBody.ReadAsync<TRecord>(request, cancellationToken);
                if (body.Error is not null)
                {
                    return TypedResults.BadRequest(body.Error);
                }

                var result = await service.UpdateAsync(id, body.Record!, cancellationToken);
                return result switch
                {
                    { DraftError: { } draftError } => InvalidDraft(draftError),
                    { Outcome: ContentWriteOutcome.Saved, Draft: { } draft } => TypedResults.Ok(draft),
                    { Outcome: ContentWriteOutcome.Rejected, Error: { } error } => TypedResults.BadRequest(error),
                    _ => TypedResults.NotFound(),
                };
            })
            .Accepts<TRecord>("application/json");

        content.MapPost($"/{kind}", async Task<Results<Created<DraftStatus>, BadRequest<ContentFieldError>, Conflict<ContentFieldError>, Conflict<PublishRefusal>>> (
                HttpRequest request, ContentRecordService<TRecord> service, CancellationToken cancellationToken) =>
            {
                var body = await ContentRecordBody.ReadAsync<TRecord>(request, cancellationToken);
                if (body.Error is not null)
                {
                    return TypedResults.BadRequest(body.Error);
                }

                var result = await service.CreateAsync(body.Record!, cancellationToken);
                return result switch
                {
                    { DraftError: { } draftError } => InvalidDraft(draftError),
                    { Outcome: ContentWriteOutcome.Saved, Draft: { } draft } => TypedResults.Created($"/admin/content/{kind}/{body.Record!.RecordId}", draft),
                    { Outcome: ContentWriteOutcome.DuplicateId, Error: { } error } => TypedResults.Conflict(error),
                    { Error: { } error } => TypedResults.BadRequest(error),
                    _ => throw new InvalidOperationException($"未預期的寫入結果：{result.Outcome}"),
                };
            })
            .Accepts<TRecord>("application/json")
            .AddOpenApiOperationTransformer(DescribeBothConflicts);
    }

    private static void MapList<TRecord>(RouteGroupBuilder content, string kind)
        where TRecord : class, IContentRecord =>
        content.MapGet($"/{kind}", async Task<Results<Ok<IReadOnlyList<TRecord>>, Conflict<PublishRefusal>>> (
                ContentRecordService<TRecord> service, CancellationToken cancellationToken) =>
            await service.ListAsync(cancellationToken) switch
            {
                { Error: { } error } => InvalidDraft(error),
                { Records: var records } => TypedResults.Ok(records),
            });

    // 同一個狀態碼有兩種形狀時，產生的文件只留最後一種，所以自己寫成 oneOf
    private static Task DescribeBothConflicts(OpenApiOperation operation, OpenApiOperationTransformerContext context, CancellationToken cancellationToken)
    {
        var conflict = operation.Responses!["409"].Content!["application/json"];
        conflict.Schema = new OpenApiSchema
        {
            OneOf =
            [
                new OpenApiSchemaReference(nameof(ContentFieldError), context.Document),
                new OpenApiSchemaReference(nameof(PublishRefusal), context.Document),
            ],
        };
        return Task.CompletedTask;
    }

    // 草稿讀不成紀錄：與發布被拒同一個形狀
    private static Conflict<PublishRefusal> InvalidDraft(string error) => TypedResults.Conflict(new PublishRefusal("invalidDraft", error, []));
}
