using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Progression;

public sealed record LevelUpResult(Character Character, IReadOnlyList<LevelUpEvent> Events)
{
    // 這次所有升級實際加到現職的熟練度
    public long Proficiency => Events.Sum(levelUp => levelUp.Proficiency);

    // 升級後的裝備加成，接著的戰鬥與住宿改用它；沒升級是 null
    public EquipmentBonus? Equipment { get; init; }
}

// 每一級給現職熟練度：400 乘倍率、逐級封頂在五級門檻合計（規格 job-proficiency-levels）
// WOG lv_up：experience 嚴格大於 nextLevelExperience 才升級；成長取當時職業的範圍；沒有等級上限
// 能力各擲一次之後，基礎 HP、SP 上限再各擲一次；擲出的成長同時加進本輪成長（規格 rebirth）
// 有升級時，最後把 HP、SP 回滿到新等級含裝備的上限（規格 character-stats）
public static class LevelUp
{
    // equipmentAt：某個角色狀態與現職熟練度下的裝備加成；失效的裝備可能因成長或新達到的等級獎勵恢復有效，所以不是固定值
    // proficiency：現職目前的熟練度；jobExperienceMultiplier：升級當下的 JobExperience 倍率；masterySkillName：職業奧義的名稱，沒有奧義時 null
    public static LevelUpResult Apply(
        Character character, JobDefinition job, Func<Character, long, EquipmentBonus> equipmentAt, IRandomSource random, double atSeconds, long proficiency, double jobExperienceMultiplier, string? masterySkillName)
    {
        var events = new List<LevelUpEvent>();
        while (character.Experience > character.NextLevelExperience)
        {
            var level = character.Level + 1;
            var growth = RollGrowth(job.Growth, random);
            var healthGrowth = Roll(job.Growth.MaxHealthPoints, random);
            var manaGrowth = Roll(job.Growth.MaxManaPoints, random);
            character = character with
            {
                Level = level,
                Experience = character.Experience - character.NextLevelExperience,
                NextLevelExperience = ExperienceCurve.NextLevelExperienceFor(level),
                Base = Add(character.Base, growth),
                BaseMaxHealthPoints = character.BaseMaxHealthPoints + healthGrowth,
                BaseMaxManaPoints = character.BaseMaxManaPoints + manaGrowth,
                RoundGrowth = new RoundGrowth(
                    Add(character.RoundGrowth.Stats, growth),
                    character.RoundGrowth.MaxHealthPoints + healthGrowth,
                    character.RoundGrowth.MaxManaPoints + manaGrowth),
            };
            var gained = ProficiencyLevel.Gain(proficiency, Buffs.Scale(ProficiencyRules.PerLevelUp, jobExperienceMultiplier), job.ProficiencyLevelCosts);
            var step = ProficiencyStep.Of(job, proficiency, gained, masterySkillName);
            proficiency += gained;
            events.Add(new LevelUpEvent(
                atSeconds, level, growth, healthGrowth, manaGrowth, gained, job.Name, step.LevelBefore, step.LevelAfter, step.MasterySkillName));
        }

        if (events.Count == 0)
        {
            return new LevelUpResult(character, events);
        }

        var equipment = equipmentAt(character, proficiency);
        var refilled = character with { HealthPoints = DerivedStats.MaxHealthPointsOf(character, equipment), ManaPoints = character.BaseMaxManaPoints };
        return new LevelUpResult(refilled, events) { Equipment = equipment };
    }

    private static BaseStats RollGrowth(JobGrowth growth, IRandomSource random) => new(
        Strength: Roll(growth.Strength, random),
        Intelligence: Roll(growth.Intelligence, random),
        Agility: Roll(growth.Agility, random),
        Spirit: Roll(growth.Spirit, random));

    private static int Roll(StatRange range, IRandomSource random) => PhpRandom.Between(random, range.Minimum, range.Maximum);

    private static BaseStats Add(BaseStats stats, BaseStats growth) => new(
        stats.Strength + growth.Strength,
        stats.Intelligence + growth.Intelligence,
        stats.Agility + growth.Agility,
        stats.Spirit + growth.Spirit);
}
