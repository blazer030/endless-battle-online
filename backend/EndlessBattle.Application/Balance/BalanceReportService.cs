using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.Balance;

// 一次冒險的輸入。單挑與敏感度計算不需要執行冒險。
public sealed record BalanceAdventure(
    IGameContent Content,
    Character Character,
    JobDefinition Job,
    PlaceDefinition Place,
    IReadOnlyList<PlaceEncounter> Encounters,
    IReadOnlyList<EquippedSkill> Skills);

// 平衡報告：用內容與 Domain 的戰鬥、冒險模擬算出數字，只列數字、不判好壞。固定算 1 星：對戰與冒險都用不帶星數的預設。
// 參考角色（所有階級的職業）：不穿裝備，同一個地區各職業用同一份能力值——各職業照建角規則建角、每級成長取期望值 (min + max) / 2 累計後捨去，
// 到推薦等級下限的能力總和取平均，再照請求的分配方式分配；帶職業技能、固定亂數種子；每小時經驗從 0 元開始冒險固定時數
public sealed class BalanceReportService(Func<BalanceAdventure, long> simulateAdventure) : IBalanceReportBuilder
{
    public BalanceReportService() : this(SimulateAdventure) { }

    public const int Seed = 20261104;
    public const double SimulatedHours = 8;

    private static readonly DateTimeOffset Start = new(2026, 11, 4, 0, 0, 0, TimeSpan.Zero);

    public BalanceReport Build(IGameContent content, BalanceReportOptions options) => Build(content, options, [options.StatProfile])[0];

    // 同一份內容、同一組選項下每一種分配方式各一份報告（忽略 options.StatProfile）；能力敏感度不看分配方式，只算一次、各份共用
    public IReadOnlyList<BalanceReport> Build(IGameContent content, BalanceReportOptions options, IReadOnlyList<BalanceStatProfile> profiles)
    {
        var profileCodes = BalanceStatProfile.All.Select(profile => profile.Code).ToList();

        var cells = profiles.Distinct().ToDictionary(profile => profile, profile => MatchupCells(content, content.AllJobs, options with { StatProfile = profile }));
        var sensitivities = Sensitivities(content, cells.GetValueOrDefault(BalanceStatProfile.Balanced), options);

        return profiles.Select(profile => new BalanceReport(
            new BalanceAssumptions(
                Seed,
                SimulatedHours,
                options.SkillLevel,
                options.DuelsPerMonster,
                options.SensitivityDuelsPerMonster,
                StatSensitivity.Increase,
                profile.Code,
                profileCodes),
            cells[profile].Select(cell => Matchup(content, cell)).ToList(),
            sensitivities)).ToList();
    }

    // 職業對照的一格：參考角色、技能、要單挑的怪與單挑結果；參考角色不穿裝備
    private sealed record MatchupCell(
        PlaceDefinition Place,
        IReadOnlyList<PlaceEncounter> PlaceEncounters,
        int StatTotal,
        JobDefinition Job,
        Character Character,
        IReadOnlyList<EquippedSkill> Skills,
        IReadOnlyList<MetMonster> DuelMonsters,
        DuelTotals Duels);

    private static List<MatchupCell> MatchupCells(IGameContent content, IReadOnlyList<JobDefinition> jobs, BalanceReportOptions options)
    {
        var cells = new List<MatchupCell>();
        foreach (var place in content.AllPlaces)
        {
            var encounters = content.EncountersOf(place.Id);
            if (encounters.Count == 0)
            {
                continue;
            }

            var level = ReferenceLevel(place);
            var statTotal = StatTotal(content, level);
            var stats = options.StatProfile.Spread(statTotal);
            foreach (var job in jobs)
            {
                var character = ReferenceAt(content, job, place, level, stats);
                var skills = Loadout(content.SkillsOf(job.Id), options.SkillLevel);
                var duelMonsters = DuelMonsters(encounters, character);
                cells.Add(new MatchupCell(
                    place, encounters, statTotal, job, character, skills, duelMonsters, Duel(character, job, skills, duelMonsters, options.DuelsPerMonster)));
            }
        }

        return cells;
    }

    private MatchupRow Matchup(IGameContent content, MatchupCell cell) => new(
        cell.Place.Id,
        cell.Place.Name,
        cell.StatTotal,
        cell.Job.Id,
        cell.Job.Name,
        cell.Duels.WinRate,
        cell.Duels.DamagePerSecond,
        cell.Duels.RoundsSurvived,
        simulateAdventure(new BalanceAdventure(content, cell.Character, cell.Job, cell.Place, cell.PlaceEncounters, cell.Skills)) / SimulatedHours);

    // 能力清單取自 Domain 的 BaseStat；參考角色固定用平均分配（不跟請求的分配方式），每項只加裸點，只重跑單挑。
    // 加之前也用敏感度的場數打（有平均分配的職業對照、場數又相同時直接沿用），前後才比得起來
    private static List<SensitivityRow> Sensitivities(IGameContent content, IReadOnlyList<MatchupCell>? balancedCells, BalanceReportOptions options)
    {
        var count = options.SensitivityDuelsPerMonster;
        var references = balancedCells is not null && count == options.DuelsPerMonster
            ? balancedCells
            : MatchupCells(content, content.AllJobs, options with { StatProfile = BalanceStatProfile.Balanced, DuelsPerMonster = count });
        var rows = new List<SensitivityRow>();
        foreach (var job in content.AllJobs)
        {
            var jobCells = references.Where(cell => cell.Job.Id == job.Id).ToList();
            foreach (var stat in Enum.GetValues<BaseStat>())
            {
                var places = jobCells.Select(cell =>
                {
                    var value = cell.Character.Base.Of(stat);
                    var raised = cell.Character with { Base = cell.Character.Base.With(stat, value + StatSensitivity.RaiseBy(value)) };
                    return (cell.Duels, Duel(raised, job, cell.Skills, cell.DuelMonsters, count));
                }).ToList();
                var change = StatSensitivity.Change(places);
                rows.Add(new SensitivityRow(job.Id, job.Name, BaseStatCode.Of(stat), change.DamagePerSecond, change.RoundsSurvived, change.WinRate));
            }
        }

        return rows;
    }

    // 沒有進行中任務時，第一個子地區擲任何骰點都可能遇到的怪（沒有子地區就是全部）；NPC 不戰鬥，不算。
    // 等級用這隻怪在整個地點的列合起來的區間（不分區的規則）取中間
    private static List<MetMonster> DuelMonsters(IReadOnlyList<PlaceEncounter> encounters, Character character)
    {
        var encountered = Enumerable.Range(0, 101)
            .SelectMany(roll => MonsterPool.Candidates(encounters, character.PlaceId, character.SubPlace, roll))
            .Select(candidate => candidate.Monster.Id)
            .ToHashSet();
        var middleLevels = PlaceMonsters.For(encounters, character.PlaceId, subPlace: null)
            .ToDictionary(monster => monster.Monster.Id, monster => monster.MiddleLevel);
        return encounters
            .Select(encounter => encounter.Monster)
            .DistinctBy(monster => monster.Id)
            .Where(monster => !monster.Npc && encountered.Contains(monster.Id))
            .Select(monster => new MetMonster(monster, middleLevels[monster.Id]))
            .ToList();
    }

    // 參考角色不套等級獎勵（規格 job-mastery-rewards：平衡報告這次不套）
    private static readonly IReadOnlyList<JobBonus> NoLevelBonuses = [];

    // 每隻怪各打固定場數，每場都滿 HP、滿 SP 開打；不帶補給、寵物，不逃跑，技能的金錢消耗不限；一格用一個固定種子
    private static DuelTotals Duel(
        Character character, JobDefinition job, IReadOnlyList<EquippedSkill> skills, IReadOnlyList<MetMonster> monsters, int duelsPerMonster)
    {
        var derived = DerivedStats.From(character, job, NoLevelBonuses);
        var player = CombatBridge.ToCombatant(character with { HealthPoints = derived.MaxHealthPoints, ManaPoints = derived.MaxManaPoints }, job, NoLevelBonuses);
        var random = new SeededRandom(Seed);
        int duels = 0, wins = 0, rounds = 0;
        long damage = 0, healthPointsLost = 0;
        var seconds = 0.0;
        foreach (var met in monsters)
        {
            var monster = met.Monster.AtLevel(met.Level);
            for (var duel = 0; duel < duelsPerMonster; duel++)
            {
                var outcome = WogBattle.Run(
                    player, CombatantState.From(monster, met.Level), skills, potions: null, random, pet: null, monsterSkills: monster.Skills);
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

    // 帶技能冒險固定時數，只取經驗總和。用預設倍率：估的是一直看著的節奏，沒在看時約為它的七到八成，戰鬥越久越接近看著的節奏
    private static long SimulateAdventure(BalanceAdventure adventure)
    {
        var derived = DerivedStats.From(adventure.Character, adventure.Job, NoLevelBonuses);
        var character = adventure.Character with { HealthPoints = derived.MaxHealthPoints, ManaPoints = derived.MaxManaPoints };

        var run = AdventureSimulator.Run(
            character,
            adventure.Job,
            NoLevelBonuses,
            adventure.Place,
            adventure.Encounters,
            adventure.Content.GetItem,
            adventure.Skills,
            Start,
            Start.AddHours(SimulatedHours),
            new SeededRandom(Seed),
            // 平衡報告只看經驗；熟練度從 0 起算、不帶奧義；不輸出事件（8 小時每場都留事件只是拖慢報告）
            proficiency: 0,
            masterySkillName: null,
            EquipmentBonus.Zero,
            reportEvents: false,
            experienceMultiplier: adventure.Content.GetArea(adventure.Place.AreaId).ExperienceMultiplier);
        return run.Summary.Experience;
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

    // 各職業照原本算法（建角起始值＋成長期望值累計到該等級）的四項能力總和，取所有職業的平均、四捨五入
    private static int StatTotal(IGameContent content, int level) =>
        (int)Math.Round(
            content.AllJobs.Average(job => Sum(StatsAt(Create(content, job).Base, job.Growth, level))),
            MidpointRounding.AwayFromZero);

    private static int Sum(BaseStats stats) => Enum.GetValues<BaseStat>().Sum(stats.Of);

    private static int ReferenceLevel(PlaceDefinition place) => Math.Max(1, place.Recommended.Minimum);

    // 某地區、某職業的參考角色（不穿裝備）
    public static Character ReferenceCharacter(IGameContent content, JobDefinition job, PlaceDefinition place, BalanceStatProfile profile)
    {
        var level = ReferenceLevel(place);
        return ReferenceAt(content, job, place, level, profile.Spread(StatTotal(content, level)));
    }

    // 等級只影響規則裡看等級的地方（例如經驗），能力值一律用這個地區的那一份
    private static Character ReferenceAt(IGameContent content, JobDefinition job, PlaceDefinition place, int level, BaseStats stats)
    {
        var character = Create(content, job);
        var (maxHealthPoints, maxManaPoints) = ReferenceMaximums(content, job, level);
        return character with
        {
            Level = level,
            NextLevelExperience = level == 1 ? character.NextLevelExperience : ExperienceCurve.NextLevelExperienceFor(level),
            Base = stats,
            BaseMaxHealthPoints = maxHealthPoints,
            BaseMaxManaPoints = maxManaPoints,
            Money = 0,
            PlaceId = place.Id,
            SubPlace = place.HasSubPlaces ? place.SubPlaces[0].Index : null,
        };
    }

    // 參考角色的基礎 HP、SP 上限：初階祖先的起始值＋本職業每級成長的中間值 ×（等級 − 1），捨去；與能力分配無關
    private static (int MaxHealthPoints, int MaxManaPoints) ReferenceMaximums(IGameContent content, JobDefinition job, int level)
    {
        var ancestor = job;
        while (ancestor.ParentId is { } parentId)
        {
            ancestor = content.GetJob(parentId);
        }

        var starting = ancestor.Starting ?? throw new InvalidOperationException($"初階職業 {ancestor.Id} 沒有起始 HP、SP");
        var levelsGained = level - 1;
        return (
            starting.MaxHealthPoints + Expected(job.Growth.MaxHealthPoints, levelsGained),
            starting.MaxManaPoints + Expected(job.Growth.MaxManaPoints, levelsGained));
    }

    // 建角只收初階職業；進階職業借第一個初階職業建角再換成自己（只取建角的能力總和：主能力換了總和也一樣是 45；參考角色的能力值另外指定），當作一開始就是這個職業
    private static Character Create(IGameContent content, JobDefinition job)
    {
        var creatable = job.Tier == CharacterFactory.StartingJobTier
            ? job
            : content.AllJobs.First(candidate => candidate.Tier == CharacterFactory.StartingJobTier);
        var character = CharacterFactory.Create(
            accountId: 1,
            new CreateCharacterCommand("基準", Sex: 1, Birth: 1, creatable.Id),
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
            Agility: start.Agility + Expected(growth.Agility, levelsGained),
            Spirit: start.Spirit + Expected(growth.Spirit, levelsGained));
    }

    private static int Expected(StatRange range, int levelsGained) => levelsGained * (range.Minimum + range.Maximum) / 2;
}
