using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.World;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Forge;

// RequiredMission 是要先完成的任務，沒有前置時 null
public sealed record RecipeView(Recipe Recipe, ItemDefinition Result, IReadOnlyList<RecipeMaterialView> Materials, RequiredMissionView? RequiredMission);

public sealed record RecipeMaterialView(ItemDefinition Item, int Quantity, ItemSources Sources);

public sealed record RequiredMissionView(MissionDefinition Mission, bool Completed);

public sealed record RefineStoneView(ItemDefinition Item, RefineStoneSpec Refine, ItemSources Sources);

// 鐵舖讀的清單：配方與精鍊石照內容順序，精鍊石配方照推出來的順序；取得方式照這個角色選的星數
public sealed class ForgeListService(
    ICharacterRepository characters,
    IMissionRepository missions,
    IAreaStarsRepository areaStars,
    IGameContent content)
{
    public Task<IReadOnlyList<RecipeView>> RecipesAsync(long accountId, CancellationToken cancellationToken) =>
        ViewsAsync(accountId, content.AllRecipes, cancellationToken);

    public Task<IReadOnlyList<RecipeView>> StoneRecipesAsync(long accountId, CancellationToken cancellationToken) =>
        ViewsAsync(accountId, content.RefineStoneRecipes, cancellationToken);

    private async Task<IReadOnlyList<RecipeView>> ViewsAsync(long accountId, IReadOnlyList<Recipe> recipes, CancellationToken cancellationToken)
    {
        var character = await FindCharacterAsync(accountId, cancellationToken);
        var completed = await missions.CompletedIdsAsync(character.Id, cancellationToken);
        var finder = await SourcesForAsync(character, cancellationToken);
        return recipes.Select(recipe => new RecipeView(
            recipe,
            content.GetItem(recipe.ResultItemId),
            recipe.Materials.Select(material =>
            {
                var item = content.GetItem(material.ItemId);
                return new RecipeMaterialView(item, material.Quantity, finder.Of(item));
            }).ToList(),
            recipe.RequiredMissionId is { } missionId ? new RequiredMissionView(content.GetMission(missionId), completed.Contains(missionId)) : null)).ToList();
    }

    public async Task<IReadOnlyList<RefineStoneView>> RefineStonesAsync(long accountId, CancellationToken cancellationToken)
    {
        var finder = await SourcesForAsync(await FindCharacterAsync(accountId, cancellationToken), cancellationToken);
        return content.AllItems
            .SelectMany(item => item.Refine is { } refine ? [new RefineStoneView(item, refine, finder.Of(item))] : Array.Empty<RefineStoneView>())
            .ToList();
    }

    private async Task<ItemSourceFinder> SourcesForAsync(Character character, CancellationToken cancellationToken)
    {
        var stored = await areaStars.ListAsync(character.Id, cancellationToken);
        var levelBonuses = content.AllAreas.ToDictionary(area => area.Id, area => area.Stars[AreaStars.Of(area, stored).Selected - 1].LevelBonus);
        return new ItemSourceFinder(
            content.AllPlaces,
            content.AllEncounters.Select(row => new PlaceEncounter(row, content.GetMonster(row.MonsterId))).ToList(),
            content.HonourShop,
            content.AllRecipes,
            content.RefineStoneRecipes,
            content.AllItems,
            areaId => levelBonuses[areaId]);
    }

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
