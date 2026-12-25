using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Economy;
using EndlessBattle.Domain.Economy;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Api.Endpoints;

public static class ShopEndpoints
{
    public static IEndpointRouteBuilder MapShopEndpoints(this IEndpointRouteBuilder app)
    {
        var shop = app.MapGroup("/api/shop").WithTags("Shop").RequireAuthorization();

        shop.MapGet("/{level:int}", (int level, ShopService service) =>
            TypedResults.Ok(service.List(level).Select(good => new ShopGoodsItemResponse(
                good.Item.Id,
                good.Item.Name,
                good.Item.Category,
                good.Item.Consumable,
                good.Item.Price,
                StatBonusResponse.From(good.Item.Bonus),
                EquipmentRequirementResponse.From(good.Item.Requires),
                good.Item.Holes,
                good.Item.RefineMax,
                good.Item.SupplyHealthPoints,
                good.Item.SupplyManaPoints,
                good.Item.Amount,
                good.ContentOrder)).ToList()));

        shop.MapPost("/buy", async (BuyRequest request, ClaimsPrincipal user, ShopService service, CancellationToken cancellationToken) =>
        {
            var itemId = request.ItemId ?? throw RequestErrors.Invalid("缺少品項 id");
            var quantity = request.Quantity ?? throw RequestErrors.Invalid("缺少數量");
            return TypedResults.Ok(InventoryEndpoints.ToResponse(await service.BuyAsync(user.GetAccountId(), itemId, quantity, cancellationToken)));
        });

        shop.MapPost("/sell", async (SellRequest request, ClaimsPrincipal user, ShopService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var quantity = request.Quantity ?? throw RequestErrors.Invalid("缺少數量");
            return TypedResults.Ok(InventoryEndpoints.ToResponse(await service.SellAsync(user.GetAccountId(), inventoryId, quantity, cancellationToken)));
        });

        shop.MapPost("/sell-batch", async (SellBatchRequest request, ClaimsPrincipal user, ShopService service, CancellationToken cancellationToken) =>
        {
            var sales = request.Sales ?? throw RequestErrors.Invalid("缺少要賣的道具");
            var entries = sales.Select(sale => new Sale(
                sale?.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id"),
                sale.Quantity ?? throw RequestErrors.Invalid("缺少數量"))).ToList();
            return TypedResults.Ok(InventoryEndpoints.ToResponse(await service.SellBatchAsync(user.GetAccountId(), entries, cancellationToken)));
        });

        return app;
    }
}
