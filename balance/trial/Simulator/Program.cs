using System.Globalization;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;

// 平衡副本的量測：用後端真正的戰鬥引擎打，只讀指定的內容資料夾，不改任何檔案。
// 參考角色與裝備預算跟 Lean 的 Balance.Outfit／Balance.Income 相同：成長取中間值、武器最多花預算一半、四件防具各八分之一；預算是在一個地點賺到的錢，不是累計。
// 錢包（--skills wallet，預設）：從建角的錢開始逐一走過每個地點，離開時先買裝備、剩下的錢從最便宜的下一級技能買起，沒花完的留到下一個地點。
// 二階職業在 Lv 46 那個地點以前走上一階的路，之後保留學過的一階技能（欄位不限職業）。二階職業在 Lv 46 以前的格子是假設性的：一階技能照實際路徑，自己的技能照等級比例給。
// 用法：Simulator <內容資料夾> <輸出 csv> [--duels 60] [--skills wallet|progress|first|max|none] [--pet] [--hours 0] [--players 只量該等級的階級] [--seed 20261104]
var content = JsonGameContent.Load(args[0]);
string Option(string name, string fallback) => Array.IndexOf(args, name) is var at and >= 0 ? args[at + 1] : fallback;
var duels = int.Parse(Option("--duels", "60"));
var skillMode = Option("--skills", "wallet");
var withPet = args.Contains("--pet");
var playersOnly = args.Contains("--players");
var seed = int.Parse(Option("--seed", "20261104"));
var hours = double.Parse(Option("--hours", "0"), CultureInfo.InvariantCulture);

var places = content.AllPlaces.Where(place => content.EncountersOf(place.Id).Count > 0).OrderBy(place => place.Recommended.Minimum).ToList();
var shop = content.AllItems.Where(item => item.IsEquipment && item.ShopSellable).ToList();

IReadOnlyList<PlaceMonster> MonstersOf(PlaceDefinition place) => PlaceMonsters.For(content.EncountersOf(place.Id), place.Id, subPlace: null);

// 每個地點只花在那裡賺到的錢：剛到時穿上一個地點的收入買的，離開時穿這個地點的收入買的；第一格是建角的錢
var money = new List<double> { 2000 };
for (var index = 0; index < places.Count; index++)
{
    var common = MonstersOf(places[index]).Where(monster => monster.Frequency == MonsterFrequency.Common).ToList();
    var multiplier = content.GetArea(places[index].AreaId).ExperienceMultiplier;
    var experience = common.Average(monster => RewardFormulas.Experience(monster.Monster, monster.MiddleLevel, multiplier));
    var reward = common.Average(monster => RewardFormulas.Money(monster.Monster, monster.MiddleLevel));
    var from = Level(places[index]);
    var needed = Enumerable.Range(from, 5).Sum(ExperienceCurve.NextLevelExperienceFor);
    money.Add(needed / experience * reward);
}

var paths = skillMode == "wallet" ? content.AllJobs.ToDictionary(job => job.Id, BuyPath) : [];

var cells = places.SelectMany((place, index) => content.AllJobs.SelectMany(job => new[] { "arrive", "leave" }.Select(stage => (place, index, job, stage))))
    .Where(cell => !playersOnly || (Level(cell.place) <= 46) == (cell.job.Tier == 1)).ToList();
// 高等級的戰鬥長很多，逐格分配給執行緒，不要平均切段
var results = new string[cells.Count][];
Parallel.ForEach(System.Collections.Concurrent.Partitioner.Create(Enumerable.Range(0, cells.Count), System.Collections.Concurrent.EnumerablePartitionerOptions.NoBuffering),
    at => results[at] = [.. Measure(cells[at].place, cells[at].index, cells[at].job, cells[at].stage)]);
var lines = results.SelectMany(rows => rows);
File.WriteAllLines(args[1], ["level,place,job,tier,stage,monster,frequency,win,rounds,loss,dealt,taken,pet,petRatios,experiencePerHour,money,weapon,skills,left,outfit", .. lines]);

static int Level(PlaceDefinition place) => Math.Max(1, place.Recommended.Minimum);

IEnumerable<string> Measure(PlaceDefinition place, int index, JobDefinition job, string stage)
{
    var level = Level(place) + (stage == "leave" ? 5 : 0);
    var budget = money[index + (stage == "leave" ? 1 : 0)];
    var bare = Reference(job, place, level);
    var step = 2 * index + (stage == "leave" ? 1 : 0);
    var onPath = skillMode == "wallet" && (job.Tier == 1 || Level(place) > 46);
    var worn = Outfit(bare, job, budget);
    var bonus = new EquipmentBonus(worn.Aggregate(StatBonus.Zero, (total, item) => total + item.Bonus));
    var derived = DerivedStats.From(bare, job, [], bonus);
    var character = bare with { HealthPoints = derived.MaxHealthPoints, ManaPoints = derived.MaxManaPoints };
    var player = CombatBridge.ToCombatant(character, job, [], bonus);
    var skills = Equip(job, skill => skillMode == "wallet" && (onPath || content.SkillsOf(job.Id).All(own => own.Id != skill.Id)) ? paths[job.Id][step].Levels.GetValueOrDefault(skill.Id) : LevelOf(skill, level));
    var learned = string.Join('/', skills.Select(skill => $"{skill.Skill.Name}{skill.Level}"));
    var left = onPath ? paths[job.Id][step].Left : 0;
    var weapon = worn.FirstOrDefault(item => item.Category == ItemCategory.Weapon)?.Name ?? "無";
    var perHour = 0.0;
    // 經驗只量這個等級該在的階級：Lv 49 左右轉職，Lv 46 的地點還是一轉
    if (hours > 0 && (Level(place) <= 46) == (job.Tier == 1))
    {
        var start = new DateTimeOffset(2026, 11, 4, 0, 0, 0, TimeSpan.Zero);
        var run = AdventureSimulator.Run(character, job, [], place, content.EncountersOf(place.Id), content.GetItem, skills, start, start.AddHours(hours),
            new SeededRandom(seed), proficiency: 0, masterySkillName: null, bonus, reportEvents: false,
            experienceMultiplier: content.GetArea(place.AreaId).ExperienceMultiplier);
        perHour = run.Summary.Experience / hours;
    }

    var monsters = MonstersOf(place);
    // 寵物輪流用當地每一種普通怪，免得結果取決於哪一隻剛好特別強
    var petSpecies = monsters.Where(monster => monster.Frequency == MonsterFrequency.Common).ToList();
    foreach (var met in monsters)
    {
        var random = new SeededRandom(seed + level);
        var monster = met.Monster.AtLevel(met.MiddleLevel);
        double wins = 0, rounds = 0, loss = 0, dealt = 0, petRounds = 0;
        for (var duel = 0; duel < duels; duel++)
        {
            var species = petSpecies[duel % petSpecies.Count];
            BattlePet? pet = withPet
                ? new CarriedPet(new Pet(1, species.Monster.Id, "寵物", PetPersonality.Aggressive, 100, 50, true, default, default) { Level = species.MiddleLevel }, species.Monster).ToBattlePet(player)
                : null;
            var outcome = WogBattle.Run(player, CombatantState.From(monster, met.MiddleLevel), skills, potions: null, random, pet, monsterSkills: monster.Skills);
            wins += outcome.Winner == CombatSide.Player ? 1 : 0;
            rounds += outcome.Rounds;
            loss += (double)Math.Max(0, player.MaxHealthPoints - outcome.Player.HealthPoints) / player.MaxHealthPoints;
            dealt += (double)outcome.DamageDealtToMonster / Math.Max(1, (int)monster.HealthPoints);
            petRounds += pet?.EntryPercent ?? 0;
        }

        yield return string.Join(',', new object[]
        {
            Level(place), place.Name, job.Name, job.Tier, stage, met.Monster.Id, met.Frequency, F(wins / duels), F(rounds / duels), F(loss / duels),
            F(dealt / rounds), F(loss / rounds), F(petRounds / duels), withPet ? Ratios(player, petSpecies[0].Monster.AtLevel(petSpecies[0].MiddleLevel)) : "", F(perHour), F(budget), weapon, learned, F(left), string.Join('/', worn.Select(item => item.Name)),
        });
    }
}

// 寵物（親密度 100 時等於怪物本身）對主人的六項比值，登場率看它們的平均
static string Ratios(CombatantState hero, MonsterDefinition pet)
{
    var state = CombatantState.From(pet, 1);
    int[] Items(CombatantState side) => [side.PhysicalDamage?.Maximum ?? 0, side.MagicDamage?.Maximum ?? 0, side.PhysicalArmor, side.MagicArmor, side.Agility, side.Spirit];
    return string.Join('/', Items(state).Zip(Items(hero)).Select(item => item.Second > 0 ? F((double)item.First / item.Second) : "-")) + $" 主人傷害{Math.Max(hero.PhysicalDamage?.Maximum ?? 0, hero.MagicDamage?.Maximum ?? 0)} HP{hero.MaxHealthPoints}";
}

static string F(double value) => value.ToString("0.#####", CultureInfo.InvariantCulture);

// 從 Lv 1 就是這個職業；建角時四項各 10、初階職業的主能力再加 5
Character Reference(JobDefinition job, PlaceDefinition place, int level)
{
    var first = job;
    while (first.ParentId is { } parent)
    {
        first = content.GetJob(parent);
    }

    var character = CharacterFactory.Create(1, new CreateCharacterCommand("基準", Sex: 1, Birth: 1, first.Id), first, content.StartingPlaceId, content.StartingSubPlace, default);
    int Grown(StatRange range) => (level - 1) * (range.Minimum + range.Maximum) / 2;
    return character with
    {
        JobId = job.Id,
        Level = level,
        NextLevelExperience = ExperienceCurve.NextLevelExperienceFor(level),
        Base = new BaseStats(
            character.Base.Strength + Grown(job.Growth.Strength), character.Base.Intelligence + Grown(job.Growth.Intelligence),
            character.Base.Agility + Grown(job.Growth.Agility), character.Base.Spirit + Grown(job.Growth.Spirit)),
        BaseMaxHealthPoints = character.BaseMaxHealthPoints + Grown(job.Growth.MaxHealthPoints),
        BaseMaxManaPoints = character.BaseMaxManaPoints + Grown(job.Growth.MaxManaPoints),
        PlaceId = place.Id,
        SubPlace = place.HasSubPlaces ? place.SubPlaces[0].Index : null,
    };
}

List<ItemDefinition> Outfit(Character bare, JobDefinition job, double budget, HashSet<string>? owned = null)
{
    // 好不到 0.5% 的算一樣好，先沿用已經有的、再挑便宜的：各條裝備線四捨五入會差 1 點，不能為了那 1 點再付一次錢
    ItemDefinition? Best(ItemCategory category, double limit, Func<ItemDefinition, int> score, int least)
    {
        var fit = shop.Where(item => item.Category == category && item.Price <= limit && score(item) > least && EquipmentRules.CanEquip(bare, job.Bonuses, [], StatBonus.Zero, item).Count == 0).ToList();
        var best = fit.Select(score).DefaultIfEmpty().Max();
        return fit.Where(item => score(item) >= best * .995).OrderByDescending(item => owned?.Contains(item.Id) ?? false).ThenBy(item => item.Price).ThenBy(item => item.Id, StringComparer.Ordinal).FirstOrDefault();
    }

    int Damage(StatBonus bonus)
    {
        var derived = DerivedStats.From(bare, job, [], new EquipmentBonus(bonus));
        var player = CombatBridge.ToCombatant(bare, job, [], new EquipmentBonus(bonus));
        return RoundResolver.PlayerKinds(player).Sum(kind => (kind == AttackKind.Physical ? derived.PhysicalDamage : derived.MagicDamage)?.Maximum ?? 0);
    }

    return new[]
    {
        Best(ItemCategory.Weapon, budget / 2, item => Damage(item.Bonus), Damage(StatBonus.Zero)),
        Best(ItemCategory.Head, budget / 8, Armor, 0), Best(ItemCategory.Body, budget / 8, Armor, 0),
        Best(ItemCategory.Hand, budget / 8, Armor, 0), Best(ItemCategory.Foot, budget / 8, Armor, 0),
    }.OfType<ItemDefinition>().ToList();

    static int Armor(ItemDefinition item) => item.Bonus.Defense + item.Bonus.MagicDefense;
}

// 每個地點「剛到」「離開」各一格：學會的技能等級與剩下的錢
List<(IReadOnlyDictionary<string, int> Levels, double Left)> BuyPath(JobDefinition job)
{
    var parent = job.ParentId is { } id ? content.GetJob(id) : job;
    var levels = new Dictionary<string, int>();
    var owned = new HashSet<string>();
    var steps = new List<(IReadOnlyDictionary<string, int>, double)>();
    var wallet = 0.0;
    void Shop(JobDefinition now, PlaceDefinition place, int level, double income)
    {
        wallet += income;
        wallet -= Outfit(Reference(now, place, level), now, income, owned).Where(item => owned.Add(item.Id)).Sum(item => (double)item.Price);
        // 學過的技能轉職後還能繼續升（SkillLearning：學過就不看職業）
        while (content.SkillsOf(now.Id).Concat(content.SkillsOf(parent.Id)).DistinctBy(skill => skill.Id)
            .Where(skill => levels.GetValueOrDefault(skill.Id) < skill.MaxLevel && (levels.ContainsKey(skill.Id) || content.Teaches(now.Id, skill.Id)))
            .Select(skill => (skill.Id, Price: skill.LevelAt(levels.GetValueOrDefault(skill.Id) + 1).Money))
            .Where(next => next.Price <= wallet).OrderBy(next => next.Price).FirstOrDefault() is { Id: not null } next)
        {
            wallet -= next.Price;
            levels[next.Id] = levels.GetValueOrDefault(next.Id) + 1;
        }

        steps.Add((new Dictionary<string, int>(levels), wallet));
    }

    for (var index = 0; index < places.Count; index++)
    {
        if (index == 0)
        {
            Shop(parent, places[0], 1, money[0]);
        }
        else
        {
            steps.Add(steps[^1]);
        }

        // Lv 49 左右轉職：離開 Lv 46 的地點時已經是新職業
        Shop(Level(places[index]) < 46 ? parent : job, places[index], Level(places[index]) + 5, money[index + 1]);
    }

    return steps;
}

int LevelOf(SkillDefinition skill, int level) => skillMode switch
{
    "first" => 1,
    "max" => skill.MaxLevel,
    // 技能等級跟角色等級一起長，Lv 1 是 1 級、Lv 100 滿級
    _ => 1 + (skill.MaxLevel - 1) * Math.Min(level, 100) / 100,
};

// 自己的技能先裝，空的欄位放上一階的
List<EquippedSkill> Equip(JobDefinition job, Func<SkillDefinition, int> levelOf)
{
    if (skillMode == "none")
    {
        return [];
    }

    var known = content.SkillsOf(job.Id).Concat(job.ParentId is { } parent ? content.SkillsOf(parent) : []).Where(skill => levelOf(skill) > 0).ToList();
    return
    [
        .. known.Where(skill => skill.Type == SkillType.Active).Take(SkillLoadout.ActiveSlots).Select((skill, at) => new EquippedSkill(skill, levelOf(skill), Slot: at + 1)),
        .. known.Where(skill => skill.Type == SkillType.Passive).Take(SkillLoadout.PassiveSlots).Select((skill, at) => new EquippedSkill(skill, levelOf(skill), Slot: SkillLoadout.ActiveSlots + at + 1)),
    ];
}
