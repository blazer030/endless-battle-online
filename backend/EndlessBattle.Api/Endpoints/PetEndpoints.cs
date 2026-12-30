using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Pets;
using EndlessBattle.Domain.Pets;

namespace EndlessBattle.Api.Endpoints;

public static class PetEndpoints
{
    public static IEndpointRouteBuilder MapPetEndpoints(this IEndpointRouteBuilder app)
    {
        var pets = app.MapGroup("/api/pets").WithTags("Pets").RequireAuthorization();

        pets.MapGet("/", async (ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.GetAsync(user.GetAccountId(), cancellationToken), content)));

        pets.MapPost("/lock", async (PetLockRequest request, ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
        {
            var petId = request.PetId ?? throw RequestErrors.Invalid("缺少寵物 id");
            var locked = request.Locked ?? throw RequestErrors.Invalid("缺少鎖定狀態");
            return TypedResults.Ok(ToResponse(await service.SetLockedAsync(user.GetAccountId(), petId, locked, cancellationToken), content));
        });

        pets.MapPost("/carry", async (PetRequest request, ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.CarryAsync(user.GetAccountId(), PetIdOf(request), cancellationToken), content)));

        pets.MapPost("/store", async (PetRequest request, ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.StoreAsync(user.GetAccountId(), PetIdOf(request), cancellationToken), content)));

        pets.MapPost("/release", async (PetRequest request, ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.ReleaseAsync(user.GetAccountId(), PetIdOf(request), cancellationToken), content)));

        pets.MapPost("/rename", async (PetRequest request, ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(
                await service.RenameAsync(user.GetAccountId(), PetIdOf(request), request.Name, cancellationToken), content)));

        pets.MapPost("/absorb", async (PetRequest request, ClaimsPrincipal user, PetService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(
                await service.AbsorbAsync(user.GetAccountId(), PetIdOf(request), AbsorbedPetIdsOf(request), cancellationToken),
                content)));

        pets.MapPost("/feed", async (
            PetRequest request, ClaimsPrincipal user, PetService service, CharacterService characters, IGameContent content, CancellationToken cancellationToken) =>
        {
            var foodId = request.FoodId ?? throw RequestErrors.Invalid("缺少食物 id");
            var overview = await service.FeedAsync(user.GetAccountId(), PetIdOf(request), foodId, cancellationToken);
            var profile = await characters.GetAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(new PetFeedResponse(
                ToResponse(overview, content),
                CharacterEndpoints.ToResponse(profile.Character, profile.JobProficiency, profile.Equipment, content)));
        });

        return app;
    }

    private static long PetIdOf(PetRequest request) => request.PetId ?? throw RequestErrors.Invalid("缺少寵物 id");

    private static IReadOnlyList<long> AbsorbedPetIdsOf(PetRequest request) =>
        request.AbsorbedPetIds is { Count: > 0 } ids ? ids : throw RequestErrors.Invalid("缺少被餵掉的寵物 id");

    // 內容檔移除的怪物以 id 代替物種名
    private static PetsResponse ToResponse(PetOverview overview, IGameContent content) => new(
        overview.Pets.Select(view => new PetResponse(
            view.Pet.Id,
            view.Pet.MonsterId,
            content.AllMonsters.FirstOrDefault(monster => monster.Id == view.Pet.MonsterId)?.Name ?? view.Pet.MonsterId,
            view.Pet.Name,
            view.Pet.Personality,
            view.Pet.Level,
            view.Pet.Satiety,
            view.Pet.Intimacy,
            view.Pet.Carried,
            view.Pet.Locked,
            view.Age,
            view.NextFeedAt,
            view.Abilities?.MaxHealthPoints,
            view.Abilities?.MaxManaPoints,
            view.Abilities?.PhysicalDamage?.Maximum,
            view.Abilities?.MagicDamage?.Maximum,
            view.Abilities?.PhysicalArmor,
            view.Abilities?.MagicArmor,
            view.Abilities?.Agility,
            view.Abilities?.Spirit,
            view.Abilities?.Element,
            Math.Round(view.ActivationPercent, 1),
            view.Pet.Experience,
            view.ExperienceToNextLevel,
            PetRules.MaximumLevel,
            view.AbsorbWorth,
            new PetBonusesResponse(
                new PetBonusResponse(view.Bonuses.PhysicalDamage, view.Pet.FruitPoints.PhysicalDamage),
                new PetBonusResponse(view.Bonuses.MagicDamage, view.Pet.FruitPoints.MagicDamage),
                new PetBonusResponse(view.Bonuses.HealthPoints, view.Pet.FruitPoints.HealthPoints),
                new PetBonusResponse(view.Bonuses.Entry, view.Pet.FruitPoints.Entry)),
            view.Abilities?.Strength,
            view.Abilities?.Intelligence,
            view.Abilities?.Hit,
            view.Abilities?.Evasion,
            view.Abilities?.PhysicalCritical,
            view.Abilities?.MagicCritical,
            view.Abilities?.PhysicalCriticalResistance,
            view.Abilities?.MagicCriticalResistance,
            view.Abilities?.MagicResistance,
            view.Abilities?.StatusResistance,
            view.Rarity)).ToList(),
        overview.MaxPets,
        overview.Foods.Select(food => new PetFoodResponse(food.Id, food.Name, food.Intimacy, food.Cost, food.Bonus, food.Points)).ToList());
}
