using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Balance;

// 平衡報告：用內容與 Domain 的冒險模擬算出數字，只列數字、不判好壞。
// 參考角色：職業對照含所有階級的職業（穿戴等級與舊的冒險結果只有初階職業）、固定配點、每級成長取期望值 (min + max) / 2 累計後捨去、地區推薦等級下限、
// 每欄穿得上的最高商店等級裝備、固定亂數種子、從 0 元開始冒險固定時數；每格分不帶技能與帶職業技能各算一次
public sealed class BalanceReportService
{
    public const int Seed = 20261104;
    public const double SimulatedHours = 8;
    public const int MaxReportedLevel = 100;

    // 同 BalanceTests 的最弱新角色配點
    public static readonly StatAllocation Allocation = new(Strength: 4, Intelligence: 4, Life: 1, Agility: 1);

    private static readonly DateTimeOffset Start = new(2026, 11, 4, 0, 0, 0, TimeSpan.Zero);

    private static readonly (BaseStat Stat, Func<BaseStats, int> Have, Func<EquipmentRequirement, int> Need)[] RequirementStats =
    [
        (BaseStat.Strength, stats => stats.Strength, requires => requires.Strength),
        (BaseStat.Intelligence, stats => stats.Intelligence, requires => requires.Intelligence),
        (BaseStat.Agility, stats => stats.Agility, requires => requires.Agility),
        (BaseStat.Charisma, stats => stats.Charisma, requires => requires.Charisma),
    ];

    public BalanceReport Build(IGameContent content, BalanceReportOptions options)
    {
        var jobs = content.AllJobs.Where(job => job.Tier == CharacterFactory.StartingJobTier).ToList();
        var equipment = content.AllItems.Where(item => item.IsEquipment && item.ShopSellable).ToList();
        var shopLevels = equipment.Select(item => item.ShopLevel).Distinct().Order().ToList();

        var cells = MatchupCells(content, content.AllJobs, equipment, options);

        return new BalanceReport(
            new BalanceAssumptions(Allocation, Seed, SimulatedHours, MaxReportedLevel, options.SkillLevel, options.DuelsPerMonster, options.SensitivityDuelsPerMonster, StatSensitivity.Increase),
            shopLevels,
            WearLevels(content, jobs, equipment, shopLevels),
            Adventures(content, jobs, equipment, options.SkillLevel),
            cells.Select(cell => Matchup(content, equipment, cell)).ToList(),
            Sensitivities(content.AllJobs, cells, options));
    }

    private static List<WearLevelRow> WearLevels(
        IGameContent content, IReadOnlyList<JobDefinition> jobs, IReadOnlyList<ItemDefinition> equipment, IReadOnlyList<int> shopLevels)
    {
        var rows = new List<WearLevelRow>();
        foreach (var job in jobs)
        {
            var start = Create(content, job).Base;
            foreach (var (stat, have, need) in RequirementStats)
            {
                var cells = shopLevels.Select(shopLevel =>
                {
                    var requirements = equipment
                        .Where(item => item.ShopLevel == shopLevel)
                        .Select(item => need(item.Requires))
                        .Where(value => value > 0)
                        .ToList();
                    if (requirements.Count == 0)
                    {
                        return new WearLevelCell(shopLevel, Required: null, Level: null);
                    }

                    var required = requirements.Min();
                    var level = Enumerable.Range(1, MaxReportedLevel)
                        .Cast<int?>()
                        .FirstOrDefault(candidate => have(StatsAt(start, job.Growth, candidate!.Value)) >= required);
                    return new WearLevelCell(shopLevel, required, level);
                }).ToList();
                rows.Add(new WearLevelRow(job.Id, job.Name, BaseStatCode.Of(stat), cells));
            }
        }

        return rows;
    }

    private static List<AdventureRow> Adventures(
        IGameContent content, IReadOnlyList<JobDefinition> jobs, IReadOnlyList<ItemDefinition> equipment, BalanceSkillLevel skillLevel)
    {
        var rows = new List<AdventureRow>();
        foreach (var place in content.AllPlaces)
        {
            var monsters = content.MonstersOf(place.Id);
            if (monsters.Count == 0)
            {
                continue;
            }

            var level = Math.Max(1, place.Recommended.Minimum);
            foreach (var job in jobs)
            {
                var character = ReferenceAt(content, job, place, level);
                var gear = BestWearable(character, equipment);
                var skills = Loadout(content.SkillsOf(job.Id), skillLevel);
                rows.Add(new AdventureRow(
                    place.Id,
                    place.Name,
                    place.Restricted,
                    level,
                    job.Id,
                    job.Name,
                    gear.Select(item => item.ShopLevel).ToList(),
                    Simulate(content, job, place, monsters, character, gear, equipment, skills: []),
                    Simulate(content, job, place, monsters, character, gear, equipment, skills)));
            }
        }

        return rows;
    }

    // 職業對照的一格：參考角色、裝備、技能、要單挑的怪與單挑結果；能力敏感度沿用同一套裝備重跑單挑
    private sealed record MatchupCell(
        PlaceDefinition Place,
        IReadOnlyList<MonsterDefinition> PlaceMonsters,
        int Level,
        JobDefinition Job,
        Character Character,
        IReadOnlyList<ItemDefinition> Gear,
        IReadOnlyList<EquippedSkill> Skills,
        IReadOnlyList<MonsterDefinition> DuelMonsters,
        DuelTotals Duels);

    private static List<MatchupCell> MatchupCells(
        IGameContent content, IReadOnlyList<JobDefinition> jobs, IReadOnlyList<ItemDefinition> equipment, BalanceReportOptions options)
    {
        var cells = new List<MatchupCell>();
        foreach (var place in content.AllPlaces)
        {
            var monsters = content.MonstersOf(place.Id);
            if (monsters.Count == 0)
            {
                continue;
            }

            var level = Math.Max(1, place.Recommended.Minimum);
            foreach (var job in jobs)
            {
                var character = ReferenceAt(content, job, place, level);
                var gear = BestWearable(character, equipment);
                var skills = Loadout(content.SkillsOf(job.Id), options.SkillLevel);
                var duelMonsters = DuelMonsters(monsters, character);
                cells.Add(new MatchupCell(
                    place, monsters, level, job, character, gear, skills, duelMonsters, Duel(character, gear, skills, duelMonsters, options.DuelsPerMonster)));
            }
        }

        return cells;
    }

    private static MatchupRow Matchup(IGameContent content, IReadOnlyList<ItemDefinition> equipment, MatchupCell cell) => new(
        cell.Place.Id,
        cell.Place.Name,
        cell.Place.Restricted,
        cell.Level,
        cell.Job.Id,
        cell.Job.Name,
        cell.Gear.Select(item => item.ShopLevel).ToList(),
        cell.Duels.WinRate,
        cell.Duels.DamagePerSecond,
        cell.Duels.RoundsSurvived,
        Simulate(content, cell.Job, cell.Place, cell.PlaceMonsters, cell.Character, cell.Gear, equipment, cell.Skills).ExpPerHour);

    // 能力清單取自 Domain 的 BaseStat；每項只加裸點、裝備沿用沒加之前選的那一套，只重跑單挑。
    // 加之前也用敏感度的場數重打一次（場數跟職業對照一樣時直接沿用），前後才比得起來
    private static List<SensitivityRow> Sensitivities(IReadOnlyList<JobDefinition> jobs, IReadOnlyList<MatchupCell> cells, BalanceReportOptions options)
    {
        var count = options.SensitivityDuelsPerMonster;
        var rows = new List<SensitivityRow>();
        foreach (var job in jobs)
        {
            var jobCells = cells
                .Where(cell => cell.Job.Id == job.Id)
                .Select(cell => (Cell: cell, Before: count == options.DuelsPerMonster ? cell.Duels : Duel(cell.Character, cell.Gear, cell.Skills, cell.DuelMonsters, count)))
                .ToList();
            foreach (var stat in Enum.GetValues<BaseStat>())
            {
                var places = jobCells.Select(entry =>
                {
                    var (cell, before) = entry;
                    var value = cell.Character.Base.Of(stat);
                    var raised = cell.Character with { Base = cell.Character.Base.With(stat, value + StatSensitivity.RaiseBy(value)) };
                    return (before, Duel(raised, cell.Gear, cell.Skills, cell.DuelMonsters, count));
                }).ToList();
                var change = StatSensitivity.Change(places);
                rows.Add(new SensitivityRow(job.Id, job.Name, BaseStatCode.Of(stat), change.DamagePerSecond, change.RoundsSurvived, change.WinRate));
            }
        }

        return rows;
    }

    // 沒有進行中任務時，第一個子地區擲任何骰點都可能遇到的怪（沒有子地區就是全部）；NPC 不戰鬥，不算
    private static List<MonsterDefinition> DuelMonsters(IReadOnlyList<MonsterDefinition> monsters, Character character)
    {
        var encountered = Enumerable.Range(0, 101)
            .SelectMany(roll => MonsterPool.Candidates(monsters, character.PlaceId, character.SubPlace, roll))
            .ToHashSet();
        return monsters.Where(monster => !monster.Npc && encountered.Contains(monster)).ToList();
    }

    // 每隻怪各打固定場數，每場都滿 HP、滿 SP 開打；不帶補給、寵物，不逃跑，技能的金錢消耗不限；一格用一個固定種子
    private static DuelTotals Duel(
        Character character, IReadOnlyList<ItemDefinition> gear, IReadOnlyList<EquippedSkill> skills, IReadOnlyList<MonsterDefinition> monsters, int duelsPerMonster)
    {
        var bonus = new EquipmentBonus(gear.Aggregate(StatBonus.Zero, (total, item) => total + item.Bonus));
        var derived = DerivedStats.From(character.Base, bonus);
        var player = CombatBridge.ToCombatant(character with { HealthPoints = derived.MaxHealthPoints, ManaPoints = derived.MaxManaPoints }, bonus);
        var random = new SeededRandom(Seed);
        int duels = 0, wins = 0, rounds = 0;
        long damage = 0, healthPointsLost = 0;
        var seconds = 0.0;
        foreach (var monster in monsters)
        {
            for (var duel = 0; duel < duelsPerMonster; duel++)
            {
                var outcome = WogBattle.Run(
                    player, CombatantState.From(monster), character.Settings.Attack, skills, supply: null, random, pet: null, monsterSkills: monster.Skills);
                duels++;
                wins += outcome.Winner == CombatSide.Player ? 1 : 0;
                damage += outcome.DamageDealtToMonster;
                seconds += outcome.DurationSeconds;
                healthPointsLost += Math.Max(0, player.MaxHealthPoints - outcome.Player.HealthPoints);
                rounds += outcome.Rounds;
            }
        }

        return new DuelTotals(duels, wins, damage, seconds, healthPointsLost, rounds, player.MaxHealthPoints);
    }

    private static AdventureResult Simulate(
        IGameContent content,
        JobDefinition job,
        PlaceDefinition place,
        IReadOnlyList<MonsterDefinition> monsters,
        Character character,
        IReadOnlyList<ItemDefinition> gear,
        IReadOnlyList<ItemDefinition> equipment,
        IReadOnlyList<EquippedSkill> skills)
    {
        var bonus = new EquipmentBonus(gear.Aggregate(StatBonus.Zero, (total, item) => total + item.Bonus));
        var derived = DerivedStats.From(character.Base, bonus);
        character = character with { HealthPoints = derived.MaxHealthPoints, ManaPoints = derived.MaxManaPoints };

        var run = AdventureSimulator.Run(
            character,
            job,
            place,
            monsters,
            content.GetItem,
            skills,
            Start,
            Start.AddHours(SimulatedHours),
            new SeededRandom(Seed),
            bonus);

        var summary = run.Summary;
        var netMoney = run.Character.Money - character.Money;
        var weaponTier = gear.FirstOrDefault(item => item.Category == ItemCategory.Weapon)?.ShopLevel ?? 0;
        var nextSet = equipment
            .Where(item => item.ShopLevel == weaponTier + 1)
            .GroupBy(item => item.Category)
            .Sum(group => group.Min(item => item.Price));
        var netPerHour = netMoney / SimulatedHours;
        return new AdventureResult(
            summary.Fights,
            summary.Wins,
            summary.Fights == 0 ? 0 : (double)summary.Wins / summary.Fights,
            summary.Losses,
            summary.Timeouts,
            summary.Experience / SimulatedHours,
            summary.Money / SimulatedHours,
            netPerHour,
            summary.LevelsGained,
            nextSet > 0 && netPerHour > 0 ? nextSet / netPerHour : null,
            NextTierUnaffordable: nextSet > 0 && netPerHour <= 0);
    }

    // 主動技能依內容順序放主動欄、被動放被動欄，超過欄位上限的不帶
    private static List<EquippedSkill> Loadout(IReadOnlyList<SkillDefinition> skills, BalanceSkillLevel skillLevel)
    {
        int LevelOf(SkillDefinition skill) => skillLevel == BalanceSkillLevel.First ? 1 : skill.MaxLevel;
        var active = skills.Where(skill => skill.Type == SkillType.Active).Take(SkillLoadout.ActiveSlots)
            .Select((skill, index) => new EquippedSkill(skill, LevelOf(skill), Slot: index + 1));
        var passive = skills.Where(skill => skill.Type == SkillType.Passive).Take(SkillLoadout.PassiveSlots)
            .Select((skill, index) => new EquippedSkill(skill, LevelOf(skill), Slot: SkillLoadout.ActiveSlots + index + 1));
        return active.Concat(passive).ToList();
    }

    private static Character ReferenceAt(IGameContent content, JobDefinition job, PlaceDefinition place, int level)
    {
        var character = Create(content, job);
        return character with
        {
            Level = level,
            NextLevelExperience = level == 1 ? character.NextLevelExperience : ExperienceCurve.NextLevelExperienceFor(level),
            Base = StatsAt(character.Base, job.Growth, level),
            Money = 0,
            PlaceId = place.Id,
            SubPlace = place.HasSubPlaces ? place.SubPlaces[0].Index : null,
        };
    }

    // 每個分類取裸點穿得上的最高商店等級；同等級時取需求能力較高的那件（劍或杖、物防或魔防）
    private static List<ItemDefinition> BestWearable(Character character, IReadOnlyList<ItemDefinition> equipment) =>
        equipment
            .Where(item => EquipmentRules.CanEquip(character, item).Count == 0)
            .GroupBy(item => item.Category)
            .OrderBy(group => group.Key)
            .Select(group => group
                .OrderByDescending(item => item.ShopLevel)
                .ThenByDescending(item => RequirementStats.Where(stat => stat.Need(item.Requires) > 0).Sum(stat => stat.Have(character.Base)))
                .First())
            .ToList();

    // 建角只收初階職業；進階職業借第一個初階職業建角再換成自己（建角的能力值與職業無關），當作一開始就是這個職業
    private static Character Create(IGameContent content, JobDefinition job)
    {
        var creatable = job.Tier == CharacterFactory.StartingJobTier
            ? job
            : content.AllJobs.First(candidate => candidate.Tier == CharacterFactory.StartingJobTier);
        var character = CharacterFactory.Create(
            accountId: 1,
            new CreateCharacterCommand("基準", Sex: 1, Element: 1, Birth: 1, creatable.Id, Allocation),
            creatable,
            content.StartingPlaceId,
            content.StartingSubPlace,
            Start);
        return character with { JobId = job.Id };
    }

    private static BaseStats StatsAt(BaseStats start, JobGrowth growth, int level)
    {
        var levelsGained = level - 1;
        return new BaseStats(
            Strength: start.Strength + Expected(growth.Strength, levelsGained),
            Intelligence: start.Intelligence + Expected(growth.Intelligence, levelsGained),
            Life: start.Life + Expected(growth.Life, levelsGained),
            Vitality: start.Vitality + Expected(growth.Vitality, levelsGained),
            Agility: start.Agility + Expected(growth.Agility, levelsGained),
            Charisma: start.Charisma + Expected(growth.Charisma, levelsGained),
            Faith: start.Faith + Expected(growth.Faith, levelsGained));
    }

    private static int Expected(StatRange range, int levelsGained) => levelsGained * (range.Minimum + range.Maximum) / 2;
}
