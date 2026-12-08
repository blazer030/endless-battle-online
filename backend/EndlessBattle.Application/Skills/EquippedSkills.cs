using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Skills;

public static class EquippedSkills
{
    // 內容檔移除的技能以 null 交給 Domain 略過；技能只有十幾個，線性查找即可；裝備中的武器附帶技能排在最後。
    // mastered 是已練滿職業的奧義，當作已學 Lv 1
    public static async Task<IReadOnlyList<EquippedSkill>> LoadAsync(
        ISkillLoadoutRepository loadout, ISkillBookRepository skillBook, IGameContent content, Character character, IReadOnlyList<JobBonus> levelBonuses,
        IReadOnlyList<LearnedSkill> mastered, Loadout equipment, CancellationToken cancellationToken)
    {
        SkillDefinition? FindSkill(string skillId) => content.AllSkills.FirstOrDefault(skill => skill.Id == skillId);

        var slots = SkillLoadout.ForBattle(
            await loadout.ListAsync(character.Id, cancellationToken),
            await skillBook.ListAsync(character.Id, cancellationToken),
            mastered,
            FindSkill);
        var weaponSkill = EquipmentBonusCalculator.ActiveWeaponSkill(character, content.GetJob(character.JobId), levelBonuses, equipment, content.GetItem);
        return SkillLoadout.WithWeaponSkill(slots, weaponSkill, FindSkill);
    }
}
