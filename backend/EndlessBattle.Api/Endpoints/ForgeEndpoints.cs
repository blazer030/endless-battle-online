using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Forge;

namespace EndlessBattle.Api.Endpoints;

public static class ForgeEndpoints
{
    public static IEndpointRouteBuilder MapForgeEndpoints(this IEndpointRouteBuilder app)
    {
        var forge = app.MapGroup("/api/forge").WithTags("Forge").RequireAuthorization();

        forge.MapPost("/refine", async (RefineRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var stoneInventoryId = request.StoneInventoryId ?? throw RequestErrors.Invalid("缺少精鍊石 id");
            return TypedResults.Ok(ToResponse(await service.RefineAsync(
                user.GetAccountId(), inventoryId, stoneInventoryId, request.UseSafeStone ?? false, cancellationToken)));
        });

        forge.MapPost("/socket", async (SocketRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var hole = request.Hole ?? throw RequestErrors.Invalid("缺少孔位");
            var stoneInventoryId = request.StoneInventoryId ?? throw RequestErrors.Invalid("缺少魔石 id");
            return TypedResults.Ok(ToResponse(await service.SocketAsync(user.GetAccountId(), inventoryId, hole, stoneInventoryId, cancellationToken)));
        });

        forge.MapPost("/unsocket", async (UnsocketRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var hole = request.Hole ?? throw RequestErrors.Invalid("缺少孔位");
            var result = await service.UnsocketAsync(user.GetAccountId(), inventoryId, hole, cancellationToken);
            return TypedResults.Ok(new UnsocketResponse(true, result.Recovered, InventoryEndpoints.ToResponse(result.Inventory)));
        });

        forge.MapPost("/drill", async (DrillRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            return TypedResults.Ok(ToResponse(await service.DrillAsync(user.GetAccountId(), inventoryId, cancellationToken)));
        });

        forge.MapPost("/merge-stones", async (MergeStonesRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var stoneInventoryId = request.StoneInventoryId ?? throw RequestErrors.Invalid("缺少精鍊石 id");
            var quantityPairs = request.QuantityPairs ?? throw RequestErrors.Invalid("缺少合成組數");
            return TypedResults.Ok(ToResponse(await service.MergeStonesAsync(user.GetAccountId(), stoneInventoryId, quantityPairs, cancellationToken)));
        });

        forge.MapPost("/merge-cross", async (MergeCrossRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var firstInventoryId = request.FirstInventoryId ?? throw RequestErrors.Invalid("缺少第一格精鍊石 id");
            var secondInventoryId = request.SecondInventoryId ?? throw RequestErrors.Invalid("缺少第二格精鍊石 id");
            var quantityPairs = request.QuantityPairs ?? throw RequestErrors.Invalid("缺少合成組數");
            var result = await service.MergeCrossKindAsync(user.GetAccountId(), firstInventoryId, secondInventoryId, quantityPairs, cancellationToken);
            return TypedResults.Ok(new MergeCrossResponse(
                true,
                result.Obtained.Select(item => new ObtainedItemResponse(item.ItemId, item.Name, item.Quantity)).ToList(),
                InventoryEndpoints.ToResponse(result.Inventory)));
        });

        forge.MapGet("/recipes", async (ClaimsPrincipal user, ForgeListService service, CancellationToken cancellationToken) =>
            TypedResults.Ok((await service.RecipesAsync(user.GetAccountId(), cancellationToken)).Select(ToResponse).ToList()));

        forge.MapGet("/stone-recipes", async (ClaimsPrincipal user, ForgeListService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(new StoneRecipesResponse((await service.StoneRecipesAsync(user.GetAccountId(), cancellationToken)).Select(ToResponse).ToList())));

        forge.MapGet("/refine-stones", async (ClaimsPrincipal user, ForgeListService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(new RefineStonesResponse((await service.RefineStonesAsync(user.GetAccountId(), cancellationToken)).Select(stone => new RefineStoneResponse(
                stone.Item.Id,
                stone.Item.Name,
                stone.Refine.Level,
                stone.Refine.Kind,
                RefineRangeResponse.From(stone.Refine),
                stone.Sources.Drops.Select(DropPlaceResponse.From).ToList(),
                ItemSourcesResponse.From(stone.Sources))).ToList())));

        forge.MapPost("/synthesize", async (SynthesizeRequest request, ClaimsPrincipal user, ForgeService service, CancellationToken cancellationToken) =>
        {
            var recipeId = string.IsNullOrWhiteSpace(request.RecipeId) ? throw RequestErrors.Invalid("缺少配方 id") : request.RecipeId;
            var attempts = request.Attempts ?? throw RequestErrors.Invalid("缺少合成次數");
            var result = await service.SynthesizeAsync(user.GetAccountId(), recipeId, attempts, cancellationToken);
            return TypedResults.Ok(new SynthesisResponse(result.Successes, result.Attempts, result.Cost, InventoryEndpoints.ToResponse(result.Inventory)));
        });

        return app;
    }

    private static RecipeResponse ToResponse(RecipeView view) => new(
        view.Recipe.Id,
        view.Result.Id,
        view.Result.Name,
        view.Result.Category,
        view.Recipe.ResultQuantity,
        view.Materials.Select(material => new RecipeMaterialResponse(
            material.Item.Id, material.Item.Name, material.Quantity, ItemSourcesResponse.From(material.Sources))).ToList(),
        new RecipeResultResponse(
            StatBonusResponse.From(view.Result.Bonus),
            EquipmentRequirementResponse.From(view.Result.Requires),
            view.Result.Holes,
            view.Result.RefineMax,
            ItemStoneResponse.From(view.Result.Stone),
            view.Result.Refine is { } refine ? new RecipeRefineResponse(refine.Level, refine.Kind, RefineRangeResponse.From(refine)) : null),
        view.Recipe.SuccessRate,
        view.Recipe.Cost,
        view.RequiredMission is { } required
            ? new RecipeRequiredMissionResponse(required.Mission.Id, required.Mission.Title, required.Completed)
            : null);

    private static ForgeResponse ToResponse(ForgeResult result) => new(result.Success, InventoryEndpoints.ToResponse(result.Inventory));
}
