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
        IReadOnlyList<LevelUpEvent> events, int levelBefore, JobDefinition job, long proficiencyBefore, Func<string, string> skillNameOf) =>
        LevelUpTotals.From(events, levelBefore, job.Id, proficiencyBefore) is { } totals ? Of(totals, job, skillNameOf) : null;

    // job 是 totals.JobId 的職業
    public static LevelUpReport Of(LevelUpTotals totals, JobDefinition job, Func<string, string> skillNameOf)
    {
        var step = ProficiencyStep.Of(
            job, totals.ProficiencyBefore, totals.Proficiency, job.MasterySkillId is { } skillId ? skillNameOf(skillId) : null);
        return new LevelUpReport(
            totals.LevelBefore,
            totals.LevelAfter,
            totals.Growth,
            totals.MaxHealthPointsGrowth,
            totals.MaxManaPointsGrowth,
            job.Id,
            job.Name,
            totals.Proficiency,
            step.LevelBefore,
            step.LevelAfter,
            step.MasterySkillName);
    }
}
