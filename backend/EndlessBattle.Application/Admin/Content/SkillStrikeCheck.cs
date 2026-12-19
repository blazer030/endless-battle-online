using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

// 出手設定的規則與內容載入相同（SkillPartRules.FindStrikeProblem），存檔前就拒絕，不寫草稿
public sealed class SkillStrikeCheck : IContentRecordCheck<SkillRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(SkillRecord record, CancellationToken cancellationToken)
    {
        var levels = record.Levels
            .Select(level => (level.Level, Strikes: ToStrikes(level.Strikes), HasMultiHit: level.Effects.Any(effect => effect is MultiHitEffectRecord),
                HasWaitingEffect: level.Effects.Any(effect => effect.When is not null), level.Cooldown, level.StrikeDelayRounds))
            .ToList();
        if (SkillPartRules.FindStrikeProblem(record.Role ?? SkillRole.Support, record.Timing, levels) is not { } problem)
        {
            return Task.FromResult<ContentFieldError?>(null);
        }

        var index = record.Levels.ToList().FindIndex(level => level.Level == problem.Level);
        var field = index < 0 ? "levels" : $"levels[{index}].{(problem.ConcernsDelay ? "strikeDelayRounds" : "strikes")}";
        return Task.FromResult<ContentFieldError?>(new ContentFieldError(field, $"技能 {record.Id} {problem.Message}"));
    }

    private static IReadOnlyList<SkillStrike>? ToStrikes(IReadOnlyList<SkillStrikeRecord>? strikes) =>
        strikes?.Select(SkillEffectRecordConversion.ToStrike).ToList();
}
