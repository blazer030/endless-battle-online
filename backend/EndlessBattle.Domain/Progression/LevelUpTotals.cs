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
}
