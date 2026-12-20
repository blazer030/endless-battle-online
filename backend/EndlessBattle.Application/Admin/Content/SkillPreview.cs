using EndlessBattle.Application.Skills;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

// 技能表單的效果預覽：一級的紀錄照遊戲裡的寫法產生效果文字
public sealed record SkillPreviewRequest
{
    public required SkillRole Role { get; init; }

    public required SkillTiming Timing { get; init; }

    public required SkillLevelRecord Level { get; init; }
}

// 零件違反載入規則時沒有文字，problem 是與草稿檢查相同的訊息
public sealed record SkillPreview(string? Effects, string? Problem);

public static class SkillPreviewText
{
    public static SkillPreview Of(SkillPreviewRequest request)
    {
        // 出手規則先看：少了倍率的出手要先擋下，才不會產生文字時出錯
        var record = request.Level;
        var strikes = record.Strikes?.Select(SkillEffectRecordConversion.ToStrike).ToList();
        var strikeLevel = (record.Level, Strikes: (IReadOnlyList<SkillStrike>?)strikes, HasMultiHit: record.Effects.Any(effect => effect is MultiHitEffectRecord),
            HasWaitingEffect: record.Effects.Any(effect => effect.When is not null), record.Cooldown, record.StrikeDelayRounds);
        if (SkillPartRules.FindStrikeProblem(request.Role, request.Timing, [strikeLevel]) is { } strikeProblem)
        {
            // 整個技能的問題沒有級數，訊息從「的」開始
            return new SkillPreview(null, strikeProblem.Level is null ? $"技能{strikeProblem.Message}" : strikeProblem.Message);
        }

        // 固定屬性的 excludeDisadvantaged 轉成 Domain 就看不到了，和存檔檢查一樣在轉換前看
        if (SkillPartsCheck.FixedElementProblem(record) is { } fixedElement)
        {
            return new SkillPreview(null, $"第 {record.Level} 級{fixedElement}");
        }

        var level = SkillEffectRecordConversion.ToLevel(record);
        if (SkillPartRules.LevelPartsProblem(level, request.Role, request.Timing) is { } problem)
        {
            return new SkillPreview(null, $"第 {record.Level} 級{problem}");
        }

        var effects = SkillSummary.RowsOf(level, request.Role, request.Timing).Single(row => row.Kind == SkillDetailKind.Effect);
        return new SkillPreview(effects.Text, null);
    }
}
