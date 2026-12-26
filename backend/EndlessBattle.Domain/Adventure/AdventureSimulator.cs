using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Adventure;

public static class AdventureSimulator
{
    public const double MaxSimulatedSeconds = 86_400;

    // levelBonuses：角色在所有職業已達到的等級獎勵，整段推進中不變（只有裝備是否有效會算進升級新拿到的，見 equipmentAt）；
    // waitMultiplier：等待乘上的倍率，看著的節奏是 1，沒在看的時間用 BattleTiming.IdleWaitMultiplier；
    // reportEvents：沒在看的時間不輸出事件，只進摘要
    // experienceMultiplier：所在地點的大區經驗倍率，乘在打倒怪物的基本經驗上
    public static AdventureRun Run(
        Character character,
        JobDefinition job,
        IReadOnlyList<JobBonus> levelBonuses,
        PlaceDefinition place,
        IReadOnlyList<PlaceEncounter> encounters,
        Func<string, ItemDefinition> items,
        IReadOnlyList<EquippedSkill> skills,
        DateTimeOffset from,
        DateTimeOffset to,
        IRandomSource random,
        long proficiency,
        string? masterySkillName,
        EquipmentBonus? equipment = null,
        SupplyState? supply = null,
        IReadOnlyList<ActiveMission>? missions = null,
        AdventureCompanions? companions = null,
        IReadOnlyList<CharacterBuff>? buffs = null,
        IReadOnlyList<CharacterBuff>? lodgings = null,
        double waitMultiplier = 1,
        bool reportEvents = true,
        double experienceMultiplier = 1)
    {
        var simulation = new Simulation(
            character, job, levelBonuses, encounters, items, skills, from, random, proficiency, masterySkillName, equipment, supply, missions, companions, buffs, lodgings,
            new PlaceConditions(experienceMultiplier, place.Drops));
        var totalSeconds = (to - from).TotalSeconds;

        // 只要還有可用時間就開新的一輪，開打的戰鬥一律打完（可能超過可用時間）；不輸出事件時照樣結算
        while (simulation.Cursor < totalSeconds)
        {
            simulation.Round(reportEvents, waitMultiplier);
        }

        return simulation.Result();
    }

    // 看著的玩家要的一次遭遇：在 at 開始、只做一輪（開打前的住宿、NPC 遭遇，或一場戰鬥加收尾的住宿或間隔），事件從第 0 秒起算
    public static AdventureRun Encounter(
        Character character,
        JobDefinition job,
        IReadOnlyList<JobBonus> levelBonuses,
        IReadOnlyList<PlaceEncounter> encounters,
        Func<string, ItemDefinition> items,
        IReadOnlyList<EquippedSkill> skills,
        DateTimeOffset at,
        IRandomSource random,
        long proficiency,
        string? masterySkillName,
        EquipmentBonus? equipment = null,
        SupplyState? supply = null,
        IReadOnlyList<ActiveMission>? missions = null,
        AdventureCompanions? companions = null,
        IReadOnlyList<CharacterBuff>? buffs = null,
        IReadOnlyList<CharacterBuff>? lodgings = null,
        PlaceConditions? conditions = null)
    {
        var simulation = new Simulation(
            character, job, levelBonuses, encounters, items, skills, at, random, proficiency, masterySkillName, equipment, supply, missions, companions, buffs, lodgings,
            conditions ?? PlaceConditions.Plain);
        simulation.Round(keepEvents: true, waitMultiplier: 1);
        return simulation.Result();
    }

    // 一次結算：先結算沒在看的時間（idleFrom 到 idleUntil，等待乘 IdleWaitMultiplier、不輸出事件），
    // 再在 openAt 開一次遭遇（看著的節奏、輸出事件）——只在 openAt 不早於看著時最早能開打的時刻：
    // 沒在看的時間有結算到東西時是它最後一段等待開始＋基本秒數，否則是 settledAt。兩段接在同一份狀態上
    public static AdventureRun Settle(
        Character character,
        JobDefinition job,
        IReadOnlyList<JobBonus> levelBonuses,
        IReadOnlyList<PlaceEncounter> encounters,
        Func<string, ItemDefinition> items,
        IReadOnlyList<EquippedSkill> skills,
        DateTimeOffset settledAt,
        DateTimeOffset idleFrom,
        DateTimeOffset idleUntil,
        DateTimeOffset? openAt,
        IRandomSource random,
        long proficiency,
        string? masterySkillName,
        EquipmentBonus? equipment = null,
        SupplyState? supply = null,
        IReadOnlyList<ActiveMission>? missions = null,
        AdventureCompanions? companions = null,
        IReadOnlyList<CharacterBuff>? buffs = null,
        IReadOnlyList<CharacterBuff>? lodgings = null,
        PlaceConditions? conditions = null,
        Func<Character, long, EquipmentBonus>? equipmentAt = null,
        Func<Character, long, IReadOnlyList<EquippedSkill>>? skillsAt = null)
    {
        var simulation = new Simulation(
            character, job, levelBonuses, encounters, items, skills, idleFrom, random, proficiency, masterySkillName, equipment, supply, missions, companions, buffs, lodgings,
            conditions ?? PlaceConditions.Plain, equipmentAt, skillsAt);
        var idleSeconds = (idleUntil - idleFrom).TotalSeconds;
        while (simulation.Cursor < idleSeconds)
        {
            simulation.Round(keepEvents: false, BattleTiming.IdleWaitMultiplier);
        }

        if (openAt is { } at && at >= (simulation.ReadyAt ?? settledAt))
        {
            simulation.StartAt(at);
            simulation.Round(keepEvents: true, waitMultiplier: 1);
        }

        return simulation.Result();
    }

    // 一次推進的狀態；一輪是開打前的住宿、NPC 遭遇，或一場戰鬥加收尾的住宿或間隔
    private sealed class Simulation
    {
        private readonly JobDefinition job;
        private readonly IReadOnlyList<JobBonus> levelBonuses;
        private readonly IReadOnlyList<PlaceEncounter> encounters;
        private readonly Func<string, ItemDefinition> items;
        private IReadOnlyList<EquippedSkill> skills;
        private readonly IRandomSource random;
        private readonly string? masterySkillName;
        private readonly IReadOnlyList<CharacterBuff> buffs;
        private readonly IReadOnlyList<CharacterBuff> lodgings;
        private readonly PlaceConditions conditions;
        private readonly CarriedPet? carriedPet;
        private readonly int petCount;
        private EquipmentBonus bonus;
        private readonly Func<Character, long, EquipmentBonus> equipmentAt;
        private readonly Func<Character, long, IReadOnlyList<EquippedSkill>> skillsAt;
        private readonly bool usesSkillPoints;
        private readonly long startingProficiency;
        private readonly List<BattleEvent> events = [];
        private readonly List<string> droppedItemIds = [];
        private readonly List<LevelUpEvent> levelUps = [];
        private Character character;
        private SupplyState? supply;
        private IReadOnlyList<ActiveMission> missions;
        private long proficiency;
        private bool eventsCoverAll = true;
        private int fights, wins, losses, timeouts, escapes, levelsGained, skillsCast, potionsUsed, missionKills, rests, restPenalties;
        private long experienceTotal, moneyTotal, restCost;
        private BattleEvent? closingWait;

        public Simulation(
            Character character,
            JobDefinition job,
            IReadOnlyList<JobBonus> levelBonuses,
            IReadOnlyList<PlaceEncounter> encounters,
            Func<string, ItemDefinition> items,
            IReadOnlyList<EquippedSkill> skills,
            DateTimeOffset from,
            IRandomSource random,
            long proficiency,
            string? masterySkillName,
            EquipmentBonus? equipment,
            SupplyState? supply,
            IReadOnlyList<ActiveMission>? missions,
            AdventureCompanions? companions,
            IReadOnlyList<CharacterBuff>? buffs,
            IReadOnlyList<CharacterBuff>? lodgings,
            PlaceConditions conditions,
            Func<Character, long, EquipmentBonus>? equipmentAt = null,
            Func<Character, long, IReadOnlyList<EquippedSkill>>? skillsAt = null)
        {
            this.character = character;
            this.job = job;
            this.levelBonuses = levelBonuses;
            this.encounters = encounters;
            this.items = items;
            this.skills = skills;
            origin = from;
            this.random = random;
            this.proficiency = proficiency;
            startingProficiency = proficiency;
            this.masterySkillName = masterySkillName;
            this.supply = supply;
            this.missions = missions ?? [];
            // 密藥與房型加成依每場的開打時刻判斷是否生效，不擲骰；都沒有時擲骰序列不變
            this.buffs = buffs ?? [];
            this.lodgings = lodgings ?? [];
            this.conditions = conditions;
            carriedPet = companions?.CarriedPet;
            petCount = companions?.PetCount ?? 0;
            // 開始時的裝備加成；null 表示沒有裝備
            bonus = equipment ?? EquipmentBonus.Zero;
            // 升級後用當下的角色與熟練度重算（失效的裝備可能恢復有效），回滿與接著的戰鬥、住宿都用新的
            this.equipmentAt = equipmentAt ?? ((_, _) => bonus);
            // 技能欄同理：武器恢復有效後，附帶技能從下一場起發動
            this.skillsAt = skillsAt ?? ((_, _) => this.skills);
            // 死亡、HP 低於門檻，或（有主動技能時）SP 低於門檻，先住宿再開打；被動與武器附帶的技能不耗 SP，不看 SP 門檻
            usesSkillPoints = skills.Any(skill => skill.Skill.Type == SkillType.Active && skill.Slot != SkillLoadout.WeaponSlot);
        }

        // 秒數的起點；開遭遇時移到開遭遇的時刻，事件從那裡的第 0 秒起算
        private DateTimeOffset origin;

        public double Cursor { get; private set; }

        // 看著時最早能開下一場的時刻：最後一段等待開始＋基本秒數；還沒有等待時 null
        public DateTimeOffset? ReadyAt => closingWait switch
        {
            IntervalEvent interval => origin.AddSeconds(interval.AtSeconds + interval.WaitSeconds),
            RestEvent rest => origin.AddSeconds(rest.AtSeconds + rest.WaitSeconds),
            _ => null,
        };

        public void StartAt(DateTimeOffset at)
        {
            origin = at;
            Cursor = 0;
        }

        private bool NeedsRest(Character state) => RestRules.ShouldRest(state, DerivedStats.From(state, job, levelBonuses, bonus), usesSkillPoints);

        // 等待的事件一律寫基本秒數；下一場在乘過倍率之後才開
        private void SettleRest(bool keepEvent, double waitMultiplier)
        {
            var rest = Hotel.Rest(character, bonus);
            character = rest.Character;
            rests++;
            restCost += rest.Cost;
            restPenalties += rest.ExperiencePenalty ? 1 : 0;
            var restEvent = new RestEvent(Cursor, rest.Cost, rest.ExperiencePenalty, rest.WaitSeconds, rest.Defeated);
            closingWait = restEvent;
            if (keepEvent)
            {
                events.Add(restEvent);
            }

            Cursor += rest.WaitSeconds * waitMultiplier;
        }

        public void Round(bool keepEvents, double waitMultiplier)
        {
            // 一開始就符合住宿條件：先住宿再開打
            if (NeedsRest(character))
            {
                SettleRest(keepEvents, waitMultiplier);
                return;
            }

            // 任務怪只在其任務尚未達成且未過期時出現；任務邏輯不擲骰，沒有任務怪時擲骰序列不變
            var fightStartsAt = origin.AddSeconds(Cursor);
            var spawnable = KillCounter.SpawnableMissionIds(missions, fightStartsAt);
            var encounter = MonsterPool.Pick(encounters, character.PlaceId, character.SubPlace, random, spawnable, conditions.Stars, conditions.LevelBonus);
            var definition = encounter.Monster.AtLevel(encounter.Level);

            // NPC 不戰鬥、沒有報酬、不算場次，也不再擲骰；目標未滿才計入任務
            if (definition.Npc)
            {
                var met = KillCounter.Apply(missions, new Kill(definition.Id, encounter.Level, character.PlaceId, fightStartsAt));
                missions = met.Missions;
                missionKills += met.Advanced.Count;
                var npcInterval = new IntervalEvent(Cursor, BattleTiming.FightIntervalSeconds);
                closingWait = npcInterval;
                if (keepEvents)
                {
                    events.Add(new NpcEncounterEvent(Cursor, definition.Id, definition.Name, definition.NpcMessage));
                    events.AddRange(ProgressEvents(met, definition, Cursor));
                    events.Add(npcInterval);
                }

                Cursor += BattleTiming.FightIntervalSeconds * waitMultiplier;
                return;
            }

            var player = Buffs.ApplyTo(CombatBridge.ToCombatant(character, job, levelBonuses, bonus), buffs, fightStartsAt, lodgings);
            var monster = CombatantState.From(definition, encounter.Level);
            // 補給的剩餘數量一場接一場帶下去；每場的 9 次上限由戰鬥自己重新計算
            var pet = carriedPet?.ToBattlePet(player);
            var outcome = WogBattle.Run(
                player, monster, skills, supply, random, pet, character.Settings.EscapeHealthPointsPercent, character.Money, definition.Skills);
            supply = outcome.Supply;
            var fightStart = Cursor;
            var fightEnd = fightStart + outcome.Events[^1].AtSeconds;
            fights++;
            // 只有略去戰鬥才算事件不完整；略去的若只是住宿，前端從戰鬥事件就能接上
            eventsCoverAll &= keepEvents;

            if (keepEvents)
            {
                events.Add(new EncounterEvent(fightStart, definition.Id, definition.Name, encounter.Level, monster.MaxHealthPoints, monster.MaxHealthPoints,
                    player.HealthPoints, player.MaxHealthPoints, player.ManaPoints, player.MaxManaPoints, carriedPet?.Pet.Name, carriedPet?.Pet.MonsterId)
                {
                    MonsterElement = definition.Element,
                    PetElement = carriedPet?.Species.Element,
                    PetLevel = carriedPet?.Pet.Level,
                    PetMaxHealthPoints = pet?.State.MaxHealthPoints,
                    PetOnField = pet is null ? null : false,
                });
                foreach (var battleEvent in outcome.Events)
                {
                    events.Add(battleEvent with { AtSeconds = battleEvent.AtSeconds + fightStart });
                }
            }

            // 施放與喝補給次數不論事件是否保留都要計入；持續傷害的結算與觸發的效果不算施放
            foreach (var battleEvent in outcome.Events)
            {
                if (battleEvent is SkillEvent { Caster: CombatSide.Player, Lasting: false, Triggered: false })
                {
                    skillsCast++;
                }
                else if (battleEvent is PotionEvent)
                {
                    potionsUsed++;
                }
            }

            character = character with { HealthPoints = outcome.Player.HealthPoints, ManaPoints = outcome.Player.ManaPoints, Money = character.Money - outcome.MoneySpent };

            long experience = 0, money = 0;
            IReadOnlyList<string> dropped = [];
            switch (outcome.Winner)
            {
                case null when outcome.Escaped:
                    // 逃跑：計入敗場、沒有任何報酬；HP 不歸零，不算死亡
                    losses++;
                    escapes++;
                    break;
                case CombatSide.Player:
                    wins++;
                    // 經驗密藥只乘勝場的經驗；經驗與金錢照遇到的等級放大，不擲骰
                    experience = Buffs.Scale(
                        RewardFormulas.Experience(encounter.Monster, encounter.Level, conditions.ExperienceMultiplier),
                        Buffs.Multiplier(buffs, BuffKind.Experience, fightStartsAt, lodgings));
                    money = RewardFormulas.Money(encounter.Monster, encounter.Level);
                    // 先擲怪物的掉落、再擲地點的；升級的擲骰在掉落之後
                    dropped = [.. DropRoller.Roll(definition.Drops, encounter.Level, random), .. DropRoller.Roll(conditions.Drops, encounter.Level, random)];
                    break;
                case CombatSide.Monster:
                    // 死亡沒有懲罰，HP 留在 0，下一場前住宿
                    losses++;
                    break;
                default:
                    // 超限：部分經驗，沒有金錢，不計敗場
                    timeouts++;
                    experience = RewardFormulas.TimeoutExperience(
                        RewardFormulas.Experience(encounter.Monster, encounter.Level, conditions.ExperienceMultiplier), monster.MaxHealthPoints, outcome.DamageDealtToMonster);
                    break;
            }

            if (outcome.Winner == CombatSide.Player || experience > 0)
            {
                if (keepEvents)
                {
                    IReadOnlyList<DropResult> results = dropped.Count == 0
                        ? Array.Empty<DropResult>()
                        : dropped.Select(itemId => new DropResult(itemId, items(itemId).Name, 1, Discarded: false)).ToList();
                    events.Add(new RewardEvent(fightEnd, experience, money, results));
                }

                droppedItemIds.AddRange(dropped);

                // 只有勝場計入任務；擊殺時刻以打完的時間判斷每日任務是否過期
                if (outcome.Winner == CombatSide.Player)
                {
                    var kill = KillCounter.Apply(missions, new Kill(definition.Id, encounter.Level, character.PlaceId, origin.AddSeconds(fightEnd)));
                    missions = kill.Missions;
                    missionKills += kill.Advanced.Count;
                    if (keepEvents)
                    {
                        events.AddRange(ProgressEvents(kill, definition, fightEnd));
                    }
                }

                experienceTotal += experience;
                moneyTotal += money;
                character = character with { Experience = character.Experience + experience, Money = character.Money + money };
                // 升級給的熟練度乘這一場開打時刻的 JobExperience 倍率，逐級封頂（規格 elixir-buffs）
                var levelUp = LevelUp.Apply(
                    character, job, equipmentAt, random, fightEnd, proficiency, Buffs.Multiplier(buffs, BuffKind.JobExperience, fightStartsAt, lodgings), masterySkillName);
                proficiency += levelUp.Proficiency;
                character = levelUp.Character;
                if (levelUp.Equipment is { } leveledEquipment)
                {
                    bonus = leveledEquipment;
                    skills = skillsAt(character, proficiency);
                }

                levelsGained += levelUp.Events.Count;
                levelUps.AddRange(levelUp.Events);
                if (keepEvents)
                {
                    events.AddRange(levelUp.Events);
                }
            }

            // 打完要住宿時，住宿從戰鬥結束那一刻開始、跟這場在同一次結算（就算這場打到可用時間之後），不先等場間的 5 秒
            Cursor += outcome.DurationSeconds;
            if (NeedsRest(character))
            {
                SettleRest(keepEvents, waitMultiplier);
            }
            else
            {
                var interval = new IntervalEvent(Cursor, BattleTiming.FightIntervalSeconds);
                closingWait = interval;
                if (keepEvents)
                {
                    events.Add(interval);
                }

                Cursor += BattleTiming.FightIntervalSeconds * waitMultiplier;
            }
        }

        public AdventureRun Result()
        {
            var summary = new AdvanceSummary(fights, wins, losses, timeouts, experienceTotal, moneyTotal, proficiency - startingProficiency, levelsGained, skillsCast, PotionsUsed: potionsUsed, MissionKills: missionKills, Escapes: escapes,
                Rests: rests, RestCost: restCost, RestPenalties: restPenalties);
            IReadOnlyList<JobGain> jobGains = proficiency > startingProficiency ? [new JobGain(job.Id, proficiency - startingProficiency)] : [];
            return new AdventureRun(
                events, summary, character, jobGains, Cursor, eventsCoverAll, droppedItemIds, supply?.Quantity, missions)
            {
                Origin = origin,
                ClosingWait = closingWait,
                LevelUps = levelUps,
                CarriedPet = carriedPet is null ? null : PetCare.AfterWins(carriedPet.Pet, wins),
            };
        }
    }

    private static IEnumerable<MissionProgressEvent> ProgressEvents(KillResult result, MonsterDefinition monster, double atSeconds) =>
        result.Advanced.Select(mission =>
        {
            var target = mission.Targets.First(candidate => candidate.MonsterId == monster.Id);
            return new MissionProgressEvent(
                atSeconds, mission.MissionId, mission.Title, target.MonsterId, monster.Name, target.Progress, target.Required, mission.RequiresDelivery, mission.TargetsFull, mission.SkillTooLow);
        });
}
