using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Admin.Content;

// 一級裡效果零件的規則與內容載入相同（SkillPartRules.LevelPartsProblem），存檔前就拒絕，不寫草稿
public sealed class SkillPartsCheck : IContentRecordCheck<SkillRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(SkillRecord record, CancellationToken cancellationToken)
    {
        foreach (var (level, index) in record.Levels.Select((level, index) => (level, index)))
        {
            if (SkillPartRules.LevelPartsProblem(SkillEffectRecordConversion.ToLevel(level), record.Role ?? SkillRole.Support, record.Timing) is { } problem)
            {
                return Task.FromResult<ContentFieldError?>(new ContentFieldError($"levels[{index}].effects", $"技能 {record.Id} 第 {level.Level} 級{problem}"));
            }
        }

        return Task.FromResult<ContentFieldError?>(null);
    }
}
