using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

// 一級裡效果零件的規則與內容載入相同（SkillPartRules.LevelPartsProblem），存檔前就拒絕，不寫草稿
public sealed class SkillPartsCheck : IContentRecordCheck<SkillRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(SkillRecord record, CancellationToken cancellationToken)
    {
        foreach (var (level, index) in record.Levels.Select((level, index) => (level, index)))
        {
            // 轉成 Domain 的固定屬性就沒有這個旗標了，所以在轉換前看；訊息與讀內容檔相同
            if (FixedElementProblem(level) is { } fixedElement)
            {
                return Task.FromResult<ContentFieldError?>(new ContentFieldError($"levels[{index}].effects", $"技能 {record.Id} 第 {level.Level} 級{fixedElement}"));
            }

            if (SkillPartRules.LevelPartsProblem(SkillEffectRecordConversion.ToLevel(level), record.Role ?? SkillRole.Support, record.Timing) is { } problem)
            {
                return Task.FromResult<ContentFieldError?>(new ContentFieldError($"levels[{index}].effects", $"技能 {record.Id} 第 {level.Level} 級{problem}"));
            }
        }

        return Task.FromResult<ContentFieldError?>(null);
    }

    // 預覽也用：訊息從「的」開始，前面由呼叫端補技能與級數
    internal static string? FixedElementProblem(SkillLevelRecord level) =>
        FixedElementWithExclusion(level) is { } kind ? $"的 {kind} 的 excludeDisadvantaged 只能和 element Random 一起寫" : null;

    private static string? FixedElementWithExclusion(SkillLevelRecord level) =>
        level.Effects.Concat((level.Strikes ?? []).SelectMany(strike => strike.OnHit ?? [])).Select(effect => effect switch
        {
            AttackElementEffectRecord { Element: not SkillEffectElement.Random, ExcludeDisadvantaged: not null } => "AttackElement",
            DefenseElementEffectRecord { Element: not SkillEffectElement.Random, ExcludeDisadvantaged: not null } => "DefenseElement",
            _ => null,
        }).FirstOrDefault(kind => kind is not null);
}
