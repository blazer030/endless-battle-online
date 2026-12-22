using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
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

        inventory.MapPost("/equip", async (EquipRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            return TypedResults.Ok(ToResponse(await service.EquipAsync(user.GetAccountId(), inventoryId, request.Quantity, cancellationToken)));
        });

        inventory.MapPost("/unequip", async (UnequipRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var slot = request.Slot ?? throw RequestErrors.Invalid("缺少裝備欄位");
            return TypedResults.Ok(ToResponse(await service.UnequipAsync(user.GetAccountId(), slot, cancellationToken)));
        });

        inventory.MapPost("/use", async (
            UseItemRequest request, ClaimsPrincipal user, InventoryService service, CurrentAreaStarsReader areaStars, IGameContent content, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少道具 id");
            var result = await service.UseAsync(user.GetAccountId(), inventoryId, cancellationToken);
            return TypedResults.Ok(new UseItemResponse(
                ToResponse(result.Inventory),
                ToObtained(result.GrantedItemIds, content),
                result.PetName,
                result.LevelsGained,
                result.Buff is { } buff ? CharacterEndpoints.ToResponse(buff) : null,
                result.Settled is { } settled ? AdventureEndpoints.ToOfflineResponse(settled, await areaStars.ReadAsync(settled.Character, cancellationToken), content) : null,
                LevelUpReportResponse.From(result.LevelUp)));
        });

        inventory.MapPost("/expand", async (ExpandBagRequest request, ClaimsPrincipal user, InventoryService service, CancellationToken cancellationToken) =>
        {
            var inventoryId = request.InventoryId ?? throw RequestErrors.Invalid("缺少擴充券 id");
            var category = request.Category is { } value && Enum.IsDefined(value) ? value : throw RequestErrors.Invalid("缺少或不認得的分類");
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
        view.Equipped.Select(equipped => new EquippedItemResponse(equipped.Slot, equipped.Quantity, ToItem(equipped.Item), equipped.Active)).ToList(),
        StatBonusResponse.From(view.Bonus.Total),
        JobDamageResponse.From(view.JobDamage),
        CombatWeightsResponse.From(view.CombatWeights),
        JobBonusResponse.From(view.JobBonuses),
        JobBonusResponse.From(view.LevelBonuses));

    internal static InventoryItemResponse ToItem(InventoryItem item) => new(
        item.Entry.Id,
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
        item.Sockets.Select(view => new SocketResponse(view.Socket.Hole, view.Socket.StoneId, view.StoneName, StatBonusResponse.From(view.Socket.Rolled))).ToList(),
        item.Item.Price,
        item.Item.Bound,
        item.Item.Refine?.Level,
        item.Entry.IsEnhanced(item.Item),
        item.Item.WeaponSkill is { } skill ? new WeaponSkillResponse(skill.SkillId, skill.SkillName, skill.Level, skill.Rate) : null,
        item.ContentOrder,
        item.Item.Elixir is { } elixir ? new ItemElixirResponse(elixir.Kind, elixir.Multiplier, elixir.Seconds) : null,
        item.Item.Stone is { } stone
            ? new ItemStoneResponse(
                stone.Random,
                StatBonusResponse.From(stone.Fixed),
                stone.Min is { } minimum ? StatBonusResponse.From(minimum) : null,
                stone.Max is { } maximum ? StatBonusResponse.From(maximum) : null)
            : null,
        item.Item.Refine is { } refine ? RefineRanges(refine) : [],
        item.EggPlaceName);

    private static IReadOnlyList<RefineRangeResponse> RefineRanges(RefineStoneSpec refine) =>
        new (string Stat, StatRange? Range)[]
        {
            ("physicalAttack", refine.Attack),
            ("magicAttack", refine.MagicAttack),
            ("physicalArmor", refine.Defense),
            ("magicArmor", refine.MagicDefense),
            ("armorPenetration", refine.ArmorPenetration),
            ("maxHealthPoints", refine.MaxHealthPoints),
            ("strength", refine.Strength),
            ("intelligence", refine.Intelligence),
            ("agility", refine.Agility),
            ("spirit", refine.Spirit),
            ("hit", refine.Hit),
            ("evasion", refine.Evasion),
            ("physicalCritical", refine.PhysicalCritical),
            ("magicCritical", refine.MagicCritical),
            ("physicalCriticalResistance", refine.PhysicalCriticalResistance),
            ("magicCriticalResistance", refine.MagicCriticalResistance),
            ("magicResistance", refine.MagicResistance),
            ("statusResistance", refine.StatusResistance),
        }
        .SelectMany(pair => pair.Range is { } range ? [new RefineRangeResponse(pair.Stat, range.Minimum, range.Maximum)] : Array.Empty<RefineRangeResponse>())
        .ToList();
}
