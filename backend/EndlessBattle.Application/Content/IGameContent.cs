using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Content;

public interface IGameContent
{
    // 依內容檔中的順序
    IReadOnlyList<MonsterDefinition> AllMonsters { get; }

    IReadOnlyList<JobDefinition> AllJobs { get; }

    IReadOnlyList<SkillDefinition> AllSkills { get; }

    IReadOnlyList<AreaDefinition> AllAreas { get; }

    IReadOnlyList<PlaceDefinition> AllPlaces { get; }

    // encounters.json 的列，依內容檔中的順序；沒有這個檔時是空的
    IReadOnlyList<EncounterRow> AllEncounters { get; }

    IReadOnlyList<ItemDefinition> AllItems { get; }

    IReadOnlyList<Recipe> AllRecipes { get; }

    // 由精鍊石與材料表推出來的配方（不在 AllRecipes 裡），依成品等級、種類排序，往上合在前
    IReadOnlyList<Recipe> RefineStoneRecipes { get; }

    // 依內容檔中的順序
    IReadOnlyList<MissionDefinition> AllMissions { get; }

    // 依內容檔中的順序
    IReadOnlyList<MercenaryDefinition> AllMercenaries { get; }

    // 依內容檔中的順序
    IReadOnlyList<HonourExchange> HonourShop { get; }

    InnDefinition Inn { get; }

    int StartingPlaceId { get; }

    int? StartingSubPlace { get; }

    PlaceDefinition GetPlace(int placeId);

    AreaDefinition GetArea(string areaId);

    MonsterDefinition GetMonster(string monsterId);

    JobDefinition GetJob(string jobId);

    SkillDefinition GetSkill(string skillId);

    ItemDefinition GetItem(string itemId);

    // 內容檔沒有這個 id 時回 null（例如玩家持有的道具已從內容移除）
    ItemDefinition? FindItem(string itemId);

    Recipe GetRecipe(string recipeId);

    // 內容配方與精鍊石配方都找；沒有這個 id 時回 null
    Recipe? FindRecipe(string recipeId);

    MissionDefinition GetMission(string missionId);

    MercenaryDefinition GetMercenary(string mercenaryId);

    // 該地區與全域的遭遇列，依怪物在內容檔中的順序（同一隻怪的列依遭遇清單的順序）
    IReadOnlyList<PlaceEncounter> EncountersOf(int placeId);

    // 職業與技能的關聯表（job-skills.json）列出的技能，依技能檔中的順序
    IReadOnlyList<SkillDefinition> SkillsOf(string jobId);

    // 關聯表有沒有「這個職業＋這個技能」
    bool Teaches(string jobId, string skillId);
}
