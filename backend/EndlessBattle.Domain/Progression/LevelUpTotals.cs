using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Progression;

// 一批升級事件的合計；熟練度都加在 JobId，ProficiencyBefore 是第一級之前那個職業的熟練度
public sealed record LevelUpTotals(
    int LevelBefore,
    int LevelAfter,
    BaseStats Growth,
    int MaxHealthPointsGrowth,
    int MaxManaPointsGrowth,
    string JobId,
    long ProficiencyBefore,
    long Proficiency)
{
    // 沒有升級時是 null
    public static LevelUpTotals? From(IReadOnlyList<LevelUpEvent> events, int levelBefore, string jobId, long proficiencyBefore) =>
        events.Count == 0
            ? null
            : new LevelUpTotals(
                levelBefore,
                events[^1].NewLevel,
                new BaseStats(
                    events.Sum(levelUp => levelUp.Growth.Strength),
                    events.Sum(levelUp => levelUp.Growth.Intelligence),
                    events.Sum(levelUp => levelUp.Growth.Agility),
                    events.Sum(levelUp => levelUp.Growth.Spirit)),
                events.Sum(levelUp => levelUp.MaxHealthPointsGrowth),
                events.Sum(levelUp => levelUp.MaxManaPointsGrowth),
                jobId,
                proficiencyBefore,
                events.Sum(levelUp => levelUp.Proficiency));

    // 接上後面的升級。一份回報的熟練度只屬於一個職業：中間轉過職就只留後面那個職業的
    public LevelUpTotals Add(LevelUpTotals next) => new(
        LevelBefore,
        next.LevelAfter,
        new BaseStats(
            Growth.Strength + next.Growth.Strength,
            Growth.Intelligence + next.Growth.Intelligence,
            Growth.Agility + next.Growth.Agility,
            Growth.Spirit + next.Growth.Spirit),
        MaxHealthPointsGrowth + next.MaxHealthPointsGrowth,
        MaxManaPointsGrowth + next.MaxManaPointsGrowth,
        next.JobId,
        next.JobId == JobId ? ProficiencyBefore : next.ProficiencyBefore,
        next.JobId == JobId ? Proficiency + next.Proficiency : next.Proficiency);

    // 交付時的現職與它現在的熟練度：升級之後轉過職就不報前一個職業的熟練度，現職還沒從這些升級得到任何熟練度
    public LevelUpTotals ReportedFor(string jobId, long proficiency) =>
        jobId == JobId ? this : this with { JobId = jobId, ProficiencyBefore = proficiency, Proficiency = 0 };
}
