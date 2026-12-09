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
    public const double CatchUpWindowSeconds = 30;
    public const double MaxSimulatedSeconds = 86_400;

    // levelBonuses：角色在所有職業已達到的等級獎勵，整段推進中不變
    public static AdventureRun Run(
        Character character,
        JobDefinition job,
        IReadOnlyList<JobBonus> levelBonuses,
        PlaceDefinition place,
        IReadOnlyList<MonsterDefinition> placeMonsters,
        Func<string, ItemDefinition> items,
        IReadOnlyList<EquippedSkill> skills,
        DateTimeOffset from,
        DateTimeOffset to,
        IRandomSource random,
        EquipmentBonus? equipment = null,
        SupplyState? supply = null,
        IReadOnlyList<ActiveMission>? missions = null,
        AdventureCompanions? companions = null,
        IReadOnlyList<CharacterBuff>? buffs = null,
        IReadOnlyList<CharacterBuff>? lodgings = null,
        long proficiency = 0,
        string? masterySkillName = null)
    {
        missions ??= [];
        // 密藥與房型加成依每場的開打時刻判斷是否生效，不擲骰；都沒有時擲骰序列不變
        buffs ??= [];
        lodgings ??= [];
        var carriedPet = companions?.CarriedPet;
        var capture = companions?.Capture;
        var petCount = companions?.PetCount ?? 0;
        var captured = new List<CapturedPet>();
        // 裝備在整段推進中不變；null 表示沒有裝備
        var bonus = equipment ?? EquipmentBonus.Zero;
        var totalSeconds = (to - from).TotalSeconds;
        var windowStart = totalSeconds - CatchUpWindowSeconds;
        var events = new List<BattleEvent>();
        var droppedItemIds = new List<string>();
        var levelUps = new List<LevelUpEvent>();
        var eventsCoverAll = true;
        int fights = 0, wins = 0, losses = 0, timeouts = 0, escapes = 0, levelsGained = 0, skillsCast = 0, potionsUsed = 0, missionKills = 0, rests = 0, restPenalties = 0;
        long experienceTotal = 0, moneyTotal = 0, restCost = 0;
        var startingProficiency = proficiency;
        var cursor = 0.0;
        BattleEvent? closingWait = null;
        // 死亡、HP 低於門檻，或（有主動技能時）SP 低於門檻，先住宿再開打；被動與武器附帶的技能不耗 SP，不看 SP 門檻
        var usesSkillPoints = skills.Any(skill => skill.Skill.Type == SkillType.Active && skill.Slot != SkillLoadout.WeaponSlot);
        bool NeedsRest(Character state) => RestRules.ShouldRest(state, DerivedStats.From(state, job, levelBonuses, bonus), usesSkillPoints);

        void SettleRest(bool keepEvent)
        {
            var rest = Hotel.Rest(character, bonus);
            character = rest.Character;
            rests++;
            restCost += rest.Cost;
            restPenalties += rest.ExperiencePenalty ? 1 : 0;
            var restEvent = new RestEvent(cursor, rest.Cost, rest.ExperiencePenalty, rest.WaitSeconds, rest.Defeated);
            closingWait = restEvent;
            if (keepEvent)
            {
                events.Add(restEvent);
            }

            cursor += rest.WaitSeconds;
        }

        // 只要還有可用時間就開新的一場，開打的戰鬥一律打完（可能超過可用時間）
        while (cursor < totalSeconds)
        {
            // 事件以整場為單位取捨；窗口外的場次照樣結算，只是不輸出事件
            var keepEvents = cursor >= windowStart;

            // 一開始就符合住宿條件：先住宿再開打
            if (NeedsRest(character))
            {
                SettleRest(keepEvents);
                continue;
            }

            // 任務怪只在其任務尚未達成且未過期時出現；任務邏輯不擲骰，沒有任務怪時擲骰序列不變
            var fightStartsAt = from.AddSeconds(cursor);
            var spawnable = KillCounter.SpawnableMissionIds(missions, fightStartsAt);
            var definition = MonsterPool.Pick(placeMonsters, character.PlaceId, character.SubPlace, random, spawnable);

            // NPC 不戰鬥、沒有報酬、不算場次，也不再擲骰；目標未滿才計入任務
            if (definition.Npc)
            {
                var met = KillCounter.Apply(missions, definition.Id, fightStartsAt);
                missions = met.Missions;
                missionKills += met.Advanced.Count;
                var npcInterval = new IntervalEvent(cursor, BattleTiming.FightIntervalSeconds);
                closingWait = npcInterval;
                if (keepEvents)
                {
                    events.Add(new NpcEncounterEvent(cursor, definition.Id, definition.Name, definition.NpcMessage));
                    events.AddRange(ProgressEvents(met, definition, cursor));
                    events.Add(npcInterval);
                }

                cursor += BattleTiming.FightIntervalSeconds;
                continue;
            }

            var player = Buffs.ApplyTo(CombatBridge.ToCombatant(character, job, levelBonuses, bonus), buffs, fightStartsAt, lodgings);
            var monster = CombatantState.From(definition);
            // 寵物每場重新建立，代擋量不帶到下一場
            var pet = carriedPet is null ? null : PetBattle.ToCombatant(carriedPet, player, monster);
            // 補給的剩餘數量一場接一場帶下去；每場的 9 次上限由戰鬥自己重新計算
            var outcome = WogBattle.Run(
                player, monster, skills, supply, random, pet, character.Settings.EscapeHealthPointsPercent, character.Money, definition.Skills);
            supply = outcome.Supply;
            var fightStart = cursor;
            var fightEnd = fightStart + outcome.Events[^1].AtSeconds;
            fights++;
            // 只有略去戰鬥才算事件不完整；略去的若只是住宿，前端從戰鬥事件就能接上
            eventsCoverAll &= keepEvents;

            if (keepEvents)
            {
                events.Add(new EncounterEvent(fightStart, definition.Id, definition.Name, definition.Level, definition.HealthPoints, definition.HealthPoints,
                    player.HealthPoints, player.MaxHealthPoints, player.ManaPoints, player.MaxManaPoints, carriedPet?.Name, carriedPet?.MonsterId, pet?.Guard));
                foreach (var battleEvent in outcome.Events)
                {
                    events.Add(battleEvent with { AtSeconds = battleEvent.AtSeconds + fightStart });
                }
            }

            // 施放與喝補給次數不論事件是否保留都要計入；持續傷害的結算不算施放
            foreach (var battleEvent in outcome.Events)
            {
                if (battleEvent is SkillEvent { Caster: CombatSide.Player, Lasting: false })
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
                    // 經驗密藥只乘勝場的經驗，在擲骰之後套用
                    experience = Buffs.Scale(
                        RewardFormulas.Experience(definition, definition.HealthPoints, character.Level, killed: true, random),
                        Buffs.Multiplier(buffs, BuffKind.Experience, fightStartsAt, lodgings));
                    money = RewardFormulas.Money(definition, random);
                    // 擲骰順序：經驗 → 金錢 → 掉落，升級的擲骰在掉落之後
                    dropped = DropRoller.Roll(definition.Drops, random);
                    break;
                case CombatSide.Monster:
                    // 死亡沒有懲罰，HP 留在 0，下一場前住宿
                    losses++;
                    break;
                default:
                    // 超限：部分經驗，沒有金錢，不計敗場
                    timeouts++;
                    experience = RewardFormulas.TimeoutExperience(definition, outcome.DamageDealtToMonster, character.Level, random);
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

                // 捕捉在掉落之後、任務與升級之前；攜帶寵物時不捕捉。這次捕到的也算進寵物上限
                if (outcome.Winner == CombatSide.Player && carriedPet is null && capture is { Quantity: > 0 })
                {
                    var roll = PetCapture.Roll(capture, definition, petCount + captured.Count, from.AddSeconds(fightEnd), random);
                    capture = roll.Capture;
                    if (roll.Captured is not null)
                    {
                        captured.Add(roll.Captured);
                    }

                    if (keepEvents && (roll.ItemBroken || roll.Captured is not null))
                    {
                        events.Add(new CaptureEvent(
                            fightEnd, capture.Name, roll.ItemBroken, roll.Captured?.MonsterId, roll.Captured is null ? null : definition.Name, capture.Quantity));
                    }
                }

                // 只有勝場計入任務；擊殺時刻以打完的時間判斷每日任務是否過期
                if (outcome.Winner == CombatSide.Player)
                {
                    var kill = KillCounter.Apply(missions, definition.Id, from.AddSeconds(fightEnd));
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
                    character, job, random, fightEnd, proficiency, Buffs.Multiplier(buffs, BuffKind.JobExperience, fightStartsAt, lodgings), masterySkillName);
                proficiency += levelUp.Proficiency;
                character = levelUp.Character;
                levelsGained += levelUp.Events.Count;
                levelUps.AddRange(levelUp.Events);
                if (keepEvents)
                {
                    events.AddRange(levelUp.Events);
                }
            }

            // 打完要住宿時，住宿從戰鬥結束那一刻開始、跟這場在同一次結算（就算這場打到可用時間之後），不先等場間的 5 秒
            cursor += outcome.DurationSeconds;
            if (NeedsRest(character))
            {
                SettleRest(keepEvents);
            }
            else
            {
                var interval = new IntervalEvent(cursor, BattleTiming.FightIntervalSeconds);
                closingWait = interval;
                if (keepEvents)
                {
                    events.Add(interval);
                }

                cursor += BattleTiming.FightIntervalSeconds;
            }
        }

        var summary = new AdvanceSummary(fights, wins, losses, timeouts, experienceTotal, moneyTotal, proficiency - startingProficiency, levelsGained, skillsCast, PotionsUsed: potionsUsed, MissionKills: missionKills, PetsCaptured: captured.Count, Escapes: escapes,
            Rests: rests, RestCost: restCost, RestPenalties: restPenalties);
        IReadOnlyList<JobGain> jobGains = proficiency > startingProficiency ? [new JobGain(job.Id, proficiency - startingProficiency)] : [];
        return new AdventureRun(
            events, summary, character, jobGains, cursor, eventsCoverAll, droppedItemIds, supply?.Quantity ?? capture?.Quantity, missions, captured)
        {
            ClosingWait = closingWait,
            LevelUps = levelUps,
        };
    }

    private static IEnumerable<MissionProgressEvent> ProgressEvents(KillResult result, MonsterDefinition monster, double atSeconds) =>
        result.Advanced.Select(mission =>
        {
            var target = mission.Targets.First(candidate => candidate.MonsterId == monster.Id);
            return new MissionProgressEvent(
                atSeconds, mission.MissionId, mission.Title, target.MonsterId, monster.Name, target.Progress, target.Required, mission.RequiresDelivery, mission.TargetsFull, mission.SkillTooLow);
        });
}
