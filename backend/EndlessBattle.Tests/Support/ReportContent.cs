using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Tests.Support;

// 僅縮小報告要列出的職業與地點。裝備、技能、遭遇及其相依資料仍取自同一份測試內容。
public sealed class ReportContent(IGameContent source) : IGameContent
{
    public IReadOnlyList<JobDefinition> AllJobs { get; init; } = [source.GetJob("warrior")];
    public IReadOnlyList<PlaceDefinition> AllPlaces { get; init; } = [source.GetPlace(1)];

    public IReadOnlyList<PlaceEncounter> EncountersOf(int placeId) =>
        placeId == EmptyPlaceId ? [] : source.EncountersOf(placeId);

    public const int EmptyPlaceId = 9001;

    public IReadOnlyList<MonsterDefinition> AllMonsters => source.AllMonsters;
    public IReadOnlyList<SkillDefinition> AllSkills => source.AllSkills;
    public IReadOnlyList<AreaDefinition> AllAreas => source.AllAreas;
    public IReadOnlyList<EncounterRow> AllEncounters => source.AllEncounters;
    public IReadOnlyList<ItemDefinition> AllItems => source.AllItems;
    public IReadOnlyList<Recipe> AllRecipes => source.AllRecipes;
    public IReadOnlyList<Recipe> RefineStoneRecipes => source.RefineStoneRecipes;
    public IReadOnlyList<MissionDefinition> AllMissions => source.AllMissions;
    public IReadOnlyList<MercenaryDefinition> AllMercenaries => source.AllMercenaries;
    public IReadOnlyList<HonourExchange> HonourShop => source.HonourShop;
    public InnDefinition Inn => source.Inn;
    public int StartingPlaceId => source.StartingPlaceId;
    public int? StartingSubPlace => source.StartingSubPlace;
    public PlaceDefinition GetPlace(int placeId) => source.GetPlace(placeId);
    public AreaDefinition GetArea(string areaId) => source.GetArea(areaId);
    public MonsterDefinition GetMonster(string monsterId) => source.GetMonster(monsterId);
    public JobDefinition GetJob(string jobId) => source.GetJob(jobId);
    public SkillDefinition GetSkill(string skillId) => source.GetSkill(skillId);
    public ItemDefinition GetItem(string itemId) => source.GetItem(itemId);
    public ItemDefinition? FindItem(string itemId) => source.FindItem(itemId);
    public Recipe GetRecipe(string recipeId) => source.GetRecipe(recipeId);
    public Recipe? FindRecipe(string recipeId) => source.FindRecipe(recipeId);
    public MissionDefinition GetMission(string missionId) => source.GetMission(missionId);
    public MercenaryDefinition GetMercenary(string mercenaryId) => source.GetMercenary(mercenaryId);
    public IReadOnlyList<SkillDefinition> SkillsOf(string jobId) => source.SkillsOf(jobId);
    public bool Teaches(string jobId, string skillId) => source.Teaches(jobId, skillId);
}
