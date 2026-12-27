using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Support;

internal static class SkillCasters
{
    private static readonly EquippedSkill Hush = new(TestSkills.Create("hush", SkillType.Active), 1, 1);

    // 直接驅動施放者的測試用：不管是誰的哪一招，沉默 rounds 回合（含目前回合）
    public static void Silence(this SkillCaster caster, int rounds) => caster.Silence(CombatSide.Monster, Hush, new AppliedAilment(rounds, Order: 0));
}
