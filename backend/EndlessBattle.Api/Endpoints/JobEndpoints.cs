using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Jobs;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Api.Endpoints;

public static class JobEndpoints
{
    public static IEndpointRouteBuilder MapJobEndpoints(this IEndpointRouteBuilder app)
    {
        var jobs = app.MapGroup("/api/jobs").WithTags("Jobs").RequireAuthorization();

        jobs.MapGet("/", async (ClaimsPrincipal user, JobService service, CancellationToken cancellationToken) =>
        {
            var options = await service.ListAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(options.Select(ToResponse).ToList());
        });

        jobs.MapPost("/change", async (ChangeJobRequest request, ClaimsPrincipal user, JobService service, IGameContent content, CancellationToken cancellationToken) =>
        {
            if (string.IsNullOrWhiteSpace(request.JobId))
            {
                throw RequestErrors.Invalid("請指定職業");
            }

            var profile = await service.ChangeAsync(user.GetAccountId(), request.JobId, cancellationToken);
            return TypedResults.Ok(CharacterEndpoints.ToResponse(profile.Character, profile.JobProficiency, profile.Equipment, content));
        });

        return app;
    }

    private static JobOptionResponse ToResponse(JobOption option) => new(
        option.Id,
        option.Name,
        option.Tier,
        option.ParentId,
        option.ParentName,
        option.StatRequirements.Select(requirement => new JobStatCheckResponse(BaseStatCode.Of(requirement.Stat), requirement.Minimum, requirement.Met)).ToList(),
        BaseStatCode.Of(option.MainStat),
        ToResponse(option.Growth),
        option.Starting?.MaxHealthPoints,
        option.Starting?.MaxManaPoints,
        option.Current,
        option.Eligible,
        option.Proficiency.Points,
        option.Skills.Select(ToResponse).ToList(),
        JobBonusResponse.From(option.Bonuses),
        option.Proficiency.Level,
        option.Proficiency.InLevel,
        option.Proficiency.ForNextLevel,
        option.ProficiencyRequirements
            .Select(requirement => new JobProficiencyRequirementCheckResponse(
                requirement.JobId, requirement.Name, requirement.Level, requirement.CurrentLevel, requirement.Met))
            .ToList(),
        option.LevelBonuses
            .Select(levelBonus => new JobLevelBonusResponse(levelBonus.Level, levelBonus.Bonus.Target, levelBonus.Bonus.Kind, levelBonus.Bonus.Value, levelBonus.Reached))
            .ToList(),
        option.MasterySkill is { } mastery
            ? new JobMasterySkillResponse(
                mastery.Id, mastery.Name, mastery.SlotType, mastery.Timing, mastery.Description, mastery.Icon,
                mastery.Rows.Select(row => new SkillDetailRowResponse(row.Kind, row.Text)).ToList(), mastery.Mastered)
            : null);

    private static JobOptionSkillResponse ToResponse(JobOptionSkill skill) => new(
        skill.Id,
        skill.Name,
        skill.Description,
        skill.SlotType,
        skill.Icon,
        skill.MaxLevel,
        skill.Level,
        skill.Prerequisite is { } prerequisite ? new SkillPrerequisiteResponse(prerequisite.SkillId, prerequisite.Name, prerequisite.Level) : null,
        skill.Levels.Select(level => new JobOptionSkillLevelResponse(
            level.Level, level.Rows.Select(row => new SkillDetailRowResponse(row.Kind, row.Text)).ToList())).ToList());

    private static JobGrowthResponse ToResponse(JobGrowth growth) => new(
        ToResponse(growth.Strength),
        ToResponse(growth.Intelligence),
        ToResponse(growth.Agility),
        ToResponse(growth.Spirit),
        ToResponse(growth.MaxHealthPoints),
        ToResponse(growth.MaxManaPoints));

    private static GrowthRangeResponse ToResponse(StatRange range) => new(range.Minimum, range.Maximum);
}
