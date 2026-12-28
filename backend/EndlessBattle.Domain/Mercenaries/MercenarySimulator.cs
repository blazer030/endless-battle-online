using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Mercenaries;

public enum MercenaryFightResult
{
    Won,
    Lost,
    Timeout,
}

public sealed record MercenaryFight(DateTimeOffset At, string MonsterId, MercenaryFightResult Result, long Experience, long Money, IReadOnlyList<string> Drops);

// Proficiency：這次傭兵戰鬥造成的升級實際加到現職的熟練度。
// Contract 為 null：次數用完、已解除僱用。DroppedItemIds 依場次順序，尚未套用到背包；Missions 是結算後各擊殺任務的狀態
public sealed record MercenaryRun(
    Character Character,
    int LevelsGained,
    MercenaryContract? Contract,
    IReadOnlyList<MercenaryFight> Fights,
    long Proficiency,
    IReadOnlyList<string> DroppedItemIds,
    IReadOnlyList<ActiveMission> Missions)
{
    // 傭兵戰鬥造成的每一級，依升級順序；升級回報用
    public IReadOnlyList<LevelUpEvent> LevelUps { get; init; } = [];
}

// WOG fire_mercenary：每 100 秒一場，以角色當下的能力滿 HP／SP 出戰，不用補給、不住宿
public static class MercenarySimulator
{
    private static readonly TimeSpan Interval = TimeSpan.FromSeconds(MercenaryRules.FightIntervalSeconds);

    // contract 必須是出擊中；encounters 為該地區與全域的遭遇列，這裡排除全域的列、不分子地區
    // levelBonuses：角色在所有職業已達到的等級獎勵；conditions：出擊地點的大區經驗倍率與地點掉落
    public static MercenaryRun Run(
        Character character,
        JobDefinition job,
        IReadOnlyList<JobBonus> levelBonuses,
        MercenaryContract contract,
        MercenaryDefinition definition,
        IReadOnlyList<PlaceEncounter> encounters,
        IReadOnlyList<EquippedSkill> skills,
        EquipmentBonus equipment,
        CarriedPet? carriedPet,
        IReadOnlyList<ActiveMission> missions,
        DateTimeOffset now,
        IRandomSource random,
        long proficiency,
        string? masterySkillName,
        IReadOnlyList<CharacterBuff>? buffs = null,
        IReadOnlyList<CharacterBuff>? lodgings = null,
        PlaceConditions? conditions = null,
        Func<Character, long, EquipmentBonus>? equipmentAt = null,
        Func<Character, long, IReadOnlyList<EquippedSkill>>? skillsAt = null)
    {
        // proficiency：現職開始時的熟練度；升級給的熟練度乘那一場戰鬥時刻的 JobExperience 倍率（規格 elixir-buffs）
        // equipment：開始時的裝備加成；equipmentAt：升級後重算，回滿與接著的場次都用它，沒給就一直用 equipment；
        // skills 與 skillsAt 同理（武器恢復有效後，附帶技能從下一場起發動）
        equipmentAt ??= (_, _) => equipment;
        buffs ??= [];
        lodgings ??= [];
        conditions ??= PlaceConditions.Plain;
        if (contract is not { PlaceId: { } placeId, NextFightAt: { } fightAt })
        {
            throw new InvalidOperationException("傭兵不在出擊中");
        }

        var ownEncounters = encounters.Where(encounter => encounter.Row.PlaceId != MonsterPool.GlobalPlaceId).ToList();
        var dropFactor = MercenaryRules.DropDenominatorFactor(definition.DropPercent);
        var fights = new List<MercenaryFight>();
        var droppedItemIds = new List<string>();
        var levelUps = new List<LevelUpEvent>();
        var remaining = contract.Remaining;
        var levelsGained = 0;
        var startingProficiency = proficiency;

        // 補算最多回溯 MaxSimulatedSeconds，更早的場次跳過：推到第一個不早於該時刻的格點
        var earliest = now.AddSeconds(-AdventureSimulator.MaxSimulatedSeconds);
        if (fightAt < earliest)
        {
            var skipped = ((earliest - fightAt).Ticks + Interval.Ticks - 1) / Interval.Ticks;
            fightAt = fightAt.AddTicks(skipped * Interval.Ticks);
        }

        for (; fightAt <= now && remaining > 0; fightAt += Interval)
        {
            var spawnable = KillCounter.SpawnableMissionIds(missions, fightAt);
            var met = MonsterPool.Pick(ownEncounters, placeId, subPlace: null, random, spawnable, conditions.Stars, conditions.LevelBonus);
            var monster = met.Monster.AtLevel(met.Level);

            // NPC 不戰鬥、不扣次數、不列入場次，只推進任務（WOG 只在打完才扣次數）
            if (monster.Npc)
            {
                missions = KillCounter.Apply(missions, new Kill(monster.Id, met.Level, placeId, fightAt)).Missions;
                continue;
            }

            var derived = DerivedStats.From(character, job, levelBonuses, equipment);
            var player = CombatBridge.ToCombatant(character with { HealthPoints = derived.MaxHealthPoints, ManaPoints = derived.MaxManaPoints }, job, levelBonuses, equipment);
            var opponent = CombatantState.From(monster, met.Level);
            var outcome = WogBattle.Run(player, opponent, skills, potions: null, random, carriedPet?.ToBattlePet(player), monsterSkills: monster.Skills);

            long experience = 0, money = 0;
            IReadOnlyList<string> dropped = [];
            MercenaryFightResult result;
            switch (outcome.Winner)
            {
                case CombatSide.Player:
                    result = MercenaryFightResult.Won;
                    experience = MercenaryRules.Discount(
                        RewardFormulas.Experience(met.Monster, met.Level, conditions.ExperienceMultiplier), definition.ExperiencePercent);
                    money = MercenaryRules.Discount(RewardFormulas.Money(met.Monster, met.Level), definition.MoneyPercent);
                    // 先擲怪物的掉落、再擲地點的，都乘傭兵的分母倍率
                    dropped = [.. DropRoller.Roll(monster.Drops, met.Level, random, dropFactor), .. DropRoller.Roll(conditions.Drops, met.Level, random, dropFactor)];
                    missions = KillCounter.Apply(missions, new Kill(monster.Id, met.Level, placeId, fightAt)).Missions;
                    remaining--;
                    break;
                case CombatSide.Monster:
                    result = MercenaryFightResult.Lost;
                    remaining -= definition.DeathCost;
                    break;
                default:
                    // PHP 超限 win=0 一律算敗，但仍給部分經驗
                    result = MercenaryFightResult.Timeout;
                    experience = MercenaryRules.Discount(
                        RewardFormulas.TimeoutExperience(
                            RewardFormulas.Experience(met.Monster, met.Level, conditions.ExperienceMultiplier), opponent.MaxHealthPoints, outcome.DamageDealtToMonster),
                        definition.ExperiencePercent);
                    remaining -= definition.DeathCost;
                    break;
            }

            fights.Add(new MercenaryFight(fightAt, monster.Id, result, experience, money, dropped));
            droppedItemIds.AddRange(dropped);
            character = character with { Experience = character.Experience + experience, Money = character.Money + money };
            var levelUp = LevelUp.Apply(
                character, job, equipmentAt, random, atSeconds: 0, proficiency, Buffs.Multiplier(buffs, BuffKind.JobExperience, fightAt, lodgings), masterySkillName);
            proficiency += levelUp.Proficiency;
            character = levelUp.Character;
            if (levelUp.Equipment is { } leveledEquipment)
            {
                equipment = leveledEquipment;
                skills = skillsAt?.Invoke(character, proficiency) ?? skills;
            }

            levelsGained += levelUp.Events.Count;
            levelUps.AddRange(levelUp.Events);
        }

        var next = remaining > 0 ? contract with { Remaining = remaining, NextFightAt = fightAt } : null;
        return new MercenaryRun(character, levelsGained, next, fights, proficiency - startingProficiency, droppedItemIds, missions) { LevelUps = levelUps };
    }
}
