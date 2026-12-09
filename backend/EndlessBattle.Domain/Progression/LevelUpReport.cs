using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;

namespace EndlessBattle.Domain.Progression;

// 一次請求升的級合成一份回報（規格 level-up-popup）：成長與熟練度是這些升級事件的合計，熟練度都加在現職
public sealed record LevelUpReport(
    int LevelBefore,
    int LevelAfter,
    BaseStats Growth,
    int MaxHealthPointsGrowth,
    int MaxManaPointsGrowth,
    string JobId,
    string JobName,
    long Proficiency,
    int ProficiencyLevelBefore,
    int ProficiencyLevelAfter,
    string? MasterySkillName)
{
    // 沒有升級時是 null；proficiencyBefore 是第一級之前現職的熟練度
    public static LevelUpReport? From(
        IReadOnlyList<LevelUpEvent> events, int levelBefore, JobDefinition job, long proficiencyBefore, Func<string, string> skillNameOf)
    {
        if (events.Count == 0)
        {
            return null;
        }

        var proficiency = events.Sum(levelUp => levelUp.Proficiency);
        var step = ProficiencyStep.Of(job, proficiencyBefore, proficiency, job.MasterySkillId is { } skillId ? skillNameOf(skillId) : null);
        return new LevelUpReport(
            levelBefore,
            events[^1].NewLevel,
            new BaseStats(
                events.Sum(levelUp => levelUp.Growth.Strength),
                events.Sum(levelUp => levelUp.Growth.Intelligence),
                events.Sum(levelUp => levelUp.Growth.Agility),
                events.Sum(levelUp => levelUp.Growth.Spirit)),
            events.Sum(levelUp => levelUp.MaxHealthPointsGrowth),
            events.Sum(levelUp => levelUp.MaxManaPointsGrowth),
            job.Id,
            job.Name,
            proficiency,
            step.LevelBefore,
            step.LevelAfter,
            step.MasterySkillName);
    }
}
