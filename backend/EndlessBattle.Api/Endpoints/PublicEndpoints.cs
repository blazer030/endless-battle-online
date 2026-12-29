using EndlessBattle.Application.Jobs;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Api.Endpoints;

// 不用登入就能讀的遊戲資料；帶過期或無效的 token 也照樣回應
public static class PublicEndpoints
{
    public static IEndpointRouteBuilder MapPublicEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/public").AllowAnonymous().WithTags("Public");

        group.MapGet("/jobs", (PublicJobService service) => TypedResults.Ok(service.GetAll().Select(ToResponse).ToList()));

        group.MapGet("/info/jobs", (InfoJobService service) => TypedResults.Ok(service.GetAll().Select(InfoJobResponse.From).ToList()));

        group.MapGet("/info/monsters", (InfoMonsterService service) => TypedResults.Ok(InfoMonstersResponse.From(service.GetAll())));

        group.MapGet("/info/items", (InfoItemService service) => TypedResults.Ok(new InfoItemsResponse(service.GetAll().Select(InfoItemResponse.From).ToList())));

        group.MapGet("/info/guide", (InfoGuideService service) => TypedResults.Ok(InfoGuideResponse.From(service.Get())));

        group.MapGet("/settings", () => TypedResults.Ok(new PublicSettingsResponse(
            CharacterOptions.Sexes.Select(ToResponse).ToList(),
            CharacterOptions.Births.Select(ToResponse).ToList())));

        return app;
    }

    private static OptionResponse ToResponse(CharacterOption option) => new(option.Id, option.Name);

    private static PublicJobResponse ToResponse(PublicJobView job) => new(
        job.Id,
        job.Name,
        job.Tier,
        job.ParentId,
        JobStatRequirementResponse.From(job.StatRequirements),
        job.MainStat,
        JobGrowthResponse.From(job.Growth),
        job.StartingHealthPoints,
        job.StartingManaPoints,
        job.Skills.Select(skill => new JobSkillResponse(
            skill.Id,
            skill.Name,
            skill.Description,
            skill.SlotType,
            skill.MaxLevel,
            skill.Prerequisite is { } prerequisite ? new SkillPrerequisiteResponse(prerequisite.SkillId, prerequisite.Name, prerequisite.Level) : null,
            skill.Levels.Select(level => new SkillLevelSummaryResponse(level.Level, level.Summary)).ToList())).ToList(),
        JobBonusResponse.From(job.Bonuses),
        JobRequirementResponse.From(job.ProficiencyRequirements));
}
