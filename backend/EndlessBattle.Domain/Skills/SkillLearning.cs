using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Skills;

// 每個條件各自報告有沒有達成（技能總覽用）；JobAllows：職業有教或已學過；滿級時不看金錢（為 true）。
// 不能學時的錯誤代碼依序 WRONG_JOB、PREREQUISITE、MAX_LEVEL、NOT_ENOUGH_MONEY
public sealed record LearnCheck(bool JobAllows, bool PrerequisiteMet, bool AtMaxLevel, bool EnoughMoney, int TargetLevel)
{
    public bool Allowed => JobAllows && PrerequisiteMet && !AtMaxLevel && EnoughMoney;

    public IReadOnlyList<string> Reasons =>
    [
        .. JobAllows ? [] : new[] { ErrorCodes.WrongJob },
        .. PrerequisiteMet ? [] : new[] { ErrorCodes.Prerequisite },
        .. AtMaxLevel ? [ErrorCodes.MaxLevel] : Array.Empty<string>(),
        .. EnoughMoney ? [] : new[] { ErrorCodes.NotEnoughMoney },
    ];
}

public sealed class SkillLearningException(IReadOnlyList<string> reasons) : Exception("無法學習技能")
{
    public IReadOnlyList<string> Reasons { get; } = reasons;
}

// Teaches：職業與技能的關聯表有「現職＋這個技能」（已學的技能不看這項）；PrerequisiteLevel：前置技能已學的等級（沒有前置技能時不看）
public sealed record SkillTeaching(bool Teaches, int PrerequisiteLevel);

// 一次只學下一級（前置＝同技能上一級）；成功時只扣金錢，熟練度不動
public static class SkillLearning
{
    public static LearnCheck Evaluate(Character character, SkillDefinition skill, int currentLevel, SkillTeaching teaching)
    {
        var prerequisiteMet = skill.Prerequisite is not { } prerequisite || teaching.PrerequisiteLevel >= prerequisite.Level;
        // 沒學過要職業有教；學過就不看職業
        var jobAllows = teaching.Teaches || currentLevel > 0;
        if (currentLevel >= skill.MaxLevel)
        {
            return new LearnCheck(jobAllows, prerequisiteMet, AtMaxLevel: true, EnoughMoney: true, skill.MaxLevel);
        }

        var targetLevel = currentLevel + 1;
        var next = skill.LevelAt(targetLevel);
        return new LearnCheck(
            jobAllows, prerequisiteMet, AtMaxLevel: false, character.Money >= next.Money, targetLevel);
    }

    public static (Character Character, LearnedSkill Learned) Apply(Character character, SkillDefinition skill, int currentLevel, SkillTeaching teaching)
    {
        var check = Evaluate(character, skill, currentLevel, teaching);
        if (!check.Allowed)
        {
            throw new SkillLearningException(check.Reasons);
        }

        var level = skill.LevelAt(check.TargetLevel);
        return (character with { Money = character.Money - level.Money }, new LearnedSkill(skill.Id, check.TargetLevel));
    }
}
