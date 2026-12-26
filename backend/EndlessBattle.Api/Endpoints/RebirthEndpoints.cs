using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.Rebirth;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Api.Endpoints;

public static class RebirthEndpoints
{
    public static IEndpointRouteBuilder MapRebirthEndpoints(this IEndpointRouteBuilder app)
    {
        var rebirth = app.MapGroup("/api/rebirth").WithTags("Rebirth").RequireAuthorization();

        rebirth.MapGet("/", async (ClaimsPrincipal user, RebirthService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.PreviewAsync(user.GetAccountId(), cancellationToken))));

        rebirth.MapPost("/", async (ClaimsPrincipal user, RebirthService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content, CancellationToken cancellationToken) =>
        {
            var outcome = await service.RebirthAsync(user.GetAccountId(), cancellationToken);
            var profile = outcome.Profile;
            return TypedResults.Ok(new RebirthResponse(
                CharacterEndpoints.ToResponse(profile.Character, profile.JobProficiency, profile.Equipment, content),
                outcome.RetainPercent,
                outcome.Abilities.Select(ability => new RebirthRetainedResponse(CodeOf(ability.Ability), ability.Retained)).ToList(),
                AdventureEndpoints.ToOfflineResponse(
                    outcome.Settled,
                    await areaStars.ReadAsync(profile.Character, cancellationToken),
                    await activeMissions.ReadAsync(profile.Character, cancellationToken),
                    content)));
        });

        return app;
    }

    private static RebirthPreviewResponse ToResponse(RebirthPreview preview) => new(
        preview.Level,
        RebirthRules.RequiredLevel,
        preview.Available,
        preview.RetainPercent,
        RebirthRules.Tiers.Select(tier => new RebirthTierResponse(tier.Level, tier.Percent)).ToList(),
        preview.Abilities
            .Select(ability => new RebirthAbilityResponse(CodeOf(ability.Ability), ability.Current, ability.Growth, ability.Retained, ability.After))
            .ToList());

    // 六項的代碼用完整的小駝峰名稱
    internal static string CodeOf(RebirthAbility ability) => ability switch
    {
        RebirthAbility.Strength => "strength",
        RebirthAbility.Intelligence => "intelligence",
        RebirthAbility.Agility => "agility",
        RebirthAbility.Spirit => "spirit",
        RebirthAbility.MaxHealthPoints => "maxHealthPoints",
        RebirthAbility.MaxManaPoints => "maxManaPoints",
        _ => throw new ArgumentOutOfRangeException(nameof(ability), ability, "未知的轉生項目"),
    };
}
