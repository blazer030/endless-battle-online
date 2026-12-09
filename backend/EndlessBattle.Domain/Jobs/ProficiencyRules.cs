namespace EndlessBattle.Domain.Jobs;

// 規格 job-proficiency-levels「Every level-up adds proficiency to the current job」
public static class ProficiencyRules
{
    // 每升一級給現職的熟練度（乘 JobExperience 倍率前）
    public const long PerLevelUp = 400;
}
