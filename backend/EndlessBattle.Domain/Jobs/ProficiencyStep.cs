using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Jobs;

// 一段熟練度增加前後的熟練度等級；這段把職業從未滿帶到 Lv 5、而且職業有奧義時帶奧義名稱（規格 level-up-popup）
// masterySkillName 是職業奧義的名稱（內容由 Application 查），職業沒有奧義時傳 null
public sealed record ProficiencyStep(int LevelBefore, int LevelAfter, string? MasterySkillName)
{
    public static ProficiencyStep Of(JobDefinition job, long pointsBefore, long gained, string? masterySkillName)
    {
        var before = ProficiencyLevel.Of(pointsBefore, job.ProficiencyLevelCosts).Level;
        var after = ProficiencyLevel.Of(pointsBefore + gained, job.ProficiencyLevelCosts).Level;
        var mastered = before < MasterySkill.MasteryLevel && after >= MasterySkill.MasteryLevel;
        return new ProficiencyStep(before, after, mastered && job.MasterySkillId is not null ? masterySkillName : null);
    }
}
