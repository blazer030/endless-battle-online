using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.World;
using Microsoft.AspNetCore.Http.HttpResults;

namespace EndlessBattle.Api.Endpoints;

public static class WorldEndpoints
{
    public static IEndpointRouteBuilder MapWorldEndpoints(this IEndpointRouteBuilder app)
    {
        var world = app.MapGroup("/api/world").WithTags("World").RequireAuthorization();

        world.MapGet("/", async (ClaimsPrincipal user, WorldService service, CancellationToken cancellationToken) =>
        {
            var areas = await service.GetAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(areas.Select(ToResponse).ToList());
        });

        world.MapPut("/location", async (MoveRequest request, ClaimsPrincipal user, WorldService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content, CancellationToken cancellationToken) =>
        {
            if (request.PlaceId is not { } placeId)
            {
                throw RequestErrors.Invalid("請指定地區");
            }

            return await ToResultAsync(await service.MoveAsync(user.GetAccountId(), placeId, request.SubPlace, cancellationToken), areaStars, activeMissions, content, cancellationToken);
        });

        // 沒給星數當 0，由規則回 STARS_OUT_OF_RANGE
        world.MapPut("/areas/{areaId}/stars", async (string areaId, SelectStarsRequest request, ClaimsPrincipal user, WorldService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content, CancellationToken cancellationToken) =>
            await ToResultAsync(await service.SelectStarsAsync(user.GetAccountId(), areaId, request.Stars ?? 0, cancellationToken), areaStars, activeMissions, content, cancellationToken));

        world.MapPost("/areas/{areaId}/liberation", async (string areaId, ClaimsPrincipal user, WorldService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content, CancellationToken cancellationToken) =>
            await ToResultAsync(await service.LiberateAsync(user.GetAccountId(), areaId, cancellationToken), areaStars, activeMissions, content, cancellationToken));

        return app;
    }

    private static async Task<Ok<MoveResponse>> ToResultAsync(
        MoveResult moved, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content, CancellationToken cancellationToken) =>
        TypedResults.Ok(new MoveResponse(
            CharacterEndpoints.ToResponse(moved.Profile.Character, moved.Profile.JobProficiency, moved.Profile.Equipment, content),
            moved.WaitSecondsLeft,
            moved.WaitEvent is null ? null : BattleEventResponse.From(moved.WaitEvent),
            CurrentAreaStarsResponse.From(await areaStars.ReadAsync(moved.Profile.Character, cancellationToken)),
            AdventureEndpoints.ToOfflineResponse(
                moved.Settled,
                await areaStars.ReadAsync(moved.Settled.Character, cancellationToken),
                await activeMissions.ReadAsync(moved.Settled.Character, cancellationToken),
                content)));

    private static LiberationResponse ToResponse(LiberationView liberation) => new(
        liberation.Stars,
        liberation.Title,
        liberation.Kills.Select(target => new LiberationKillResponse(
            target.Kill.MonsterId, target.MonsterName, target.Kill.Count, target.Kill.MinimumMonsterLevel, target.PlaceName, target.Progress)).ToList(),
        liberation.Deliver.Select(delivery => new LiberationDeliveryResponse(delivery.ItemId, delivery.ItemName, delivery.Quantity, delivery.Owned)).ToList(),
        liberation.Ready);

    private static WorldAreaResponse ToResponse(WorldAreaView area) => new(
        area.Id,
        area.Name,
        new AreaStarsResponse(
            area.Stars.Selected,
            area.Stars.Unlocked,
            area.Levels.Select((star, index) => new AreaStarResponse(index + 1, star.LevelBonus, star.ExperienceMultiplier)).ToList()),
        area.Liberation is null ? null : ToResponse(area.Liberation),
        area.Places.Select(place => new WorldPlaceResponse(
            place.Id,
            place.Name,
            place.SubPlaces.Select(subPlace => new SubPlaceResponse(subPlace.Index, subPlace.Name, subPlace.Monsters.Select(PlaceMonsterResponse.From).ToList())).ToList(),
            new LevelRangeResponse(place.Recommended.Minimum, place.Recommended.Maximum),
            place.Current,
            place.Recommendation,
            place.Monsters.Select(PlaceMonsterResponse.From).ToList())).ToList());
}
