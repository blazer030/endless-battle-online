using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Api.Endpoints;

public static class InventoryEndpoints
{
    public static IEndpointRouteBuilder MapInventoryEndpoints(this IEndpointRouteBuilder app)
    {
        var inventory = app.MapGroup("/api/inventory").WithTags("Inventory").RequireAuthorization();

        inventory.MapGet("/", async (ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.GetAsync(user.GetAccountId(), cancellationToken))));

        inventory.MapPost("/lock", async (EquipmentLockRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var locked = request.Locked ?? throw RequestErrors.Invalid("缺少鎖定狀態");
            return TypedResults.Ok(ToResponse(await service.SetLockedAsync(user.GetAccountId(), inventoryId, locked, cancellationToken)));
        });

        inventory.MapPost("/equip", async (EquipRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            return TypedResults.Ok(ToResponse(await service.EquipAsync(user.GetAccountId(), inventoryId, cancellationToken)));
        });

        inventory.MapPost("/unequip", async (UnequipRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var slot = RequestErrors.Defined(request.Slot, "缺少或不認得的裝備欄位");
            return TypedResults.Ok(ToResponse(await service.UnequipAsync(user.GetAccountId(), slot, cancellationToken)));
        });

        inventory.MapPost("/use", async (
            UseItemRequest request, ClaimsPrincipal user, InventoryService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var result = await service.UseAsync(user.GetAccountId(), inventoryId, cancellationToken);
            return TypedResults.Ok(new UseItemResponse(
                ToResponse(result.Inventory),
                ToObtained(result.GrantedItemIds, content),
                result.HatchedPet is { Pet: var pet, Rarity: var rarity }
                    ? new HatchedPetResponse(pet.MonsterId, pet.Name, pet.Level, pet.Personality, rarity)
                    : null,
                result.LevelsGained,
                result.Buff is { } buff ? CharacterEndpoints.ToResponse(buff) : null,
                result.Settled is { } settled ? AdventureEndpoints.ToOfflineResponse(
                    settled,
                    await areaStars.ReadAsync(settled.Character, cancellationToken),
                    await activeMissions.ReadAsync(settled.Character, cancellationToken),
                    content) : null,
                LevelUpReportResponse.From(result.LevelUp)));
        });

        inventory.MapPost("/expand", async (ExpandBagRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少擴充券 id");
            var category = RequestErrors.Defined(request.Category, "缺少或不認得的分類");
            return TypedResults.Ok(ToResponse(await service.ExpandAsync(user.GetAccountId(), inventoryId, category, cancellationToken)));
        });

        return app;
    }

    // 依抽出順序，同一種道具合併成一項、加總數量
    public static IReadOnlyList<GrantedItemResponse> ToObtained(IReadOnlyList<string> grantedItemIds, IGameContent content) =>
        grantedItemIds
            .GroupBy(itemId => itemId)
            .Select(group =>
            {
                var item = content.GetItem(group.Key);
                return new GrantedItemResponse(item.Id, item.Name, item.Category, group.Count());
            })
            .ToList();

    internal static InventoryResponse ToResponse(InventoryView view) => new(
        view.Bag.Select(category => new BagCategoryResponse(category.Category, category.Capacity, category.Items.Select(ToItem).ToList())).ToList(),
        view.Equipped.Select(equipped => new EquippedItemResponse(equipped.Slot, ToItem(equipped.Item), equipped.Active)).ToList(),
        StatBonusResponse.From(view.Bonus.Total),
        JobDamageResponse.From(view.JobDamage),
        CombatWeightsResponse.From(view.CombatWeights),
        JobBonusResponse.From(view.JobBonuses),
        JobBonusResponse.From(view.LevelBonuses));

    internal static InventoryItemResponse ToItem(InventoryItem item) => new(
        item.Entry.Id,
        item.Entry.Locked,
        item.Item.Id,
        item.Item.Name,
        item.Item.Category,
        item.Item.Consumable,
        item.Entry.Quantity,
        StatBonusResponse.From(item.Item.Bonus),
        EquipmentRequirementResponse.From(item.Item.Requires),
        item.Item.JobId,
        item.Item.SupplyHealthPoints,
        item.Item.SupplyManaPoints,
        item.Item.Amount,
        item.Entry.RefineLevel,
        item.Item.RefineMax,
        StatBonusResponse.From(item.Entry.RefineBonus),
        item.Entry.Holes,
        item.Sockets.Select(view => new SocketResponse(view.Socket.Hole, view.Socket.StoneId, view.StoneName, view.StoneKind, StatBonusResponse.From(view.Bonus))).ToList(),
        item.Item.Price,
        item.Item.Bound,
        item.Item.Refine?.Level,
        item.Entry.IsEnhanced(item.Item),
        item.Item.WeaponSkill is { } skill ? new WeaponSkillResponse(skill.SkillId, skill.SkillName, skill.Level, skill.Rate) : null,
        item.ContentOrder,
        item.Item.Elixir is { } elixir ? new ItemElixirResponse(elixir.Kind, elixir.Multiplier, elixir.Seconds) : null,
        ItemStoneResponse.From(item.Item.Stone),
        item.Item.Refine is { } refine ? RefineRangeResponse.From(refine) : [],
        item.EggPlaceName);
}
