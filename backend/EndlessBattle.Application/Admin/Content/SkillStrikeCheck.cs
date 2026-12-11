using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

// 出手設定的規則與內容載入相同（SkillPartRules.FindStrikeProblem），存檔前就拒絕，不寫草稿
public sealed class SkillStrikeCheck : IContentRecordCheck<SkillRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(SkillRecord record, CancellationToken cancellationToken)
    {
        var levels = record.Levels
            .Select(level => (level.Level, Strikes: ToStrikes(level.Strikes), HasMultiHit: level.Effects.Any(effect => effect is MultiHitEffectRecord), HasWaitingEffect: false))
            .ToList();
        if (SkillPartRules.FindStrikeProblem(record.Role ?? SkillRole.Support, levels) is not { } problem)
        {
            return Task.FromResult<ContentFieldError?>(null);
        }

        var index = record.Levels.ToList().FindIndex(level => level.Level == problem.Level);
        var field = index >= 0 ? $"levels[{index}].strikes" : "levels";
        return Task.FromResult<ContentFieldError?>(new ContentFieldError(field, $"技能 {record.Id} {problem.Message}"));
    }

    // 沒寫 hits 是 1
    private static IReadOnlyList<SkillStrike>? ToStrikes(IReadOnlyList<SkillStrikeRecord>? strikes) =>
        strikes?.Select(strike => new SkillStrike(strike.Source, strike.Percent, strike.Hits ?? 1, strike.DamageType, strike.JudgedAs)).ToList();
}
