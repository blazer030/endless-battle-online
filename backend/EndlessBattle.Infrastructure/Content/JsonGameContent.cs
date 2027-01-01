using System.Diagnostics.CodeAnalysis;
using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Forge;
using EndlessBattle.Domain.Honour;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using StoneRecipes = EndlessBattle.Domain.Forge.RefineStoneRecipes;

namespace EndlessBattle.Infrastructure.Content;

// 啟動時一次載入並驗證全部內容；有錯就立刻失敗，不讓壞資料進到遊戲裡
public sealed class JsonGameContent : IGameContent
{
    private static readonly JsonSerializerOptions SerializerOptions = new(JsonSerializerDefaults.Web);

    private const int MinimumElement = 0;
    private const int MaximumElement = 6;
    private const int MaximumMeet = 100;
    private const int MinimumPlaceId = 1;
    private const int MaximumPlaceId = 21;
    private const int SubPlacesPerPlace = 4;
    private const int MinimumShopLevel = 1;
    private const int MaximumShopLevel = 7;
    private const int MaximumHoles = 4;
    private const int MaximumRefineLevel = 10;
    // 內容配方每次成功收的錢；內容檔不能個別指定
    private const long ContentRecipeCost = 1000;
    private const int MaximumBoxClass = 3;
    private const int MaximumStonesPerBox = 3;
    private const int MaximumRefineKind = 18;
    private const int MaximumMissionIdLength = 32;
    private const int MaximumMissionQuantity = 99;
    private const int MaximumBirth = 4;
    private const int MaximumCompanionIdLength = 32;
    private const int MaximumMercenaryNameLength = 8;
    private const int MaximumPercent = 100;
    private const double MaximumAreaExperienceMultiplier = 100;
    private const int MaximumExchangeQuantity = 99;
    private const double MinimumElixirMultiplier = 1.01;
    private const double MaximumElixirMultiplier = 3.00;
    private const int MinimumElixirSeconds = 60;
    private const int MaximumElixirSeconds = 86_400;

    private static readonly Dictionary<string, BaseStat> BaseStatsByCode = new()
    {
        ["Strength"] = BaseStat.Strength,
        ["Intelligence"] = BaseStat.Intelligence,
        ["Agility"] = BaseStat.Agility,
        ["Spirit"] = BaseStat.Spirit,
    };

    // 密藥與房型的種類在內容檔寫 Domain 的名稱（Experience、JobExperience…），大小寫要相符；資料庫的儲存代碼另見 BuffKindCodes
    private static bool TryParseBuffKind(string? value, out BuffKind kind) =>
        Enum.TryParse(value, ignoreCase: false, out kind) && Enum.IsDefined(kind) && !char.IsAsciiDigit(value![0]);

    private readonly Dictionary<string, MonsterDefinition> monsters;
    private readonly Dictionary<string, int> monsterOrder;
    private readonly Dictionary<string, JobDefinition> jobs;
    private readonly Dictionary<string, SkillDefinition> skills;
    private readonly HashSet<(string JobId, string SkillId)> jobSkills;
    private readonly Dictionary<int, PlaceDefinition> places;
    private readonly Dictionary<string, ItemDefinition> items;
    private readonly Dictionary<string, Recipe> recipes;
    private readonly Dictionary<string, MissionDefinition> missions;
    private readonly Dictionary<string, MercenaryDefinition> mercenaries;

    private JsonGameContent(
        IReadOnlyList<MonsterDefinition> allMonsters,
        IReadOnlyList<JobDefinition> allJobs,
        IReadOnlyList<SkillDefinition> allSkills,
        Dictionary<string, MonsterDefinition> monsters,
        Dictionary<string, JobDefinition> jobs,
        Dictionary<string, SkillDefinition> skills,
        WorldFile world,
        IReadOnlyList<AreaDefinition> allAreas,
        IReadOnlyList<PlaceDefinition> allPlaces,
        Dictionary<int, PlaceDefinition> places,
        IReadOnlyList<ItemDefinition> allItems,
        Dictionary<string, ItemDefinition> items,
        IReadOnlyList<Recipe> allRecipes,
        IReadOnlyList<RefineStoneCombination> refineStoneCombinations,
        IReadOnlyList<MissionDefinition> allMissions,
        IReadOnlyList<MercenaryDefinition> allMercenaries,
        IReadOnlyList<HonourExchange> honourShop,
        InnDefinition inn,
        HashSet<(string JobId, string SkillId)> jobSkills,
        IReadOnlyList<EncounterRow> allEncounters)
    {
        this.jobSkills = jobSkills;
        AllEncounters = allEncounters;
        Inn = inn;
        AllMercenaries = allMercenaries;
        mercenaries = allMercenaries.ToDictionary(mercenary => mercenary.Id);
        HonourShop = honourShop;
        AllItems = allItems;
        this.items = items;
        AllRecipes = allRecipes;
        RefineStoneRecipes = StoneRecipes.Of(allItems, refineStoneCombinations);
        recipes = allRecipes.Concat(RefineStoneRecipes).ToDictionary(recipe => recipe.Id);
        AllMissions = allMissions;
        missions = allMissions.ToDictionary(mission => mission.Id);
        StartingPlaceId = world.StartingPlaceId;
        StartingSubPlace = world.StartingSubPlace;
        AllAreas = allAreas;
        AllPlaces = allPlaces;
        this.places = places;
        AllMonsters = allMonsters;
        AllJobs = allJobs;
        AllSkills = allSkills;
        this.monsters = monsters;
        monsterOrder = allMonsters.Select((monster, index) => (monster.Id, index)).ToDictionary(entry => entry.Id, entry => entry.index);
        this.jobs = jobs;
        this.skills = skills;
    }

    public int StartingPlaceId { get; }

    public int? StartingSubPlace { get; }

    public IReadOnlyList<AreaDefinition> AllAreas { get; }

    public IReadOnlyList<PlaceDefinition> AllPlaces { get; }

    public IReadOnlyList<EncounterRow> AllEncounters { get; }

    public IReadOnlyList<MonsterDefinition> AllMonsters { get; }

    public IReadOnlyList<JobDefinition> AllJobs { get; }

    public IReadOnlyList<SkillDefinition> AllSkills { get; }

    public IReadOnlyList<ItemDefinition> AllItems { get; }

    public IReadOnlyList<Recipe> AllRecipes { get; }

    public IReadOnlyList<Recipe> RefineStoneRecipes { get; }

    public IReadOnlyList<MissionDefinition> AllMissions { get; }

    public IReadOnlyList<MercenaryDefinition> AllMercenaries { get; }

    public IReadOnlyList<HonourExchange> HonourShop { get; }

    public InnDefinition Inn { get; }

    public static JsonGameContent Load(string directory)
    {
        var monsterFile = Read<MonsterFile>(Path.Combine(directory, "monsters.json"));
        var jobFile = Read<JobFile>(Path.Combine(directory, "jobs.json"));
        var skillFile = Read<SkillFile>(Path.Combine(directory, "skills.json"));
        var worldFile = Read<WorldFile>(Path.Combine(directory, "world.json"));
        var itemFile = Read<ItemFile>(Path.Combine(directory, "items.json"));
        var recipeFile = Read<RecipeFile>(Path.Combine(directory, "recipes.json"));
        var missionFile = Read<MissionFile>(Path.Combine(directory, "missions.json"));
        var mercenaryFile = Read<MercenaryFile>(Path.Combine(directory, "mercenaries.json"));
        var honourShopFile = Read<HonourShopFile>(Path.Combine(directory, "honour-shop.json"));
        var innFile = Read<InnFile>(Path.Combine(directory, "inn.json"));

        var (allAreas, allPlaces, places) = BuildWorld(worldFile);

        var allMonsters = monsterFile.Monsters.Select(ToMonsterDefinition).ToList();
        var monsters = new Dictionary<string, MonsterDefinition>();
        foreach (var monster in allMonsters)
        {
            if (!monsters.TryAdd(monster.Id, monster))
            {
                throw new GameContentException($"怪物 id 重複：{monster.Id}");
            }

            ValidateMonster(monster);
        }

        var allJobs = jobFile.Jobs.Select(ToJobDefinition).ToList();
        var jobs = new Dictionary<string, JobDefinition>();
        foreach (var job in allJobs)
        {
            if (!jobs.TryAdd(job.Id, job))
            {
                throw new GameContentException($"職業 id 重複：{job.Id}");
            }
        }

        foreach (var job in allJobs)
        {
            ValidateJob(job, jobs);
        }

        var allSkills = skillFile.Skills.Select(ToSkillDefinition).ToList();
        var skills = new Dictionary<string, SkillDefinition>();
        foreach (var skill in allSkills)
        {
            if (!skills.TryAdd(skill.Id, skill))
            {
                throw new GameContentException($"技能 id 重複：{skill.Id}");
            }

            ValidateSkill(skill);
        }

        ValidatePrerequisites(allSkills, skills);
        var jobSkills = ReadJobSkills(directory, jobs, skills);
        MasterySkillFacts? MasteryFactsOf(string skillId) => skills.TryGetValue(skillId, out var skill)
            ? new MasterySkillFacts(
                skill.MaxLevel,
                skill.Levels.Any(level => level.Money != 0),
                jobSkills.Any(pair => pair.SkillId == skillId))
            : null;

        if (MasterySkill.FindProblem(allJobs, MasteryFactsOf) is { } masteryProblem)
        {
            throw new GameContentException($"職業 {masteryProblem.JobId} 的{masteryProblem.Message}");
        }

        AttachMonsterSkills(directory, allMonsters, monsters, skills);

        var allItems = itemFile.Items.Select(ToItemDefinition).ToList();
        var items = new Dictionary<string, ItemDefinition>();
        foreach (var item in allItems)
        {
            if (!items.TryAdd(item.Id, item))
            {
                throw new GameContentException($"道具 id 重複：{item.Id}");
            }

            ValidateItem(item, jobs);
            ValidateWeaponSkill(item, skills);
        }

        foreach (var item in allItems.Where(item => item.WeaponSkill is not null).ToList())
        {
            var named = item with { WeaponSkill = item.WeaponSkill! with { SkillName = skills[item.WeaponSkill!.SkillId].Name } };
            allItems[allItems.IndexOf(item)] = named;
            items[item.Id] = named;
        }

        ValidateBoxes(allItems);

        foreach (var monster in allMonsters)
        {
            ValidateDrops(monster, items);
        }

        foreach (var place in allPlaces)
        {
            ValidatePlaceDrops(place, items);
        }

        var allEncounters = ReadEncounters(directory, places, allAreas, monsters);

        // 1 星時沒有怪物就無法遇敵，載入時就擋下；任務怪平常遇不到，不算數。沒有自己的列的地點靠全域的列
        foreach (var place in allPlaces)
        {
            if (EncounterStarRules.FindMissingFirstStar(place.Id, allEncounters, monsterId => monsters[monsterId].MissionId is not null) is { } laterRow)
            {
                throw new GameContentException($"{laterRow.Description}：地區 {place.Id} 在 1 星時沒有自己的怪物");
            }

            if (!allEncounters.Any(row => row.MinimumStars == 1 && monsters[row.MonsterId].MissionId is null && MonsterPool.InPlace(row, place.Id)))
            {
                throw new GameContentException($"地區 {place.Id} 在 1 星時沒有任何怪物（含全域怪）");
            }
        }

        foreach (var area in allAreas)
        {
            var problem = AreaStarRules.FindTargetProblem(
                area,
                allEncounters,
                monsterId => monsterId is not null && monsters.TryGetValue(monsterId, out var monster) ? monster.MissionId is not null : null,
                itemId => itemId is not null && items.ContainsKey(itemId));
            if (problem is not null)
            {
                throw StarProblem(area.Id, problem);
            }
        }

        ValidateEggs(allItems, places, allEncounters, monsters);

        var allRecipes = recipeFile.Recipes.Select(ToRecipe).ToList();
        var recipeIds = new HashSet<string>();
        foreach (var recipe in allRecipes)
        {
            if (!recipeIds.Add(recipe.Id))
            {
                throw new GameContentException($"配方 id 重複：{recipe.Id}");
            }

            ValidateRecipe(recipe, items);
        }

        var refineStoneCombinations = (recipeFile.RefineStoneCombinations ?? []).Select(ToRefineStoneCombination).ToList();
        ValidateRefineStoneCombinations(refineStoneCombinations, allItems);

        var allMissions = missionFile.Missions.Select(ToMissionDefinition).ToList();
        var missions = new Dictionary<string, MissionDefinition>();
        foreach (var mission in allMissions)
        {
            if (string.IsNullOrWhiteSpace(mission.Id))
            {
                throw new GameContentException("任務 id 不可為空");
            }

            if (mission.Id.StartsWith(LiberationMission.IdPrefix, StringComparison.Ordinal))
            {
                throw new GameContentException($"任務 id 不能用 {LiberationMission.IdPrefix} 開頭：{mission.Id}");
            }

            if (mission.Id.Length > MaximumMissionIdLength)
            {
                throw new GameContentException($"任務 id 長度不可超過 {MaximumMissionIdLength}：{mission.Id}");
            }

            if (!missions.TryAdd(mission.Id, mission))
            {
                throw new GameContentException($"任務 id 重複：{mission.Id}");
            }
        }

        // 每隻怪有遭遇列的地點（含 0 全域）
        var monsterPlaces = allEncounters.ToLookup(row => row.MonsterId, row => row.PlaceId);
        foreach (var mission in allMissions)
        {
            ValidateMission(mission, missions, monsters, items, skills, jobs, places, monsterPlaces);
        }

        var cyclic = allMissions.FirstOrDefault(mission => HasPrerequisiteCycle(mission, missions));
        if (cyclic is not null)
        {
            throw new GameContentException($"任務 {cyclic.Id} 的前置鏈有循環");
        }

        foreach (var monster in allMonsters)
        {
            ValidateMissionMonster(monster, missions, monsterPlaces);
        }

        // 每日紀錄會過期，不能當前置
        foreach (var recipe in allRecipes)
        {
            if (recipe.RequiredMissionId is { } requiredMissionId
                && (!missions.TryGetValue(requiredMissionId, out var requiredMission) || requiredMission.Daily))
            {
                throw new GameContentException($"配方 {recipe.Id} 的 requiredMissionId 必須是存在的一般任務：{requiredMissionId}");
            }
        }

        var allMercenaries = mercenaryFile.Mercenaries.Select(ToMercenaryDefinition).ToList();
        var mercenaries = new Dictionary<string, MercenaryDefinition>();
        foreach (var mercenary in allMercenaries)
        {
            ValidateCompanionId("傭兵", mercenary.Id);
            if (!mercenaries.TryAdd(mercenary.Id, mercenary))
            {
                throw new GameContentException($"傭兵 id 重複：{mercenary.Id}");
            }

            ValidateMercenary(mercenary);
        }

        var honourShop = honourShopFile.Exchanges.Select(ToHonourExchange).ToList();
        var exchangeIds = new HashSet<string>();
        foreach (var exchange in honourShop)
        {
            ValidateCompanionId("勳章所兌換", exchange.Id);
            if (!exchangeIds.Add(exchange.Id))
            {
                throw new GameContentException($"勳章所兌換 id 重複：{exchange.Id}");
            }

            ValidateExchange(exchange, items, mercenaries);
        }

        var inn = ToInn(innFile);

        return new JsonGameContent(
            allMonsters, allJobs, allSkills, monsters, jobs, skills,
            worldFile, allAreas, allPlaces, places, allItems, items, allRecipes, refineStoneCombinations, allMissions,
            allMercenaries, honourShop, inn, jobSkills, allEncounters);
    }

    public PlaceDefinition GetPlace(int placeId) =>
        places.TryGetValue(placeId, out var place) ? place : throw new GameContentException($"找不到地區：{placeId}");

    // 區域只有個位數，線性查找即可
    public AreaDefinition GetArea(string areaId) =>
        AllAreas.FirstOrDefault(area => area.Id == areaId) ?? throw new GameContentException($"找不到區域：{areaId}");

    public MonsterDefinition GetMonster(string monsterId) =>
        monsters.TryGetValue(monsterId, out var monster) ? monster : throw new GameContentException($"找不到怪物：{monsterId}");

    public JobDefinition GetJob(string jobId) =>
        jobs.TryGetValue(jobId, out var job) ? job : throw new GameContentException($"找不到職業：{jobId}");

    public SkillDefinition GetSkill(string skillId) =>
        skills.TryGetValue(skillId, out var skill) ? skill : throw new GameContentException($"找不到技能：{skillId}");

    public ItemDefinition GetItem(string itemId) =>
        items.TryGetValue(itemId, out var item) ? item : throw new GameContentException($"找不到道具：{itemId}");

    public ItemDefinition? FindItem(string itemId) => items.GetValueOrDefault(itemId);

    public Recipe GetRecipe(string recipeId) =>
        recipes.TryGetValue(recipeId, out var recipe) ? recipe : throw new GameContentException($"找不到配方：{recipeId}");

    public Recipe? FindRecipe(string recipeId) => recipes.GetValueOrDefault(recipeId);

    public MissionDefinition GetMission(string missionId) =>
        missions.TryGetValue(missionId, out var mission) ? mission : throw new GameContentException($"找不到任務：{missionId}");

    public MercenaryDefinition GetMercenary(string mercenaryId) =>
        mercenaries.TryGetValue(mercenaryId, out var mercenary) ? mercenary : throw new GameContentException($"找不到傭兵：{mercenaryId}");

    public IReadOnlyList<PlaceEncounter> EncountersOf(int placeId) =>
        AllEncounters
            .Where(row => row.PlaceId == placeId || row.PlaceId == MonsterPool.GlobalPlaceId)
            .OrderBy(row => monsterOrder[row.MonsterId])
            .Select(row => new PlaceEncounter(row, monsters[row.MonsterId]))
            .ToList();

    public IReadOnlyList<SkillDefinition> SkillsOf(string jobId) =>
        AllSkills.Where(skill => Teaches(jobId, skill.Id)).ToList();

    public bool Teaches(string jobId, string skillId) => jobSkills.Contains((jobId, skillId));

    // 怪物與技能的關聯表：一列是一隻怪的一個技能，發動率取代技能的 Chance 條件；欄位順序就是檔案順序
    private static void AttachMonsterSkills(
        string directory, List<MonsterDefinition> allMonsters, Dictionary<string, MonsterDefinition> monsters, Dictionary<string, SkillDefinition> skills)
    {
        var path = Path.Combine(directory, "monster-skills.json");
        if (!File.Exists(path))
        {
            throw new GameContentException($"缺少內容檔 monster-skills.json：{path}");
        }

        var skillsByMonster = new Dictionary<string, List<EquippedSkill>>();
        foreach (var row in Read<MonsterSkillFile>(path).MonsterSkills)
        {
            var name = $"{row.MonsterId}＋{row.SkillId}";
            if (!monsters.ContainsKey(row.MonsterId) || !skills.TryGetValue(row.SkillId, out var skill))
            {
                throw new GameContentException($"怪物技能 {name} 引用了不存在的怪物或技能");
            }

            if (row.Level < 1 || row.Level > skill.MaxLevel)
            {
                throw new GameContentException($"怪物技能 {name} 的等級 {row.Level} 必須在 1～{skill.MaxLevel}");
            }

            if (row.Rate is < 1 or > 100)
            {
                throw new GameContentException($"怪物技能 {name} 的發動率 {row.Rate} 必須在 1～100");
            }

            var own = skillsByMonster.TryGetValue(row.MonsterId, out var existing) ? existing : skillsByMonster[row.MonsterId] = [];
            if (own.Any(equipped => equipped.Skill.Id == row.SkillId))
            {
                throw new GameContentException($"怪物技能 {name} 重複");
            }

            own.Add(new EquippedSkill(skill.WithActivationRate(row.Rate), row.Level, own.Count + 1));
        }

        for (var index = 0; index < allMonsters.Count; index++)
        {
            if (skillsByMonster.TryGetValue(allMonsters[index].Id, out var own))
            {
                allMonsters[index] = allMonsters[index] with { Skills = own };
                monsters[allMonsters[index].Id] = allMonsters[index];
            }
        }
    }

    // 職業與技能的關聯表：一列是「這個職業能學這個技能」
    private static HashSet<(string JobId, string SkillId)> ReadJobSkills(
        string directory, Dictionary<string, JobDefinition> jobs, Dictionary<string, SkillDefinition> skills)
    {
        var pairs = new HashSet<(string JobId, string SkillId)>();
        foreach (var row in Read<JobSkillFile>(Path.Combine(directory, "job-skills.json")).JobSkills)
        {
            var pair = $"{row.JobId}＋{row.SkillId}";
            if (!jobs.ContainsKey(row.JobId) || !skills.ContainsKey(row.SkillId))
            {
                throw new GameContentException($"職業與技能的關聯 {pair} 引用了不存在的職業或技能");
            }

            if (!pairs.Add((row.JobId, row.SkillId)))
            {
                throw new GameContentException($"職業與技能的關聯 {pair} 重複");
            }
        }

        return pairs;
    }

    private static void ValidatePrerequisites(IReadOnlyList<SkillDefinition> allSkills, Dictionary<string, SkillDefinition> skills)
    {
        foreach (var skill in allSkills)
        {
            if (skill.Prerequisite is { } prerequisite
                && (!skills.TryGetValue(prerequisite.SkillId, out var required) || prerequisite.Level < 1 || prerequisite.Level > required.MaxLevel
                    || prerequisite.SkillId == skill.Id))
            {
                throw new GameContentException($"技能 {skill.Id} 的前置技能 {prerequisite.SkillId} 第 {prerequisite.Level} 級不存在");
            }
        }

        var cyclic = allSkills.FirstOrDefault(skill => HasPrerequisiteCycle(skill, skills));
        if (cyclic is not null)
        {
            throw new GameContentException($"技能 {cyclic.Id} 的前置鏈有循環");
        }
    }

    // 每個技能至多一個前置，沿著前置走回到走過的技能就是循環
    private static bool HasPrerequisiteCycle(SkillDefinition skill, Dictionary<string, SkillDefinition> skills)
    {
        var visited = new HashSet<string> { skill.Id };
        var current = skill;
        while (current.Prerequisite is { } prerequisite)
        {
            if (!visited.Add(prerequisite.SkillId))
            {
                return true;
            }

            current = skills[prerequisite.SkillId];
        }

        return false;
    }

    private static (IReadOnlyList<AreaDefinition>, IReadOnlyList<PlaceDefinition>, Dictionary<int, PlaceDefinition>) BuildWorld(
        WorldFile world)
    {
        var entries = new Dictionary<int, PlaceEntry>();
        foreach (var entry in world.Places)
        {
            if (entry.Id is < MinimumPlaceId or > MaximumPlaceId)
            {
                throw new GameContentException($"地區 id 必須在 {MinimumPlaceId}～{MaximumPlaceId}：{entry.Id}");
            }

            if (!entries.TryAdd(entry.Id, entry))
            {
                throw new GameContentException($"地區 id 重複：{entry.Id}");
            }

            if (entry.UnknownKeys?.ContainsKey("restricted") == true)
            {
                throw new GameContentException($"地區 {entry.Id} 還有已移除的欄位「restricted」：每個地點都能直接進出");
            }

            if (entry.SubPlaces.Count is not (0 or SubPlacesPerPlace))
            {
                throw new GameContentException($"地區 {entry.Id} 的子地區必須是 0 或 {SubPlacesPerPlace} 個");
            }

            if (entry.Recommended is not [var min, var max] || min < 1 || min > max)
            {
                throw new GameContentException($"地區 {entry.Id} 的推薦等級必須是 [min, max]，且 1 ≤ min ≤ max");
            }
        }

        var areaOfPlace = new Dictionary<int, string>();
        foreach (var area in world.Areas)
        {
            if (area.ExperienceMultiplier is <= 0 or > MaximumAreaExperienceMultiplier)
            {
                throw new GameContentException($"區域 {area.Id} 的 experienceMultiplier 必須大於 0、最多 {MaximumAreaExperienceMultiplier}");
            }

            foreach (var placeId in area.PlaceIds)
            {
                if (!entries.ContainsKey(placeId))
                {
                    throw new GameContentException($"區域 {area.Id} 引用了不存在的地區：{placeId}");
                }

                if (!areaOfPlace.TryAdd(placeId, area.Id))
                {
                    throw new GameContentException($"地區 {placeId} 同時屬於多個區域");
                }
            }
        }

        var orphan = entries.Keys.FirstOrDefault(placeId => !areaOfPlace.ContainsKey(placeId));
        if (orphan != 0)
        {
            throw new GameContentException($"地區 {orphan} 不屬於任何區域");
        }

        if (!entries.TryGetValue(world.StartingPlaceId, out var starting))
        {
            throw new GameContentException($"起始地區不存在：{world.StartingPlaceId}");
        }

        if (starting.SubPlaces.Count > 0 != world.StartingSubPlace.HasValue
            || world.StartingSubPlace is < 1 or > SubPlacesPerPlace)
        {
            throw new GameContentException($"起始地區 {starting.Id} 的子地區設定不符：有子地區才需要，且為 1～{SubPlacesPerPlace}");
        }

        var allPlaces = world.Places
            .Select(entry => new PlaceDefinition(
                entry.Id,
                entry.Name,
                areaOfPlace[entry.Id],
                entry.SubPlaces.Select((name, index) => new SubPlaceDefinition(index + 1, name)).ToList(),
                new LevelRange(entry.Recommended[0], entry.Recommended[1]))
            {
                Drops = entry.Drops?.Select(drop => drop.ToDefinition()).ToList() ?? [],
            })
            .ToList();
        var allAreas = world.Areas
            .Select(area => new AreaDefinition(area.Id, area.Name, area.PlaceIds, area.ExperienceMultiplier ?? 1)
            {
                Published = ContentFileJson.ToPublished(area.Published, area.Id),
                Stars = ToStars(area),
            })
            .ToList();
        return (allAreas, allPlaces, allPlaces.ToDictionary(place => place.Id));
    }

    // 沒寫 stars 的大區只有第 1 星
    private static IReadOnlyList<AreaStar> ToStars(AreaEntry area)
    {
        if (area.Stars is null)
        {
            return [AreaStar.First];
        }

        var stars = area.Stars.Select((star, index) => ToStar($"區域 {area.Id} 第 {index + 1} 星", star)).ToList();
        return AreaStarRules.FindProblem(stars) is { } problem ? throw StarProblem(area.Id, problem) : stars;
    }

    private static AreaStar ToStar(string name, AreaStarEntry entry) => new(
        entry.LevelBonus ?? throw new GameContentException($"{name}的 levelBonus 必須有值"),
        entry.ExperienceMultiplier ?? throw new GameContentException($"{name}的 experienceMultiplier 必須有值"),
        entry.Liberation is { } liberation ? new LiberationMission(liberation.Title ?? "", liberation.Kills ?? [], liberation.Deliver ?? []) : null);

    private static GameContentException StarProblem(string areaId, AreaStarProblem problem) => new($"區域 {areaId} {problem.Description}");

    private static void ValidateDrops(MonsterDefinition monster, Dictionary<string, ItemDefinition> items)
    {
        ValidateMonsterDrops($"怪物 {monster.Id}", monster.Drops, items);
        foreach (var settings in monster.Stars)
        {
            ValidateMonsterDrops($"怪物 {monster.Id} 的 stars（{settings.Star} 星）", settings.Drops, items);
        }
    }

    private static void ValidateMonsterDrops(string owner, IReadOnlyList<DropEntry> drops, Dictionary<string, ItemDefinition> items)
    {
        foreach (var drop in drops)
        {
            if (!items.ContainsKey(drop.ItemId))
            {
                throw new GameContentException($"{owner} 的掉落引用了不存在的道具：{drop.ItemId}");
            }

            if (drop.Topr < 1)
            {
                throw new GameContentException($"{owner} 的掉落 {drop.ItemId} 的 dropRarity 必須至少 1");
            }

            ValidateDropLevels(owner, drop);

            // 地區蛋只從地點掉落取得
            if (items[drop.ItemId].EggPlaceId is not null)
            {
                throw new GameContentException($"{owner} 的掉落不能有地區蛋：{drop.ItemId}");
            }
        }
    }

    private static void ValidateDropLevels(string owner, DropEntry drop)
    {
        if (drop.FindLevelProblem() is { } problem)
        {
            throw new GameContentException($"{owner} 的掉落 {drop.ItemId} 的 {problem.Message}");
        }
    }

    private static void ValidatePlaceDrops(PlaceDefinition place, Dictionary<string, ItemDefinition> items)
    {
        foreach (var drop in place.Drops)
        {
            if (!items.ContainsKey(drop.ItemId))
            {
                throw new GameContentException($"地區 {place.Id} 的掉落引用了不存在的道具：{drop.ItemId}");
            }

            if (drop.Topr < 1)
            {
                throw new GameContentException($"地區 {place.Id} 的掉落 {drop.ItemId} 的 dropRarity 必須至少 1");
            }

            ValidateDropLevels($"地區 {place.Id}", drop);

            if (items[drop.ItemId].EggPlaceId is { } eggPlaceId && eggPlaceId != place.Id)
            {
                throw new GameContentException($"地區 {place.Id} 的掉落只能有自己的地區蛋：{drop.ItemId} 是地點 {eggPlaceId} 的");
            }
        }
    }

    // 遭遇清單：一列是「哪個地點的哪個分區、哪一隻怪、等級最低到最高」；沒有這個檔時是空的
    private static IReadOnlyList<EncounterRow> ReadEncounters(
        string directory, Dictionary<int, PlaceDefinition> places, IReadOnlyList<AreaDefinition> areas, Dictionary<string, MonsterDefinition> monsters)
    {
        var path = Path.Combine(directory, "encounters.json");
        if (!File.Exists(path))
        {
            return [];
        }

        // 全域的列每個大區都遇得到，數值上限用所有大區裡最大的加級與倍率檢查
        IReadOnlyList<AreaDefinition> AreasOf(int placeId) => placeId == MonsterPool.GlobalPlaceId
            ? areas
            : [areas.First(area => area.Id == places[placeId].AreaId)];

        var rows = new List<EncounterRow>();
        var keys = new HashSet<(int PlaceId, int? SubPlace, string MonsterId)>();
        foreach (var entry in Read<EncounterFile>(path).Encounters)
        {
            var row = new EncounterRow(entry.PlaceId, entry.SubPlace, entry.MonsterId, entry.MinimumLevel, entry.MaximumLevel, entry.MinimumStars ?? 1);
            if (row.PlaceId == MonsterPool.GlobalPlaceId)
            {
                if (row.SubPlace is not null)
                {
                    throw new GameContentException($"{row.Description}：全域的列不能寫 subPlace");
                }
            }
            else if (!places.TryGetValue(row.PlaceId, out var place))
            {
                throw new GameContentException($"{row.Description}引用了不存在的地區");
            }
            else if (place.HasSubPlaces && row.SubPlace is null)
            {
                throw new GameContentException($"{row.Description}：地區有分區，subPlace 必填");
            }
            else if (place.HasSubPlaces && (row.SubPlace < 1 || row.SubPlace > place.SubPlaces.Count))
            {
                throw new GameContentException($"{row.Description}：subPlace 必須在 1～{place.SubPlaces.Count}");
            }
            else if (!place.HasSubPlaces && row.SubPlace is not null)
            {
                throw new GameContentException($"{row.Description}：地區沒有分區，不能寫 subPlace");
            }

            if (!monsters.TryGetValue(row.MonsterId, out var monster))
            {
                throw new GameContentException($"{row.Description}引用了不存在的怪物");
            }

            if (row.MinimumLevel < MonsterLevel.MinimumLevel || row.MinimumLevel > row.MaximumLevel || row.MaximumLevel > MonsterLevel.MaximumLevel)
            {
                throw new GameContentException(
                    $"{row.Description}的等級必須是 {MonsterLevel.MinimumLevel} ≤ minimumLevel ≤ maximumLevel ≤ {MonsterLevel.MaximumLevel}");
            }

            if (!keys.Add((row.PlaceId, row.SubPlace, row.MonsterId)))
            {
                throw new GameContentException($"{row.Description}重複");
            }

            var rowAreas = AreasOf(row.PlaceId);
            if (EncounterStarRules.FindProblem(row, rowAreas[0].Stars.Count) is { } starProblem)
            {
                throw new GameContentException($"{row.Description}的 {starProblem}");
            }

            // 最高星加級後的等級也要放得下；經驗不乘與乘大區、星數倍率兩種都要放得下，取大的
            var highestLevel = row.MaximumLevel + rowAreas.Max(area => area.Stars.Max(star => star.LevelBonus));
            var multiplier = MonsterLevel.Multiplier(highestLevel);
            var experienceMultiplier = multiplier * Math.Max(1, rowAreas.Max(area => area.ExperienceMultiplier * area.Stars.Max(star => star.ExperienceMultiplier)));
            foreach (var (field, value) in ScaledValues(monster))
            {
                var factor = field == "experience" ? experienceMultiplier : multiplier;
                if (Math.Round((double)value * factor, MidpointRounding.AwayFromZero) > int.MaxValue)
                {
                    throw new GameContentException($"{row.Description}在 Lv {highestLevel} 的 {field} 超過整數上限");
                }
            }

            rows.Add(row);
        }

        return rows;
    }

    // 會照怪物等級放大的值（以內容檔的欄位名稱點名）；內容沒填的戰鬥值不放大、略過
    private static IEnumerable<(string Field, decimal Value)> ScaledValues(MonsterDefinition monster)
    {
        (string Field, decimal? Value)[] values =
        [
            ("healthPoints", monster.HealthPoints), ("manaPoints", monster.ManaPoints),
            ("physicalDamage", monster.Attack), ("magicDamage", monster.MagicAttack),
            ("physicalArmor", monster.Defense), ("magicArmor", monster.MagicDefense),
            ("strength", monster.Strength), ("intelligence", monster.Intelligence), ("agility", monster.Agility), ("spirit", monster.Spirit),
            ("hit", monster.Hit), ("evasion", monster.Evasion), ("physicalCritical", monster.PhysicalCritical), ("magicCritical", monster.MagicCritical),
            ("physicalCriticalResistance", monster.PhysicalCriticalResistance), ("magicCriticalResistance", monster.MagicCriticalResistance),
            ("magicResistance", monster.MagicResistance), ("statusResistance", monster.StatusResistance),
            ("experience", monster.Experience), ("money", monster.Money),
        ];
        return values.Where(entry => entry.Value is not null).Select(entry => (entry.Field, entry.Value!.Value));
    }

    private static void ValidateMonster(MonsterDefinition monster)
    {
        if (ScaledValues(monster).FirstOrDefault(entry => !MonsterDefinition.HasAllowedDecimals(entry.Value)) is { Field: { } field })
        {
            throw new GameContentException($"怪物 {monster.Id} 的 {field} 最多寫到小數一位");
        }

        // 敏捷是命中公式的分母；NPC 不會進入戰鬥。小數在 Lv 1 四捨五入成 0 也不行
        if (!monster.Npc && (MonsterLevel.Scale(monster.HealthPoints, MonsterLevel.MinimumLevel) <= 0 || MonsterLevel.Scale(monster.Agility, MonsterLevel.MinimumLevel) <= 0))
        {
            throw new GameContentException($"怪物 {monster.Id} 的 healthPoints 與 agility 必須大於 0");
        }

        if (monster.Element is < MinimumElement or > MaximumElement)
        {
            throw new GameContentException($"怪物 {monster.Id} 的 element 必須在 {MinimumElement}～{MaximumElement}");
        }

        if (monster.Stability is < MinimumStability or > MaximumStability)
        {
            throw new GameContentException($"怪物 {monster.Id} 的 stability 必須在 {MinimumStability}～{MaximumStability}");
        }

        if (monster.ArmorPenetration is < 0)
        {
            throw new GameContentException($"怪物 {monster.Id} 的 armorPenetration 不可為負");
        }

        decimal?[] ratings =
        [
            monster.Hit, monster.Evasion, monster.PhysicalCritical, monster.MagicCritical,
            monster.PhysicalCriticalResistance, monster.MagicCriticalResistance, monster.MagicResistance, monster.StatusResistance,
        ];
        if (ratings.Any(rating => rating < 0))
        {
            throw new GameContentException($"怪物 {monster.Id} 的戰鬥值不可為負");
        }

        if (monster.Meet is < 0 or > MaximumMeet)
        {
            throw new GameContentException($"怪物 {monster.Id} 的 encounterRate 必須在 0～{MaximumMeet}");
        }
    }

    private static void ValidateJob(JobDefinition job, Dictionary<string, JobDefinition> jobs)
    {
        if (job.Tier == 1 && job.ParentId is not null)
        {
            throw new GameContentException($"一轉職業 {job.Id} 不能有 parentId");
        }

        if (job.Tier == 2 && job.ParentId is null)
        {
            throw new GameContentException($"二轉職業 {job.Id} 必須有 parentId");
        }

        if (job.ParentId is not null && !jobs.ContainsKey(job.ParentId))
        {
            throw new GameContentException($"職業 {job.Id} 的 parentId 不存在：{job.ParentId}");
        }

        if (ProficiencyRequirement.FindProblem(job.Id, job.ProficiencyLevelCosts, job.ProficiencyRequirements, jobs.ContainsKey) is { } problem)
        {
            throw new GameContentException($"職業 {job.Id} 的 {problem.Field}{problem.Message}");
        }

        var growth = job.Growth;
        StatRange[] ranges = [growth.Strength, growth.Intelligence, growth.Agility, growth.Spirit, growth.MaxHealthPoints, growth.MaxManaPoints];
        if (ranges.Any(range => range.Minimum < 0 || range.Minimum > range.Maximum))
        {
            throw new GameContentException($"職業 {job.Id} 的成長範圍必須 0 ≤ min ≤ max");
        }

    }

    private static void ValidateSkill(SkillDefinition skill)
    {
        if (skill.Levels.Count == 0)
        {
            throw new GameContentException($"技能 {skill.Id} 至少要有一個等級");
        }

        ValidateComposedSkill(skill);
        if ((SkillPartRules.RoleProblem(skill) ?? SkillPartRules.StrikeProblem(skill)) is { } problem)
        {
            throw new GameContentException($"技能 {skill.Id} {problem}");
        }
    }

    // 新格式：每一級的條件與消耗種類、順序與第 1 級相同，效果各級自己設定；常駐（沒有條件）的級數不能有消耗、持續回合與冷卻
    private static void ValidateComposedSkill(SkillDefinition skill)
    {
        static string Kinds(SkillLevel level) => string.Join(",",
            level.Conditions!.Select(condition => condition.Kind.ToString())
                .Concat(["|"]).Concat(level.Costs!.Select(cost => cost.Kind.ToString())));

        var signature = Kinds(skill.Levels[0]);
        foreach (var level in skill.Levels)
        {
            void Require(bool condition, string detail)
            {
                if (!condition)
                {
                    throw new GameContentException($"技能 {skill.Id} 第 {level.Level} 級{detail}");
                }
            }

            Require(level.Money >= 0 && level.Cooldown >= 0, "的 money、cooldown 不可為負");
            // 出手也算一種效果
            Require(level.EffectCount > 0, "至少要有一個效果");
            Require(Kinds(level) == signature, "的條件、消耗種類與順序必須與第 1 級相同");
            // 出手每一筆命中後的效果和這一級的效果用同一套檢查
            var effects = level.Effects.Concat(level.Strikes.SelectMany(strike => strike.OnHit)).ToList();
            var partsProblem = SkillPartRules.LevelPartsProblem(level, skill.Role, skill.Timing);
            Require(partsProblem is null, partsProblem ?? "");
            if (level.Conditions is [])
            {
                // 常駐不會「發動」，效果自己的機率沒有擲的時機
                Require(level.Effects.All(effect => SkillPartRules.EffectChance(effect) is null), "沒有發動條件（常駐），效果不能有機率");
                Require(level.Costs is [] && level.Cooldown == 0 && level.Effects!.All(effect => effect.Rounds == 0),
                    "沒有發動條件（常駐），不能有消耗、冷卻或持續回合");
            }

            foreach (var condition in level.Conditions!)
            {
                Require(condition.Kind switch
                {
                    SkillConditionKind.Chance => condition.Percent is >= 1 and <= 100,
                    SkillConditionKind.HitPointsBelow => condition.Percent is >= 1 and <= 99,
                    SkillConditionKind.SkillPointsBelow => condition.Percent is >= 1 and <= 100,
                    SkillConditionKind.StatAbove => condition.Stat is not (null or SkillScalingBasis.SkillPoints),
                    _ => true,
                }, $"的條件 {condition.Kind} 的數值超出範圍");
            }

            Require(level.Costs!.All(cost => cost.All || cost.PercentOfCurrent is not null || cost.Percent is > 0 and <= 100 || cost.Percent is null && cost.Amount >= 1),
                "的消耗必須至少 1，百分比在 0～100");
            Require(level.Costs!.All(cost => cost.PercentOfCurrent is null or > 0 and <= 100 && cost.Maximum is null or >= 1),
                "的消耗 percentOfCurrent 必須大於 0、至多 100，maximum 至少 1");
            foreach (var effect in effects)
            {
                Require(effect.Rounds >= 0, "的效果 rounds 不可為負");
                var valid = effect switch
                {
                    StatChangeEffect change when SkillPartRules.IsPercentagePoint(change.Stat) && change.Percent is not null => false,
                    // 對手的暴擊傷害只能用點數（規格 skill-effects「Lowering the opponent's critical damage」）
                    StatChangeEffect { Target: SkillTarget.Opponent, Stat: SkillStat.PhysicalCriticalDamage or SkillStat.MagicCriticalDamage } change => change.Amount is not null,
                    StatChangeEffect { Target: SkillTarget.Opponent } change => change.Stat is SkillStat.PhysicalDamage or SkillStat.MagicDamage
                        or SkillStat.PhysicalArmor or SkillStat.MagicArmor or SkillStat.HitRate or SkillStat.SkillActivationChance || SkillPartRules.RatingTargetOf(change.Stat) is not null,
                    MultiHitEffect multiHit => multiHit.Hits >= 2,
                    DamageReductionEffect reduction => reduction.Percent is > 0 and < 100,
                    StunEffect stun => stun.Chance is >= 1 and <= 100,
                    SilenceEffect silence => silence.Chance is >= 1 and <= 100,
                    PercentDamageEffect damage => damage.Percent is > 0 and <= 100,
                    ReduceSkillPointsEffect loss => loss.Amount is null or >= 1 && loss.PercentOfMaximum is null or > 0 and <= 100,
                    ElementAdvantageEffect advantage => advantage.Percent > 0,
                    // 暴擊倍數大於 1，只給照傷害比例回復的效果
                    RestoreEffect { CriticalMultiplier: { } multiplier } restore => multiplier > 1 && restore.PercentOfDamage is not null,
                    _ => true,
                };
                Require(valid, $"的效果 {effect.GetType().Name.Replace("Effect", "")} 的數值不在支援的範圍");
            }
        }
    }

    private static void ValidateWeaponSkill(ItemDefinition item, Dictionary<string, SkillDefinition> skills)
    {
        if (item.WeaponSkill is not { } weaponSkill)
        {
            return;
        }

        if (item.Category != ItemCategory.Weapon)
        {
            throw new GameContentException($"道具 {item.Id} 不是武器，不能附帶技能");
        }

        if (!skills.TryGetValue(weaponSkill.SkillId, out var skill))
        {
            throw new GameContentException($"道具 {item.Id} 的附帶技能 {weaponSkill.SkillId} 不存在");
        }

        if (weaponSkill.Level < 1 || weaponSkill.Level > skill.MaxLevel)
        {
            throw new GameContentException($"道具 {item.Id} 的附帶技能等級 {weaponSkill.Level} 必須在 1～{skill.MaxLevel}");
        }

        if (weaponSkill.Rate is < 1 or > 100)
        {
            throw new GameContentException($"道具 {item.Id} 的附帶技能發動率 {weaponSkill.Rate} 必須在 1～100");
        }
    }

    private static void ValidateItem(ItemDefinition item, Dictionary<string, JobDefinition> jobs)
    {
        void Require([DoesNotReturnIf(false)] bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException(message);
            }
        }

        var id = item.Id;
        Require(item.ShopLevel is >= MinimumShopLevel and <= MaximumShopLevel,
            $"道具 {id} 的 shopLevel 必須在 {MinimumShopLevel}～{MaximumShopLevel}");
        Require(item.Holes is >= 0 and <= MaximumHoles, $"道具 {id} 的 holes 必須在 0～{MaximumHoles}");
        Require(item.RefineMax >= 0, $"道具 {id} 的 refineMax 不可為負");
        Require(item.Price >= 0, $"道具 {id} 的 price 不可為負");
        Require(item.JobId is null || jobs.ContainsKey(item.JobId), $"道具 {id} 引用了不存在的職業：{item.JobId}");

        if (item.IsEquipment)
        {
            Require(RatingValues(item.Bonus).All(value => value >= 0), $"裝備 {id} 的戰鬥值加成不可為負");
            Require(item.Bonus.ArmorPenetration >= 0, $"裝備 {id} 的 armorPenetration 不可為負");
            Require(item.Consumable == ConsumableKind.None && item.SupplyHealthPoints == 0 && item.SupplyManaPoints == 0 && item.Amount == 0
                    && item.Refine is null && item.Stone is null && item.Elixir is null,
                $"裝備 {id} 不能有 consumable、supplyHealthPoints、supplyManaPoints、amount、refine、stone、elixir");
            return;
        }

        Require(item.Requires == EquipmentRequirement.None && item.JobId is null, $"非裝備道具 {id} 不能有能力需求（requires）或 jobId");
        Require(item.Holes == 0, $"非裝備道具 {id} 的 holes 必須為 0");
        Require(item.RefineMax == 0, $"非裝備道具 {id} 的 refineMax 必須為 0");

        if (item.Category == ItemCategory.Consumable)
        {
            Require(item.Consumable != ConsumableKind.None, $"消耗品 {id} 必須指定 consumable");
        }
        else
        {
            Require(item.Consumable == ConsumableKind.None, $"道具 {id} 不是消耗品，consumable 必須為 None");
        }

        var usesAmount = item.Consumable is ConsumableKind.BagExpansion
            or ConsumableKind.StoneBox or ConsumableKind.RefineBox or ConsumableKind.PetEgg
            or ConsumableKind.ExperienceCapsule;
        // 先檢查該種消耗品自己需要的欄位，再檢查用不到的欄位為 0
        if (item.Consumable == ConsumableKind.Supply)
        {
            Require(item.SupplyHealthPoints >= 0 && item.SupplyManaPoints >= 0 && item.SupplyHealthPoints + item.SupplyManaPoints > 0,
                $"補給品 {id} 的 supplyHealthPoints、supplyManaPoints 不可為負，且至少一項大於 0");
        }
        else if (item.Consumable == ConsumableKind.StatPotion)
        {
            Require(Values(item.Bonus).All(value => value >= 0) && item.Bonus != StatBonus.Zero,
                $"能力藥水 {id} 的 bonus 不可為負，且至少一項大於 0");
        }
        else if (usesAmount)
        {
            Require(item.Amount >= 1, $"道具 {id} 的 amount 必須至少 1");
            Require(item.Consumable != ConsumableKind.StoneBox || item.Amount <= MaximumStonesPerBox,
                $"魔石寶箱 {id} 的 amount 必須在 1～{MaximumStonesPerBox}");
        }

        Require(item.Consumable == ConsumableKind.Supply || (item.SupplyHealthPoints == 0 && item.SupplyManaPoints == 0),
            $"道具 {id} 不是補給品，supplyHealthPoints 與 supplyManaPoints 必須為 0");
        Require(usesAmount || item.Amount == 0, $"道具 {id} 的 amount 只用於擴充、寶箱、寵物蛋與經驗膠囊");
        Require(item.Consumable == ConsumableKind.StatPotion || item.Bonus == StatBonus.Zero,
            $"道具 {id} 不能有 bonus（只有能力藥水可以）");

        if (item.Category == ItemCategory.RefineStone)
        {
            Require(item.Refine is not null, $"精鍊石 {id} 必須有 refine");
            ValidateRefineStone(id, item.Refine);
        }
        else
        {
            Require(item.Refine is null, $"道具 {id} 不是精鍊石，不能有 refine");
        }

        if (item.Category == ItemCategory.Stone)
        {
            Require(item.Stone is not null, $"魔石 {id} 必須有 stone");
            ValidateStone(id, item.Stone);
        }
        else
        {
            Require(item.Stone is null, $"道具 {id} 不是魔石，不能有 stone");
        }

        if (item.Consumable == ConsumableKind.PetEgg)
        {
            Require(item.EggPlaceId is not null, $"寵物蛋 {id} 必須有 eggPlaceId");
        }
        else
        {
            Require(item.EggPlaceId is null, $"道具 {id} 不是寵物蛋，不能有 eggPlaceId");
        }

        if (item.Consumable == ConsumableKind.Elixir)
        {
            Require(item.Elixir is not null, $"密藥 {id} 必須有 elixir");
            Require(item.Elixir.Multiplier is >= MinimumElixirMultiplier and <= MaximumElixirMultiplier,
                $"密藥 {id} 的 multiplier 必須在 {MinimumElixirMultiplier:0.00}～{MaximumElixirMultiplier:0.00}");
            // 資料庫欄位是 DECIMAL(4,2)
            Require((decimal)item.Elixir.Multiplier == Math.Round((decimal)item.Elixir.Multiplier, 2),
                $"密藥 {id} 的 multiplier 小數最多兩位：{item.Elixir.Multiplier}");
            Require(item.Elixir.Seconds is >= MinimumElixirSeconds and <= MaximumElixirSeconds,
                $"密藥 {id} 的 seconds 必須在 {MinimumElixirSeconds}～{MaximumElixirSeconds}");
        }
        else
        {
            Require(item.Elixir is null, $"道具 {id} 不是密藥，不能有 elixir");
        }
    }

    // 寵物蛋的地點要存在、遭遇列裡至少一隻可孵的怪（全域清單不算），一個地點至多一顆蛋
    private static void ValidateEggs(
        IReadOnlyList<ItemDefinition> items, Dictionary<int, PlaceDefinition> places, IReadOnlyList<EncounterRow> encounters, Dictionary<string, MonsterDefinition> monsters)
    {
        var egged = new HashSet<int>();
        foreach (var item in items)
        {
            if (item.EggPlaceId is not { } placeId)
            {
                continue;
            }

            if (!places.ContainsKey(placeId))
            {
                throw new GameContentException($"寵物蛋 {item.Id} 的 eggPlaceId {placeId} 不是存在的地點");
            }

            if (!encounters.Any(row => row.PlaceId == placeId && monsters[row.MonsterId].Hatchable))
            {
                throw new GameContentException($"寵物蛋 {item.Id} 的 eggPlaceId {placeId} 沒有可孵的怪");
            }

            if (!egged.Add(placeId))
            {
                throw new GameContentException($"地點 {placeId} 的寵物蛋不只一顆（eggPlaceId）：{item.Id}");
            }
        }
    }

    // 魔石寶箱至少要能開出一顆 boxClass 1 的魔石；精鍊寶盒的 amount 必須是存在的精鍊石等級
    private static void ValidateBoxes(IReadOnlyList<ItemDefinition> items)
    {
        var hasClassOneStone = items.Any(item => item.Stone?.BoxClass == 1);
        var refineLevels = items.Select(item => item.Refine).OfType<RefineStoneSpec>().Select(refine => refine.Level).ToHashSet();
        foreach (var item in items)
        {
            if (item.Consumable == ConsumableKind.StoneBox && !hasClassOneStone)
            {
                throw new GameContentException($"魔石寶箱 {item.Id} 開不出東西：沒有 boxClass 1 的魔石");
            }

            if (item.Consumable == ConsumableKind.RefineBox && !refineLevels.Contains(item.Amount))
            {
                throw new GameContentException($"精鍊寶盒 {item.Id} 的 amount {item.Amount} 不是存在的精鍊石等級");
            }
        }
    }

    private static void ValidateRefineStone(string id, RefineStoneSpec refine)
    {
        if (refine.Level is < 1 or > MaximumRefineLevel)
        {
            throw new GameContentException($"精鍊石 {id} 的 level 必須在 1～{MaximumRefineLevel}");
        }

        if (refine.Kind is < 1 or > MaximumRefineKind)
        {
            throw new GameContentException($"精鍊石 {id} 的 kind 必須在 1～{MaximumRefineKind}");
        }

        StatRange?[] ranges =
        [
            refine.Attack, refine.MagicAttack, refine.Defense, refine.MagicDefense, refine.Strength, refine.Intelligence,
            refine.Agility, refine.Spirit, refine.MaxHealthPoints, refine.ArmorPenetration,
            refine.Hit, refine.Evasion, refine.PhysicalCritical, refine.MagicCritical, refine.PhysicalCriticalResistance, refine.MagicCriticalResistance, refine.MagicResistance, refine.StatusResistance,
        ];
        if (ranges.All(range => range is null))
        {
            throw new GameContentException($"精鍊石 {id} 至少要有一項能力範圍");
        }

        if (ranges.Any(range => range is not null && (range.Minimum < 0 || range.Minimum > range.Maximum)))
        {
            throw new GameContentException($"精鍊石 {id} 的能力範圍必須 0 ≤ min ≤ max");
        }
    }

    private static void ValidateStone(string id, StoneSpec stone)
    {
        if (stone.BoxClass is < 0 or > MaximumBoxClass)
        {
            throw new GameContentException($"魔石 {id} 的 boxClass 必須在 0～{MaximumBoxClass}");
        }

        if (StoneKinds.ErrorOf(stone) is { } kindError)
        {
            throw new GameContentException($"魔石 {id}：{kindError}");
        }

        if (!stone.Random)
        {
            if (stone.Fixed == StatBonus.Zero)
            {
                throw new GameContentException($"固定魔石 {id} 的 fixed 至少一項不為 0");
            }

            if (stone.Min is not null || stone.Max is not null)
            {
                throw new GameContentException($"固定魔石 {id} 不能有 min、max");
            }

            if (RatingValues(stone.Fixed).Any(value => value < 0))
            {
                throw new GameContentException($"固定魔石 {id} 的戰鬥值不可為負");
            }

            if (stone.Fixed.ArmorPenetration < 0)
            {
                throw new GameContentException($"固定魔石 {id} 的 armorPenetration 不可為負");
            }

            return;
        }

        if (stone.Fixed != StatBonus.Zero)
        {
            throw new GameContentException($"隨機魔石 {id} 不能有 fixed");
        }

        if (stone.Min is null || stone.Max is null)
        {
            throw new GameContentException($"隨機魔石 {id} 必須有 min 與 max");
        }

        if (Values(stone.Min).Zip(Values(stone.Max)).Any(pair => pair.First < 0 || pair.First > pair.Second))
        {
            throw new GameContentException($"隨機魔石 {id} 的每項能力必須 0 ≤ min ≤ max");
        }
    }

    private static int[] Values(StatBonus bonus) =>
    [
        bonus.Strength, bonus.Intelligence, bonus.Agility, bonus.Spirit,
        bonus.Attack, bonus.MagicAttack, bonus.Defense, bonus.MagicDefense, bonus.MaxHealthPoints, bonus.ArmorPenetration,
        .. RatingValues(bonus),
    ];

    private static int[] RatingValues(StatBonus bonus) =>
    [
        bonus.Hit, bonus.Evasion, bonus.PhysicalCritical, bonus.MagicCritical,
        bonus.PhysicalCriticalResistance, bonus.MagicCriticalResistance, bonus.MagicResistance, bonus.StatusResistance,
    ];

    // 規格 forge「Refine stone recipes」：材料表推得出每一級的配方
    private static void ValidateRefineStoneCombinations(IReadOnlyList<RefineStoneCombination> combinations, IReadOnlyList<ItemDefinition> items)
    {
        static void Require(bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException(message);
            }
        }

        var stones = items.Select(item => item.Refine).OfType<RefineStoneSpec>().Select(refine => (refine.Kind, refine.Level)).ToHashSet();
        var resultKinds = new HashSet<int>();
        foreach (var (resultKind, materialKinds) in combinations)
        {
            var name = $"recipes.json 的 refineStoneCombinations 種類 {resultKind}";
            var levels = stones.Where(stone => stone.Kind == resultKind).Select(stone => stone.Level).Order().ToList();
            Require(levels.Count > 0, $"{name} 沒有精鍊石");
            Require(resultKinds.Add(resultKind), $"{name} 重複");
            Require(
                materialKinds.Count is >= StoneRecipes.MinimumMaterialKinds and <= StoneRecipes.MaximumMaterialKinds,
                $"{name} 的 materialKinds 必須有 {StoneRecipes.MinimumMaterialKinds}～{StoneRecipes.MaximumMaterialKinds} 種");
            Require(materialKinds.Distinct().Count() == materialKinds.Count, $"{name} 的 materialKinds 重複");
            Require(!materialKinds.Contains(resultKind), $"{name} 的 materialKinds 不能有自己");
            foreach (var level in levels)
            {
                foreach (var kind in materialKinds)
                {
                    Require(stones.Contains((kind, level)), $"{name} 的材料種類 {kind} 沒有等級 {level} 的精鍊石");
                }
            }
        }
    }

    private static void ValidateRecipe(Recipe recipe, Dictionary<string, ItemDefinition> items)
    {
        if (recipe.Id.StartsWith(StoneRecipes.MergeIdPrefix, StringComparison.Ordinal)
            || recipe.Id.StartsWith(StoneRecipes.CombinationIdPrefix, StringComparison.Ordinal))
        {
            throw new GameContentException(
                $"配方 {recipe.Id} 的 id 不能以 {StoneRecipes.MergeIdPrefix} 或 {StoneRecipes.CombinationIdPrefix} 開頭（保留給精鍊石配方）");
        }

        if (!items.ContainsKey(recipe.ResultItemId))
        {
            throw new GameContentException($"配方 {recipe.Id} 的成品不存在：{recipe.ResultItemId}");
        }

        if (recipe.ResultQuantity < 1)
        {
            throw new GameContentException($"配方 {recipe.Id} 的 resultQuantity 必須至少 1");
        }

        if (recipe.SuccessRate is < 1 or > 100)
        {
            throw new GameContentException($"配方 {recipe.Id} 的 successRate 必須在 1～100");
        }

        if (recipe.Materials.Count == 0)
        {
            throw new GameContentException($"配方 {recipe.Id} 的 materials 至少要有一項");
        }

        foreach (var (itemId, quantity) in recipe.Materials)
        {
            if (!items.ContainsKey(itemId))
            {
                throw new GameContentException($"配方 {recipe.Id} 的材料不存在：{itemId}");
            }

            if (quantity < 1)
            {
                throw new GameContentException($"配方 {recipe.Id} 的材料 {itemId} 的 quantity 必須至少 1");
            }
        }
    }

    private static void ValidateMission(
        MissionDefinition mission,
        Dictionary<string, MissionDefinition> missions,
        Dictionary<string, MonsterDefinition> monsters,
        Dictionary<string, ItemDefinition> items,
        Dictionary<string, SkillDefinition> skills,
        Dictionary<string, JobDefinition> jobs,
        Dictionary<int, PlaceDefinition> places,
        ILookup<string, int> monsterPlaces)
    {
        var id = mission.Id;

        void Require([DoesNotReturnIf(false)] bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException($"任務 {id} {message}");
            }
        }

        Require(!string.IsNullOrWhiteSpace(mission.Giver), "的 giver 不可為空");
        Require(!string.IsNullOrWhiteSpace(mission.Title), "的 title 不可為空");
        Require(mission.Level >= 1, "的 level 必須至少 1");

        var requirements = mission.Requirements;
        Require(requirements.JobId is null || jobs.ContainsKey(requirements.JobId), $"引用了不存在的職業：{requirements.JobId}");
        Require(requirements.Sex is null or 1 or 2, "的 sex 必須是 1 或 2");
        Require(requirements.Birth is null || requirements.Birth is >= 1 and <= MaximumBirth, $"的 birth 必須在 1～{MaximumBirth}");
        (string Field, string? TargetId)[] references =
            [("prerequisiteId", requirements.PrerequisiteId), ("conflictsWith", requirements.ConflictsWith)];
        foreach (var (field, targetId) in references)
        {
            if (targetId is null)
            {
                continue;
            }

            Require(targetId != id, $"的 {field} 不能是自己");
            Require(missions.TryGetValue(targetId, out var target), $"的 {field} 引用了不存在的任務：{targetId}");
            Require(!target.Daily, $"的 {field} 不能是每日任務：{targetId}");
        }

        MonsterDefinition RequireKill(KillTarget kill)
        {
            Require(monsters.TryGetValue(kill.MonsterId, out var monster), $"引用了不存在的怪物：{kill.MonsterId}");
            Require(kill.Count >= 1, $"的擊殺目標 {kill.MonsterId} 的 count 必須至少 1");
            return monster;
        }

        void RequireQuantities(string field, IReadOnlyList<ItemQuantity> entries)
        {
            foreach (var (itemId, quantity) in entries)
            {
                Require(items.ContainsKey(itemId), $"的 {field} 引用了不存在的道具：{itemId}");
                Require(quantity is >= 1 and <= MaximumMissionQuantity,
                    $"的 {field} {itemId} 的 quantity 必須在 1～{MaximumMissionQuantity}");
            }

            Require(entries.Select(entry => entry.ItemId).Distinct().Count() == entries.Count, $"的 {field} 道具重複");
        }

        void RequireReward(string field, MissionReward reward)
        {
            Require(reward.Money >= 0, $"的 {field} money 不可為負");
            RequireQuantities($"{field} items", reward.Items);
            if (reward.Skill is { } skillReward)
            {
                // 已學的技能不分職業都能裝能升，獎勵不必是 requirements.jobId 的職業教的技能
                Require(skills.ContainsKey(skillReward.SkillId), $"的 {field} 引用了不存在的技能：{skillReward.SkillId}");
                Require(skillReward.Level == 1, $"的技能獎勵 {skillReward.SkillId} 的 level 必須為 1");
            }

            if (reward.Pet is { } pet)
            {
                RequirePetSpecies($"{field} pet", pet.MonsterId);
                Require(pet.Level is >= PetRules.MinimumLevel and <= PetRules.MaximumLevel,
                    $"的 {field} 寵物 {pet.MonsterId} 的 level 必須在 {PetRules.MinimumLevel}～{PetRules.MaximumLevel}");
            }
        }

        // 寵物物種：存在、不是任務怪
        void RequirePetSpecies(string field, string monsterId)
        {
            Require(monsters.TryGetValue(monsterId, out var monster), $"的 {field} 引用了不存在的怪物：{monsterId}");
            Require(monster.MissionId is null, $"的 {field} 寵物不能是任務怪：{monsterId}");
        }

        if (mission.Daily)
        {
            Require(mission.PlaceId is null, "是每日任務，placeId 必須為 null");
            Require(mission.Kills.Count == 0 && mission.Deliver.Count == 0 && mission.DeliverPet is null, "是每日任務，不能有 kills、deliver 或 deliverPet");
            Require(mission.RequiredSkill is null, "是每日任務，不能有 requiredSkill");
            Require(requirements.PrerequisiteId is null && requirements.ConflictsWith is null,
                "是每日任務，不能有 prerequisiteId 或 conflictsWith");
            Require(mission.Rewards is { Money: 0, Items.Count: 0, Skill: null, Pet: null },
                "是每日任務，rewards 必須為空（改用 dailyRewards）");
            Require(mission.DailyKills.Count > 0 ^ mission.DailyPets.Count > 0, "是每日任務，dailyKills 與 dailyPets 必須恰好一個非空");
            Require(mission.DailyRewards.Count >= 1, "是每日任務，dailyRewards 至少要有一項");
            foreach (var species in mission.DailyPets)
            {
                RequirePetSpecies("dailyPets", species);
            }

            Require(mission.DailyPets.Distinct().Count() == mission.DailyPets.Count, "的 dailyPets 物種重複");
            foreach (var kill in mission.DailyKills)
            {
                var monster = RequireKill(kill);
                Require(monster.MissionId is null, $"的 dailyKills 不能用任務怪：{kill.MonsterId}");
                Require(monsterPlaces[kill.MonsterId].Any(), $"的 dailyKills 怪物沒有遭遇列：{kill.MonsterId}");
            }

            foreach (var reward in mission.DailyRewards)
            {
                RequireReward("dailyRewards", reward);
            }

            return;
        }

        if (mission.PlaceId is not { } placeId || !places.TryGetValue(placeId, out var place))
        {
            throw new GameContentException($"任務 {id} 的 placeId 必須是存在的地區：{mission.PlaceId?.ToString() ?? "null"}");
        }

        Require(mission.Kills.Count > 0 || mission.Deliver.Count > 0 || mission.DeliverPet is not null, "至少要有擊殺目標（kills）、交付道具（deliver）或交付寵物（deliverPet）");
        Require(mission.DailyKills.Count == 0, "不是每日任務，不能有 dailyKills");
        Require(mission.DailyPets.Count == 0, "不是每日任務，不能有 dailyPets");
        Require(mission.DailyRewards.Count == 0, "不是每日任務，不能有 dailyRewards");
        Require(mission.Kills.Select(kill => kill.MonsterId).Distinct().Count() == mission.Kills.Count, "的 kills 怪物重複");
        foreach (var fixedKill in mission.Kills)
        {
            var monster = RequireKill(fixedKill);
            Require(monsterPlaces[fixedKill.MonsterId].Contains(place.Id), $"的擊殺目標 {fixedKill.MonsterId} 不在地區 {place.Id}");
            Require(monster.MissionId is null || monster.MissionId == id,
                $"的擊殺目標 {fixedKill.MonsterId} 是任務 {monster.MissionId} 的任務怪");
        }

        if (mission.DeliverPet is { } deliverPet)
        {
            Require(monsters.TryGetValue(deliverPet, out var species), $"的 deliverPet 引用了不存在的怪物：{deliverPet}");
            Require(species.MissionId is null || species.MissionId == id, $"的 deliverPet {deliverPet} 是任務 {species.MissionId} 的任務怪");
            Require(!species.Npc, $"的 deliverPet {deliverPet} 是 NPC");
        }

        if (mission.RequiredSkill is { } requiredSkill)
        {
            Require(skills.TryGetValue(requiredSkill.SkillId, out var skill), $"的 requiredSkill 引用了不存在的技能：{requiredSkill.SkillId}");
            Require(requiredSkill.Level >= 1 && requiredSkill.Level <= skill.MaxLevel,
                $"的 requiredSkill {requiredSkill.SkillId} 的 level 必須在 1～{skill.MaxLevel}");
        }

        RequireQuantities("deliver", mission.Deliver);
        RequireReward("rewards", mission.Rewards);
    }

    // 每個任務至多一個前置，沿著前置走回到走過的任務就是循環
    private static bool HasPrerequisiteCycle(MissionDefinition mission, Dictionary<string, MissionDefinition> missions)
    {
        var visited = new HashSet<string> { mission.Id };
        var current = mission;
        while (current.Requirements.PrerequisiteId is { } prerequisiteId)
        {
            if (!visited.Add(prerequisiteId))
            {
                return true;
            }

            current = missions[prerequisiteId];
        }

        return false;
    }

    private static void ValidateMissionMonster(
        MonsterDefinition monster, Dictionary<string, MissionDefinition> missions, ILookup<string, int> monsterPlaces)
    {
        if (monster.Npc && (monster.MissionId is null || monster.Drops.Count > 0 || monster.Skills.Count > 0))
        {
            throw new GameContentException($"NPC {monster.Id} 必須有 missionId，且不能有掉落與技能");
        }

        if (monster.MissionId is not { } missionId)
        {
            return;
        }

        if (monsterPlaces[monster.Id].Contains(MonsterPool.GlobalPlaceId))
        {
            throw new GameContentException($"怪物 {monster.Id} 是全域怪，不能是任務怪（missionId {missionId}）");
        }

        if (!missions.TryGetValue(missionId, out var mission) || mission.Daily)
        {
            throw new GameContentException($"怪物 {monster.Id} 的 missionId {missionId} 必須指向一般任務");
        }

        if (monster.Npc && mission.Kills.All(kill => kill.MonsterId != monster.Id))
        {
            throw new GameContentException($"NPC {monster.Id} 必須是任務 {missionId} 的擊殺目標");
        }
    }

    private static void ValidateCompanionId(string kind, string id)
    {
        if (string.IsNullOrWhiteSpace(id))
        {
            throw new GameContentException($"{kind} id 不可為空");
        }

        if (id.Length > MaximumCompanionIdLength)
        {
            throw new GameContentException($"{kind} id 長度不可超過 {MaximumCompanionIdLength}：{id}");
        }
    }

    private static void ValidateMercenary(MercenaryDefinition mercenary)
    {
        void Require([DoesNotReturnIf(false)] bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException($"傭兵 {mercenary.Id} {message}");
            }
        }

        Require(!string.IsNullOrWhiteSpace(mercenary.Name) && mercenary.Name.Length <= MaximumMercenaryNameLength,
            $"的 name 必須是 1～{MaximumMercenaryNameLength} 字");
        Require(mercenary.Price is null or >= 1, "的 price 必須是 null（只能在勳章所兌換）或至少 1");
        Require(mercenary.Fights >= 1, "的 fights 必須至少 1");
        (string Field, int Value)[] percents =
        [
            ("moneyPercent", mercenary.MoneyPercent), ("dropPercent", mercenary.DropPercent), ("experiencePercent", mercenary.ExperiencePercent),
        ];
        foreach (var (field, value) in percents)
        {
            Require(value is >= 1 and <= MaximumPercent, $"的 {field} 必須在 1～{MaximumPercent}");
        }

        Require(mercenary.DeathCost >= 1, "的 deathCost 必須至少 1");
    }

    private static void ValidateExchange(
        HonourExchange exchange, Dictionary<string, ItemDefinition> items, Dictionary<string, MercenaryDefinition> mercenaries)
    {
        void Require([DoesNotReturnIf(false)] bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException($"勳章所兌換 {exchange.Id} {message}");
            }
        }

        Require(exchange.ItemId is null != exchange.MercenaryId is null, "的 itemId 與 mercenaryId 必須恰好一個");
        if (exchange.ItemId is { } itemId)
        {
            Require(items.ContainsKey(itemId), $"引用了不存在的道具：{itemId}");
            Require(exchange.Quantity is >= 1 and <= MaximumExchangeQuantity, $"的 quantity 必須在 1～{MaximumExchangeQuantity}");
        }
        else if (exchange.MercenaryId is { } mercenaryId)
        {
            Require(mercenaries.ContainsKey(mercenaryId), $"引用了不存在的傭兵：{mercenaryId}");
            Require(exchange.Quantity == 1, "兌換傭兵，quantity 必須為 1");
        }

        Require(exchange.Cost.Count >= 1, "的 cost 至少要有一項");
        foreach (var (costItemId, quantity) in exchange.Cost)
        {
            Require(items.TryGetValue(costItemId, out var costItem), $"的 cost 引用了不存在的道具：{costItemId}");
            Require(costItem.Category == ItemCategory.Medal, $"的 cost {costItemId} 必須是勳章");
            Require(quantity is >= 1 and <= MaximumExchangeQuantity,
                $"的 cost {costItemId} 的 quantity 必須在 1～{MaximumExchangeQuantity}");
        }

        Require(exchange.Cost.Select(cost => cost.ItemId).Distinct().Count() == exchange.Cost.Count, "的 cost 道具重複");
    }

    private static MercenaryDefinition ToMercenaryDefinition(MercenaryEntry entry) =>
        new(entry.Id ?? "", entry.Name ?? "", entry.Price, entry.Fights, entry.MoneyPercent, entry.DropPercent, entry.ExperiencePercent,
            entry.DeathCost);

    private static InnDefinition ToInn(InnFile file)
    {
        void Require([DoesNotReturnIf(false)] bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException($"旅館 {message}");
            }
        }

        Require(file.Seconds is >= MinimumElixirSeconds and <= MaximumElixirSeconds,
            $"的 seconds 必須在 {MinimumElixirSeconds}～{MaximumElixirSeconds}");
        Require(file.PricePerLevel >= 1, "的 pricePerLevel 必須至少 1");
        Require(file.Rooms is { Count: > 0 }, "的 rooms 不可為空");

        var ids = new HashSet<string>();
        var rooms = new List<InnRoom>();
        foreach (var entry in file.Rooms)
        {
            var id = entry.Id ?? "";
            Require(id.Length > 0, "的房型必須有 id");
            Require(ids.Add(id), $"房型 id 重複：{id}");
            Require(!string.IsNullOrWhiteSpace(entry.Name), $"房型 {id} 必須有 name");
            Require(TryParseBuffKind(entry.Kind, out var kind),
                $"房型 {id} 的 kind 無法辨識：{entry.Kind}");
            Require(entry.Multiplier is >= MinimumElixirMultiplier and <= MaximumElixirMultiplier,
                $"房型 {id} 的 multiplier 必須在 {MinimumElixirMultiplier:0.00}～{MaximumElixirMultiplier:0.00}");
            Require((decimal)entry.Multiplier == Math.Round((decimal)entry.Multiplier, 2),
                $"房型 {id} 的 multiplier 小數最多兩位：{entry.Multiplier}");
            Require(entry.PriceRate >= 1, $"房型 {id} 的 priceRate 必須至少 1");

            rooms.Add(new InnRoom(id, entry.Name!, kind, entry.Multiplier, entry.PriceRate));
        }

        return new InnDefinition(rooms, file.Seconds, file.PricePerLevel);
    }

    private static HonourExchange ToHonourExchange(ExchangeEntry entry) =>
        new(entry.Id ?? "", entry.ItemId, entry.MercenaryId, entry.Quantity, entry.Cost ?? []);

    // 已移除的能力鍵：內容檔還寫著就讀取失敗，免得那項數值默默消失
    private static readonly HashSet<string> RemovedStatKeys = new(StringComparer.OrdinalIgnoreCase) { "life", "vit", "be", "au" };

    private static void RejectRemovedStatKeys(string owner, params StatKeysEntry?[] entries)
    {
        var removed = entries
            .SelectMany(entry => entry?.UnknownKeys?.Keys ?? Enumerable.Empty<string>())
            .Where(RemovedStatKeys.Contains)
            .Distinct(StringComparer.OrdinalIgnoreCase)
            .ToList();
        if (removed.Count > 0)
        {
            throw new GameContentException($"{owner} 用了已移除的能力鍵：{string.Join("、", removed)}");
        }
    }

    // 漏寫 placeId 不能默默變成全域怪：全域怪必須明寫 0
    private static MonsterDefinition ToMonsterDefinition(JsonElement element)
    {
        var entry = element.Deserialize<MonsterEntry>(SerializerOptions) ?? throw new GameContentException("怪物不可為 null");
        // 怪物只有 Lv 1 的數值，在哪裡、幾級遇到改寫在 encounters.json
        foreach (var removed in RemovedMonsterFields)
        {
            if (element.TryGetProperty(removed, out _))
            {
                throw new GameContentException($"怪物 {entry.Id} 還有已移除的欄位「{removed}」，在哪裡、幾級遇到改寫在 encounters.json");
            }
        }

        if (entry.Experience is not { } experience)
        {
            throw new GameContentException($"怪物 {entry.Id} 必須寫明 experience");
        }

        if (experience < 0)
        {
            throw new GameContentException($"怪物 {entry.Id} 的 experience 必須至少 0");
        }

        if (entry.Money is not { } money)
        {
            throw new GameContentException($"怪物 {entry.Id} 必須寫明 money");
        }

        if (money < 0)
        {
            throw new GameContentException($"怪物 {entry.Id} 的 money 必須至少 0");
        }

        RejectRemovedStatKeys($"怪物 {entry.Id}", entry);

        var rarity = ContentFileJson.ToRarity(entry.Rarity, entry.Id);

        if (entry.MissionId is not null && entry.Hatchable == true)
        {
            throw new GameContentException($"怪物 {entry.Id} 是任務 {entry.MissionId} 的怪物，hatchable 不能是 true");
        }

        return new MonsterDefinition(
            entry.Id,
            entry.Name,
            entry.HealthPoints,
            entry.ManaPoints,
            entry.PhysicalDamage,
            entry.MagicDamage,
            entry.PhysicalArmor,
            entry.MagicArmor,
            entry.Agility,
            entry.Spirit,
            entry.Element,
            entry.EncounterRate,
            entry.Drops?.Select(drop => drop.ToDefinition()).ToList(),
            entry.MissionId,
            entry.Strength,
            entry.Intelligence)
        {
            Experience = experience,
            Money = money,
            Npc = entry.Npc,
            NpcMessage = entry.NpcMessage,
            Hit = entry.Hit,
            Evasion = entry.Evasion,
            Stability = entry.Stability,
            ArmorPenetration = entry.ArmorPenetration,
            PhysicalCritical = entry.PhysicalCritical,
            MagicCritical = entry.MagicCritical,
            PhysicalCriticalResistance = entry.PhysicalCriticalResistance,
            MagicCriticalResistance = entry.MagicCriticalResistance,
            MagicResistance = entry.MagicResistance,
            StatusResistance = entry.StatusResistance,
            StatedRarity = rarity,
            StatedHatchable = entry.Hatchable,
            Stars = ToStarSettings(entry),
        };
    }

    private static IReadOnlyList<MonsterStarSettings> ToStarSettings(MonsterEntry entry)
    {
        // 載入後空清單跟沒寫分不出來，所以在這裡擋
        if (entry.Npc && entry.Stars is not null)
        {
            throw new GameContentException($"NPC {entry.Id} 不能有 stars");
        }

        var settings = (entry.Stars ?? [])
            .Select((star, index) => new MonsterStarSettings(
                star.Star ?? throw new GameContentException($"怪物 {entry.Id} 的 stars 第 {index + 1} 筆必須寫明 star"),
                star.Drops?.Select(drop => drop.ToDefinition()).ToList() ?? throw new GameContentException($"怪物 {entry.Id} 的 stars 第 {index + 1} 筆必須寫明 drops")))
            .ToList();
        return MonsterStarSettings.FindStarProblem([.. settings.Select(star => star.Star)]) is var (at, message)
            ? throw new GameContentException($"怪物 {entry.Id} 的 stars 第 {at + 1} 筆的 {message}")
            : settings;
    }

    // 巢狀物件裡漏寫的必填字串在這裡擋下，之後的驗證才不會拿 null 去查表（ArgumentNullException）
    private static MissionDefinition ToMissionDefinition(MissionEntry entry)
    {
        var id = entry.Id ?? "";

        void Require(string? value, string field)
        {
            if (value is null)
            {
                throw new GameContentException($"任務 {id} 的 {field} 不可省略");
            }
        }

        void RequireItems(IReadOnlyList<ItemQuantity>? items, string field)
        {
            foreach (var item in items ?? [])
            {
                Require(item.ItemId, $"{field} 的 itemId");
            }
        }

        MissionReward ToReward(RewardEntry? reward, string field)
        {
            if (reward is null)
            {
                return new MissionReward(0, []);
            }

            RequireItems(reward.Items, $"{field} items");
            if (reward.Skill is { } skill)
            {
                Require(skill.SkillId, $"{field} skill 的 skillId");
            }

            if (reward.Pet is { } pet)
            {
                Require(pet.MonsterId, $"{field} pet 的 monsterId");
            }

            return new MissionReward(reward.Money, reward.Items ?? [], reward.Skill, reward.Pet);
        }

        foreach (var kill in entry.Kills ?? [])
        {
            Require(kill.MonsterId, "kills 的 monsterId");
        }

        RequireItems(entry.Deliver, "deliver");
        foreach (var dailyKill in entry.DailyKills ?? [])
        {
            Require(dailyKill.MonsterId, "dailyKills 的 monsterId");
        }

        foreach (var species in entry.DailyPets ?? [])
        {
            Require(species, "dailyPets 的怪物 id");
        }

        return new MissionDefinition(
            entry.Id ?? "",
            entry.Giver ?? "",
            entry.Title ?? "",
            entry.Description ?? "",
            entry.CompletionMessage ?? "",
            entry.Level,
            entry.PlaceId,
            entry.Daily,
            entry.Kills ?? [],
            entry.Deliver ?? [],
            entry.Requirements ?? new MissionRequirements(),
            ToReward(entry.Rewards, "rewards"),
            entry.DailyKills ?? [],
            (entry.DailyRewards ?? []).Select(reward => ToReward(reward, "dailyRewards")).ToList(),
            entry.DailyPets ?? []) { DeliverPet = entry.DeliverPet, RequiredSkill = entry.RequiredSkill };
    }

    private static SkillDefinition ToSkillDefinition(SkillEntry entry)
    {
        T ParseEnum<T>(string value, string field) where T : struct, Enum =>
            Enum.TryParse<T>(value, ignoreCase: true, out var parsed) && Enum.IsDefined(parsed)
                ? parsed
                : throw new GameContentException($"技能 {entry.Id} 的 {field} 無法辨識：{value}");

        if (entry.MaxLevel is not { } maxLevel || maxLevel < 1 || entry.Levels.Count != maxLevel
            || entry.Levels.Select(level => level.Level).Where((value, index) => value != index + 1).Any())
        {
            throw new GameContentException($"技能 {entry.Id} 的 maxLevel 必須至少 1，且等級剛好是 1～maxLevel 各一級");
        }

        var levels = entry.Levels.Select(level =>
        {
            if (level.Effects is null || level.Conditions is null || level.Costs is null)
            {
                throw new GameContentException($"技能 {entry.Id} 第 {level.Level} 級必須有 conditions、costs、effects");
            }

            // 單筆的 strike 已改成 strikes 清單；寫錯鍵不能被默默忽略
            if (level.Strike is not null)
            {
                throw new GameContentException($"技能 {entry.Id} 第 {level.Level} 級的出手設定要寫成 strikes 清單，不能寫 strike");
            }

            IReadOnlyList<SkillStrike> strikes = [.. (level.Strikes ?? []).Select(strike => ToSkillStrike(entry.Id, level.Level, strike))];
            if (level.Strikes is not null && SkillPartRules.StrikeListProblem(level.Level, strikes) is { } problem)
            {
                throw new GameContentException($"技能 {entry.Id} {problem}");
            }

            var reader = new SkillPartsReader(entry.Id, level.Level);
            return new SkillLevel(level.Level, level.Money, level.Cooldown,
                [.. level.Conditions.Select(reader.Condition)], [.. level.Costs.Select(reader.Cost)], [.. level.Effects.Select(reader.Effect)])
            {
                Strikes = strikes,
                StrikeDelayRounds = level.StrikeDelayRounds,
            };
        });

        return new SkillDefinition(
            entry.Id, entry.Name, ParseEnum<SkillType>(entry.SlotType ?? "", "slotType"), ParseEnum<SkillTiming>(entry.Timing, "timing"), entry.Description, [.. levels])
        {
            Icon = entry.Icon,
            Prerequisite = entry.Prerequisite is { } prerequisite ? new SkillPrerequisite(prerequisite.SkillId, prerequisite.Level) : null,
            // 還沒寫 role 的內容先當輔助
            Role = ParseEnum<SkillRole>(entry.Role ?? throw new GameContentException($"技能 {entry.Id} 缺少 role"), "role"),
        };
    }

    // 名稱只認列舉的名稱（不認數字字串）；數值範圍與組合的規則在 SkillPartRules.StrikeProblem
    private static SkillStrike ToSkillStrike(string skillId, int level, StrikeEntry? strike)
    {
        GameContentException Problem(string message) => new($"技能 {skillId} 第 {level} 級的出手設定（strikes）{message}");

        if (strike is null)
        {
            throw Problem("不能有 null");
        }

        if (strike.UnknownKeys is { Count: > 0 } unknownKeys)
        {
            throw Problem($"有不認得的鍵：{string.Join("、", unknownKeys.Keys)}");
        }

        T Name<T>(string? value, string field) where T : struct, Enum =>
            ContentFileJson.TryToEnum<T>(value, out var parsed)
                ? parsed
                : throw Problem($"的 {field} 必須是 {string.Join("、", Enum.GetNames<T>())}：{value}");

        // 沒寫 hits 是 1
        var hits = strike.Hits ?? 1;
        if (hits != Math.Truncate(hits) || Math.Abs(hits) > int.MaxValue)
        {
            throw Problem($"的 hits 必須是整數：{strike.Hits}");
        }

        StrikeModifier ToModifier(StrikeModifierEntry? modifier)
        {
            if (modifier is null)
            {
                throw Problem("的 modifiers 不能有 null");
            }

            if (modifier.UnknownKeys is { Count: > 0 } unknownModifierKeys)
            {
                throw Problem($"的 modifiers 有不認得的鍵：{string.Join("、", unknownModifierKeys.Keys)}");
            }

            if (modifier.Chance is { } chance && (chance != Math.Truncate(chance) || Math.Abs(chance) > int.MaxValue))
            {
                throw Problem($"的 modifiers 的 chance 必須是整數：{chance}");
            }

            return new StrikeModifier(Name<StrikeModifierKind>(modifier.Kind, "modifiers 的 kind"), modifier.Percent, modifier.Amount, (int?)modifier.Chance)
            {
                OpponentHitPointsBelow = modifier.OpponentHitPointsBelow,
                OpponentHitPointsShareAboveOwn = modifier.OpponentHitPointsShareAboveOwn,
            };
        }

        return new SkillStrike(
            Name<StrikeSource>(strike.Source, "source"),
            strike.Percent,
            (int)hits,
            strike.DamageType is null ? null : Name<DamageType>(strike.DamageType, "damageType"),
            strike.JudgedAs is null ? null : Name<AttackKind>(strike.JudgedAs, "judgedAs"))
        {
            PhysicalPercent = strike.PhysicalPercent,
            MagicPercent = strike.MagicPercent,
            When = strike.When is null ? null : Name<StrikeWhen>(strike.When, "when"),
            // 沒寫是 Undefined；寫成 null 是 Null，要拒絕（JsonElement? 會把 null 讀成沒寫）
            CountsAsNormalAttack = strike.CountsAsNormalAttack.ValueKind switch
            {
                JsonValueKind.Undefined or JsonValueKind.False => false,
                JsonValueKind.True => true,
                _ => throw Problem($"的 countsAsNormalAttack 必須是 true 或 false：{strike.CountsAsNormalAttack.GetRawText()}"),
            },
            Modifiers = [.. (strike.Modifiers ?? []).Select(ToModifier)],
            // 用讀 effects 的同一段程式；能不能放在 onHit 由 SkillPartRules 檢查
            OnHit = [.. (strike.OnHit ?? []).Select(element => element.ValueKind == JsonValueKind.Null
                ? throw Problem("的 onHit 不能有 null")
                : new SkillPartsReader(skillId, level).Effect(element))],
        };
    }

    // 成長在內容檔裡寫成 [min, max]
    private static JobDefinition ToJobDefinition(JobEntry entry)
    {
        BaseStat ToBaseStat(string code) => BaseStatsByCode.TryGetValue(code, out var stat)
            ? stat
            : throw new GameContentException($"職業 {entry.Id} 的能力需求引用了不存在的能力值：{code}");

        StatRange ToRange(int[]? range) => range is [var min, var max]
            ? new StatRange(min, max)
            : throw new GameContentException($"職業 {entry.Id} 的成長範圍必須是 [min, max]");

        var growth = entry.Growth;
        RejectRemovedStatKeys($"職業 {entry.Id}", growth);
        var mainStat = entry.MainStat is { } mainCode && BaseStatsByCode.TryGetValue(mainCode, out var main)
            ? main
            : throw new GameContentException($"職業 {entry.Id} 的主能力必須是能力值代碼：{entry.MainStat}");
        if (entry.Tier == 1 && entry.Start is not { HealthPoints: not null, ManaPoints: not null })
        {
            throw new GameContentException($"初階職業 {entry.Id} 必須有起始 HP、SP（start）");
        }

        return new JobDefinition(
            entry.Id,
            entry.Name,
            entry.Tier,
            entry.ParentId,
            entry.StatRequirements.Select(requirement => new StatRequirement(ToBaseStat(requirement.Stat), requirement.Minimum)).ToList(),
            mainStat,
            new JobGrowth(
                ToRange(growth.Strength),
                ToRange(growth.Intelligence),
                ToRange(growth.Agility),
                ToRange(growth.Spirit),
                ToRange(growth.HealthPoints),
                ToRange(growth.ManaPoints)),
            entry.Start is { HealthPoints: { } health, ManaPoints: { } mana } ? new JobStartingValues(health, mana) : null,
            ToJobDamage(entry.Id, entry.Damage))
        {
            Bonuses = ToJobBonuses(entry.Id, entry.Bonuses ?? []),
            ProficiencyLevelBonuses = ToLevelBonuses(
                entry.Id, entry.ProficiencyLevelBonuses ?? throw new GameContentException($"職業 {entry.Id} 必須有 proficiencyLevelBonuses")),
            MasterySkillId = entry.MasterySkillId,
            CombatWeights = ToCombatWeights(entry.Id, entry.CombatWeights),
            CriticalDamage = ToCriticalDamage(entry.Id, entry.CriticalDamage),
            ProficiencyLevelCosts = entry.ProficiencyLevelCosts ?? throw new GameContentException($"職業 {entry.Id} 必須有 proficiencyLevelCosts"),
            ProficiencyRequirements = entry.ProficiencyRequirements?.Select(requirement => new ProficiencyRequirement(requirement.JobId, requirement.Level)).ToList()
                ?? throw new GameContentException($"職業 {entry.Id} 必須有 proficiencyRequirements"),
        };
    }

    // 錯誤訊息指出職業與第幾筆（從 1 數）；規則在 JobBonus.FindProblem 與 JobLevelBonus.FindProblem
    private static IReadOnlyList<JobBonus> ToJobBonuses(string jobId, IReadOnlyList<JobBonusEntry> entries)
    {
        var label = $"職業 {jobId} 的補正";
        var bonuses = entries.Select((entry, index) => ToJobBonus($"{label}第 {index + 1} 筆", entry.Target, entry.Kind, entry.Value)).ToList();
        ThrowIfProblem(label, JobBonus.FindProblem(bonuses));
        return bonuses;
    }

    private static IReadOnlyList<JobLevelBonus> ToLevelBonuses(string jobId, IReadOnlyList<JobLevelBonusEntry> entries)
    {
        var label = $"職業 {jobId} 的等級獎勵";
        var bonuses = entries.Select((entry, index) =>
        {
            var name = $"{label}第 {index + 1} 筆";
            return new JobLevelBonus(ContentFileJson.ToInteger(entry.Level, $"{name}的 level"), ToJobBonus(name, entry.Target, entry.Kind, entry.Value));
        }).ToList();
        ThrowIfProblem(label, JobLevelBonus.FindProblem(bonuses));
        return bonuses;
    }

    private static JobBonus ToJobBonus(string name, string target, string kind, decimal value)
    {
        // 只認名稱，不認數字字串
        if (!Enum.GetNames<JobBonusTarget>().Contains(target))
        {
            throw new GameContentException($"{name}的 target 無法辨識：{target}");
        }

        if (!Enum.GetNames<JobBonusKind>().Contains(kind))
        {
            throw new GameContentException($"{name}的 kind 無法辨識：{kind}");
        }

        return new JobBonus(Enum.Parse<JobBonusTarget>(target), Enum.Parse<JobBonusKind>(kind), value);
    }

    private static void ThrowIfProblem(string label, JobBonusProblem? problem)
    {
        if (problem is not null)
        {
            throw new GameContentException(problem.Index is { } index ? $"{label}第 {index + 1} 筆{problem.Message}" : $"{label}{problem.Message}");
        }
    }

    private const int MinimumStability = JobDamage.MinimumStability;
    private const int MaximumStability = JobDamage.MaximumStability;

    private static readonly HashSet<string> RemovedDamageKeys = new(StringComparer.OrdinalIgnoreCase) { "weights", "physicalMultiplier", "magicMultiplier" };

    // 規則在 JobDamage.FindProblem；這裡只多檢查欄位有沒有寫、有沒有舊欄位
    private static JobDamage ToJobDamage(string jobId, DamageEntry? entry)
    {
        void Require([DoesNotReturnIf(false)] bool condition, string message)
        {
            if (!condition)
            {
                throw new GameContentException($"職業 {jobId} {message}");
            }
        }

        Require(entry is not null, "缺少傷害設定（damage）");
        // 舊格式的欄位還在就失敗，免得被默默忽略
        var removed = (entry.UnknownKeys?.Keys ?? Enumerable.Empty<string>()).Where(RemovedDamageKeys.Contains).ToList();
        Require(removed.Count == 0, $"的 damage 不能再有 {string.Join("、", removed)}，改用 physicalWeights、magicWeights");

        StatWeights Weights(string field, DamageWeightsEntry? weights)
        {
            Require(weights is not null, $"的 damage 缺少 {field}");
            Require(weights.UnknownKeys is null or { Count: 0 },
                $"的 damage.{field} 只能有 strength、intelligence、agility、spirit：{string.Join("、", weights.UnknownKeys?.Keys ?? Enumerable.Empty<string>())}");
            return new StatWeights(weights.Strength, weights.Intelligence, weights.Agility, weights.Spirit);
        }

        var physicalWeights = Weights("physicalWeights", entry.PhysicalWeights);
        var magicWeights = Weights("magicWeights", entry.MagicWeights);
        Require(entry.Stability is not null, "的 damage 缺少 stability");
        var problem = JobDamage.FindProblem(physicalWeights, magicWeights, entry.Stability.Value);
        Require(problem is null, $"的 damage.{problem?.Field} {problem?.Message}");
        // 只認名稱，不認數字字串
        Require(ContentFileJson.TryToEnum<NormalAttack>(entry.NormalAttack, out var normalAttack),
            $"的 damage.normalAttack 必須是 {string.Join("、", Enum.GetNames<NormalAttack>())}：{entry.NormalAttack}");
        var normalAttackProblem = JobDamage.FindNormalAttackProblem(normalAttack, physicalWeights, magicWeights);
        Require(normalAttackProblem is null, $"的 damage.{normalAttackProblem?.Field} {normalAttackProblem?.Message}");

        return new JobDamage(physicalWeights, magicWeights, entry.Stability.Value) { NormalAttack = normalAttack };
    }

    // 規則在 CombatWeights.FindProblem；這裡只多檢查有沒有寫、權重裡有沒有不是能力的鍵
    private static CombatWeights ToCombatWeights(string jobId, Dictionary<string, DamageWeightsEntry>? entries)
    {
        if (entries is null)
        {
            throw new GameContentException($"職業 {jobId} 缺少 combatWeights");
        }

        if (entries.FirstOrDefault(pair => pair.Value?.UnknownKeys is { Count: > 0 }) is { Key: { } key, Value: { } stray })
        {
            throw new GameContentException(
                $"職業 {jobId} 的 combatWeights.{key} 只能有 strength、intelligence、agility、spirit：{string.Join("、", stray.UnknownKeys!.Keys)}");
        }

        var weights = entries.ToDictionary(
            pair => pair.Key,
            pair => pair.Value is { } value ? new StatWeights(value.Strength, value.Intelligence, value.Agility, value.Spirit) : StatWeights.None);
        if (CombatWeights.FindProblem(weights) is { } problem)
        {
            throw new GameContentException($"職業 {jobId} 的 combatWeights.{problem.Key} {problem.Message}");
        }

        return CombatWeights.From(weights);
    }

    // 兩項都要寫、是整數；範圍規則在 JobCriticalDamage.FindProblem
    private static JobCriticalDamage ToCriticalDamage(string jobId, CriticalDamageEntry? entry)
    {
        if (entry is null)
        {
            throw new GameContentException($"職業 {jobId} 缺少 criticalDamage");
        }

        int Read(double? value, string field) => value is { } amount && amount == Math.Truncate(amount) && Math.Abs(amount) <= int.MaxValue
            ? (int)amount
            : throw new GameContentException($"職業 {jobId} 的 criticalDamage.{field} 必須是整數");

        var damage = new JobCriticalDamage(Read(entry.Physical, "physical"), Read(entry.Magic, "magic"));
        if (JobCriticalDamage.FindProblem(damage) is { } problem)
        {
            throw new GameContentException($"職業 {jobId} 的 criticalDamage.{problem.Field} {problem.Message}");
        }

        return damage;
    }

    private static ItemDefinition ToItemDefinition(ItemEntry entry)
    {
        T ParseEnum<T>(string value, string field) where T : struct, Enum =>
            Enum.TryParse<T>(value, ignoreCase: true, out var parsed) && Enum.IsDefined(parsed)
                ? parsed
                : throw new GameContentException($"items.json：道具 {entry.Id} 的 {field} 無法辨識：{value}");

        StatRange? ToRange(int[]? range) => range switch
        {
            null => null,
            [var min, var max] => new StatRange(min, max),
            _ => throw new GameContentException($"精鍊石 {entry.Id} 的能力範圍必須是 [min, max]"),
        };

        RejectRemovedStatKeys($"道具 {entry.Id}", entry.Bonus, entry.Requires, entry.Refine, entry.Stone?.Fixed, entry.Stone?.Min, entry.Stone?.Max);
        // 裝備沒有屬性（規格 combat-formulas「Players and equipment have no element」）
        if (entry.UnknownKeys?.ContainsKey("element") == true)
        {
            throw new GameContentException($"道具 {entry.Id} 不能有 element：裝備沒有屬性");
        }

        if (entry.UnknownKeys?.ContainsKey("key") == true)
        {
            throw new GameContentException($"道具 {entry.Id} 還有已移除的欄位「key」：鑰匙只是交付用的道具");
        }

        var refine = entry.Refine is { } spec
            ? new RefineStoneSpec(
                spec.Level, spec.Kind,
                ToRange(spec.PhysicalAttack), ToRange(spec.MagicAttack), ToRange(spec.PhysicalArmor), ToRange(spec.MagicArmor),
                ToRange(spec.Strength), ToRange(spec.Intelligence), ToRange(spec.Agility), ToRange(spec.Spirit), ToRange(spec.MaxHealthPoints),
                ToRange(spec.ArmorPenetration),
                ToRange(spec.Hit), ToRange(spec.Evasion), ToRange(spec.PhysicalCritical), ToRange(spec.MagicCritical), ToRange(spec.PhysicalCriticalResistance), ToRange(spec.MagicCriticalResistance), ToRange(spec.MagicResistance), ToRange(spec.StatusResistance))
            : null;
        var stone = entry.Stone is { } stoneEntry
            ? new StoneSpec(
                stoneEntry.Random, stoneEntry.Fixed?.ToDomain() ?? StatBonus.Zero, stoneEntry.Min?.ToDomain(), stoneEntry.Max?.ToDomain(), stoneEntry.BoxClass) { Kind = stoneEntry.Kind }
            : null;

        return new ItemDefinition(
            entry.Id,
            entry.Name,
            ParseEnum<ItemCategory>(entry.Category, "category"),
            ParseEnum<ConsumableKind>(entry.Consumable ?? nameof(ConsumableKind.None), "consumable"),
            entry.Bonus?.ToDomain() ?? StatBonus.Zero,
            entry.SupplyHealthPoints,
            entry.SupplyManaPoints,
            entry.Amount,
            entry.Requires?.ToDomain() ?? EquipmentRequirement.None,
            entry.JobId,
            entry.Holes,
            entry.RefineMax,
            entry.Price,
            entry.ShopLevel,
            entry.ShopSellable,
            entry.Bound,
            refine,
            stone,
            entry.Elixir is { } elixir
                ? new ElixirSpec(
                    TryParseBuffKind(elixir.Kind, out var kind) ? kind : throw new GameContentException($"道具 {entry.Id} 的 elixir.kind 無法辨識：{elixir.Kind}"),
                    elixir.Multiplier,
                    elixir.Seconds)
                : null) { WeaponSkill = entry.WeaponSkill, EggPlaceId = entry.EggPlaceId };
    }

    private static Recipe ToRecipe(RecipeEntry entry) =>
        new(
            entry.Id,
            entry.ResultItemId,
            entry.ResultQuantity,
            entry.Materials.Select(material => (material.ItemId, material.Quantity)).ToList(),
            entry.SuccessRate,
            ContentRecipeCost) { RequiredMissionId = entry.RequiredMissionId };

    private static RefineStoneCombination ToRefineStoneCombination(RefineStoneCombinationEntry entry) => new(entry.ResultKind, entry.MaterialKinds ?? []);

    private static readonly string[] RemovedMonsterFields = ["level", "placeId", "subPlaces"];

    private static T Read<T>(string path)
    {
        var text = File.ReadAllText(path);
        AbbreviatedContentKeys.Reject(text, Path.GetFileName(path));
        RemovedContentKeys.Reject(text, Path.GetFileName(path));
        return JsonSerializer.Deserialize<T>(text, SerializerOptions) ?? throw new GameContentException($"內容檔是空的：{path}");
    }

    // 逐筆讀成 JsonElement，才能點名還寫著已移除欄位的怪物
    private sealed record MonsterFile(IReadOnlyList<JsonElement> Monsters);

    // 省略的能力為 0；Strength、Intelligence 只給技能條件比較用
    private sealed record MonsterEntry(
        string Id,
        string Name,
        decimal HealthPoints,
        decimal ManaPoints,
        decimal PhysicalDamage,
        decimal MagicDamage,
        decimal PhysicalArmor,
        decimal MagicArmor,
        decimal Agility,
        decimal Spirit,
        int Element,
        int EncounterRate,
        decimal? Experience,
        decimal? Money,
        IReadOnlyList<DropContentEntry>? Drops,
        IReadOnlyList<MonsterStarEntry>? Stars,
        string? MissionId,
        decimal Strength,
        decimal Intelligence,
        bool Npc,
        string? NpcMessage,
        decimal? Hit,
        decimal? Evasion,
        int? Stability,
        int? ArmorPenetration,
        decimal? PhysicalCritical,
        decimal? MagicCritical,
        decimal? PhysicalCriticalResistance,
        decimal? MagicCriticalResistance,
        decimal? MagicResistance,
        decimal? StatusResistance,
        string? Rarity,
        bool? Hatchable) : StatKeysEntry;

    private sealed record MonsterStarEntry(int? Star, IReadOnlyList<DropContentEntry>? Drops);

    private sealed record DropContentEntry(string ItemId, int DropRarity, int? MinimumMonsterLevel, int? MaximumMonsterLevel)
    {
        public DropEntry ToDefinition() => new(ItemId, DropRarity, MinimumMonsterLevel, MaximumMonsterLevel);
    }

    private sealed record WorldFile(
        int StartingPlaceId, int? StartingSubPlace, IReadOnlyList<AreaEntry> Areas, IReadOnlyList<PlaceEntry> Places);

    private sealed record AreaEntry(
        string Id, string Name, IReadOnlyList<int> PlaceIds, double? ExperienceMultiplier, JsonElement Published, IReadOnlyList<AreaStarEntry>? Stars);

    private sealed record AreaStarEntry(int? LevelBonus, double? ExperienceMultiplier, LiberationEntry? Liberation);

    private sealed record LiberationEntry(string? Title, IReadOnlyList<LiberationKill>? Kills, IReadOnlyList<ItemQuantity>? Deliver);

    private sealed record PlaceEntry(
        int Id, string Name, IReadOnlyList<string> SubPlaces, int[] Recommended, IReadOnlyList<DropContentEntry>? Drops)
    {
        // 不認得的鍵收在這裡，用來擋下已移除的 restricted
        [JsonExtensionData]
        public Dictionary<string, JsonElement>? UnknownKeys { get; init; }
    }

    private sealed record EncounterFile(IReadOnlyList<EncounterEntry> Encounters);

    private sealed record EncounterEntry(int PlaceId, int? SubPlace, string MonsterId, int MinimumLevel, int MaximumLevel, int? MinimumStars);

    private sealed record SkillFile(IReadOnlyList<SkillEntry> Skills);

    private sealed record SkillEntry(
        string Id,
        string Name,
        string? SlotType,
        string Timing,
        string Description,
        IReadOnlyList<SkillLevelEntry> Levels,
        int? MaxLevel,
        PrerequisiteEntry? Prerequisite,
        string? Icon,
        string? Role);

    private sealed record SkillLevelEntry(
        int Level,
        long Money,
        int Cooldown,
        IReadOnlyList<JsonElement>? Conditions,
        IReadOnlyList<JsonElement>? Costs,
        IReadOnlyList<JsonElement>? Effects,
        IReadOnlyList<StrikeEntry?>? Strikes,
        JsonElement? Strike,
        int? StrikeDelayRounds);

    // 名稱與數字都先照字串、小數讀進來，才能指出是哪一級的哪一欄寫錯
    // 寫錯的鍵（例如把 hits 寫成 hit）收在 UnknownKeys，載入時拒絕，不能被默默當成沒寫
    private sealed record StrikeEntry(
        string? Source, double? Percent, double? PhysicalPercent, double? MagicPercent, double? Hits, string? DamageType, string? JudgedAs,
        IReadOnlyList<StrikeModifierEntry?>? Modifiers, IReadOnlyList<JsonElement>? OnHit, string? When, JsonElement CountsAsNormalAttack)
    {
        [JsonExtensionData]
        public Dictionary<string, JsonElement>? UnknownKeys { get; init; }
    }

    // 種類以外的欄位都可省略，哪一種要哪些欄位由 SkillPartRules 檢查
    private sealed record StrikeModifierEntry(string? Kind, double? Percent, double? Amount, double? Chance, double? OpponentHitPointsBelow, bool? OpponentHitPointsShareAboveOwn)
    {
        [JsonExtensionData]
        public Dictionary<string, JsonElement>? UnknownKeys { get; init; }
    }

    private sealed record PrerequisiteEntry(string SkillId, int Level);

    private sealed record JobSkillFile(IReadOnlyList<JobSkillEntry> JobSkills);

    private sealed record JobSkillEntry(string JobId, string SkillId);

    private sealed record MonsterSkillFile(IReadOnlyList<MonsterSkillEntry> MonsterSkills);

    private sealed record MonsterSkillEntry(string MonsterId, string SkillId, int Level, int Rate);

    private sealed record JobFile(IReadOnlyList<JobEntry> Jobs);

    private sealed record JobEntry(
        string Id,
        string Name,
        int Tier,
        string? ParentId,
        IReadOnlyList<StatRequirementCodeEntry> StatRequirements,
        string? MainStat,
        GrowthEntry Growth,
        StartEntry? Start,
        DamageEntry? Damage,
        IReadOnlyList<JobBonusEntry>? Bonuses,
        IReadOnlyList<int>? ProficiencyLevelCosts,
        IReadOnlyList<ProficiencyRequirementEntry>? ProficiencyRequirements,
        IReadOnlyList<JobLevelBonusEntry>? ProficiencyLevelBonuses,
        string? MasterySkillId,
        Dictionary<string, DamageWeightsEntry>? CombatWeights,
        CriticalDamageEntry? CriticalDamage);

    // 值先讀成 double，才能擋下非整數
    private sealed record CriticalDamageEntry(double? Physical, double? Magic);

    private sealed record ProficiencyRequirementEntry(string JobId, int Level);

    private sealed record JobBonusEntry(string Target, string Kind, decimal Value);

    // Level 由 ContentFileJson.ToInteger 檢查，跟後台的 JobCodec 接受同樣的寫法
    private sealed record JobLevelBonusEntry(JsonElement? Level, string Target, string Kind, decimal Value);

    private sealed record DamageEntry(DamageWeightsEntry? PhysicalWeights, DamageWeightsEntry? MagicWeights, int? Stability, string? NormalAttack) : StatKeysEntry;

    // 沒寫的權重是 0
    private sealed record DamageWeightsEntry(double Strength, double Intelligence, double Agility, double Spirit) : StatKeysEntry;

    private sealed record StartEntry(int? HealthPoints, int? ManaPoints);

    // 職業需求的能力在內容檔裡寫成 Strength、Intelligence、Agility、Spirit
    private sealed record StatRequirementCodeEntry(string Stat, int Minimum);

    // 內容檔裡不認得的鍵收在 UnknownKeys，用來擋下已移除的能力鍵
    private abstract record StatKeysEntry
    {
        [JsonExtensionData]
        public Dictionary<string, JsonElement>? UnknownKeys { get; init; }
    }

    private sealed record GrowthEntry(int[]? Strength, int[]? Intelligence, int[]? Agility, int[]? Spirit, int[]? HealthPoints, int[]? ManaPoints) : StatKeysEntry;

    private sealed record ItemFile(IReadOnlyList<ItemEntry> Items);

    private sealed record ItemEntry(
        string Id,
        string Name,
        string Category,
        string? Consumable,
        StatBonusEntry? Bonus,
        int SupplyHealthPoints,
        int SupplyManaPoints,
        int Amount,
        StatRequirementEntry? Requires,
        string? JobId,
        int Holes,
        int RefineMax,
        long Price,
        int ShopLevel,
        bool ShopSellable,
        bool Bound,
        RefineEntry? Refine,
        StoneEntry? Stone,
        ElixirEntry? Elixir,
        WeaponSkillSpec? WeaponSkill,
        int? EggPlaceId) : StatKeysEntry;

    private sealed record ElixirEntry(string Kind, double Multiplier, int Seconds);

    // 能力範圍在內容檔裡寫成 [min, max]
    private sealed record RefineEntry(
        int Level,
        int Kind,
        int[]? PhysicalAttack,
        int[]? MagicAttack,
        int[]? PhysicalArmor,
        int[]? MagicArmor,
        int[]? Strength,
        int[]? Intelligence,
        int[]? Agility,
        int[]? Spirit,
        int[]? MaxHealthPoints,
        int[]? ArmorPenetration,
        int[]? Hit,
        int[]? Evasion,
        int[]? PhysicalCritical,
        int[]? MagicCritical,
        int[]? PhysicalCriticalResistance,
        int[]? MagicCriticalResistance,
        int[]? MagicResistance,
        int[]? StatusResistance) : StatKeysEntry;

    private sealed record StoneEntry(bool Random, StatBonusEntry? Fixed, StatBonusEntry? Min, StatBonusEntry? Max, string? Kind = null, int BoxClass = 0);

    // 內容檔的能力鍵是儲存格式，與 Domain 的命名脫鉤；省略的能力為 0
    private sealed record StatBonusEntry(
        int Strength,
        int Intelligence,
        int Agility,
        int Spirit,
        int PhysicalAttack,
        int MagicAttack,
        int PhysicalArmor,
        int MagicArmor,
        int MaxHealthPoints,
        int ArmorPenetration,
        int Hit,
        int Evasion,
        int PhysicalCritical,
        int MagicCritical,
        int PhysicalCriticalResistance,
        int MagicCriticalResistance,
        int MagicResistance,
        int StatusResistance)
        : StatKeysEntry
    {
        public StatBonus ToDomain() =>
            new(Strength, Intelligence, Agility, Spirit, PhysicalAttack, MagicAttack, PhysicalArmor, MagicArmor, MaxHealthPoints, ArmorPenetration,
                Hit, Evasion, PhysicalCritical, MagicCritical, PhysicalCriticalResistance, MagicCriticalResistance, MagicResistance, StatusResistance);
    }

    private sealed record StatRequirementEntry(int Strength, int Intelligence, int Agility, int Spirit) : StatKeysEntry
    {
        public EquipmentRequirement ToDomain() => new(Strength, Intelligence, Agility, Spirit);
    }

    private sealed record RecipeFile(IReadOnlyList<RecipeEntry> Recipes, IReadOnlyList<RefineStoneCombinationEntry>? RefineStoneCombinations);

    private sealed record RefineStoneCombinationEntry(int ResultKind, IReadOnlyList<int>? MaterialKinds);

    private sealed record RecipeEntry(
        string Id, string ResultItemId, int ResultQuantity, IReadOnlyList<MaterialEntry> Materials, int SuccessRate, string? RequiredMissionId);

    private sealed record MaterialEntry(string ItemId, int Quantity);

    // 省略的清單視為空、省略的物件視為 null
    private sealed record MissionFile(IReadOnlyList<MissionEntry> Missions);

    private sealed record MissionEntry(
        string? Id,
        string? Giver,
        string? Title,
        string? Description,
        string? CompletionMessage,
        int Level,
        int? PlaceId,
        bool Daily,
        IReadOnlyList<KillTarget>? Kills,
        IReadOnlyList<ItemQuantity>? Deliver,
        MissionRequirements? Requirements,
        RewardEntry? Rewards,
        IReadOnlyList<KillTarget>? DailyKills,
        IReadOnlyList<RewardEntry>? DailyRewards,
        IReadOnlyList<string>? DailyPets,
        string? DeliverPet,
        RequiredSkill? RequiredSkill);

    private sealed record RewardEntry(long Money, IReadOnlyList<ItemQuantity>? Items, SkillReward? Skill, PetReward? Pet);

    private sealed record MercenaryFile(IReadOnlyList<MercenaryEntry> Mercenaries);

    private sealed record MercenaryEntry(
        string? Id, string? Name, long? Price, int Fights, int MoneyPercent, int DropPercent, int ExperiencePercent, int DeathCost);

    private sealed record HonourShopFile(IReadOnlyList<ExchangeEntry> Exchanges);

    private sealed record ExchangeEntry(string? Id, string? ItemId, string? MercenaryId, int Quantity, IReadOnlyList<ItemQuantity>? Cost);

    private sealed record InnFile(int Seconds, int PricePerLevel, IReadOnlyList<InnRoomEntry>? Rooms);

    private sealed record InnRoomEntry(string? Id, string? Name, string? Kind, double Multiplier, int PriceRate);
}
