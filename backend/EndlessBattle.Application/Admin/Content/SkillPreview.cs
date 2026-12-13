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
        var level = SkillEffectRecordConversion.ToLevel(request.Level);
        if (SkillPartRules.LevelPartsProblem(level) is { } problem)
        {
            return new SkillPreview(null, $"第 {request.Level.Level} 級{problem}");
        }

        var effects = SkillSummary.RowsOf(level, request.Role, request.Timing).Single(row => row.Kind == SkillDetailKind.Effect);
        return new SkillPreview(effects.Text, null);
    }
}
