using EndlessBattle.Application.Content;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Application.Skills;

public static class EquippedSkills
{
    // 回傳某個角色狀態與現職熟練度下的技能欄：欄位在一次結算中不變、只讀一次；裝備中的武器附帶技能排在最後，
    // 武器有效與否升級後會變，照當下的角色判定。內容檔移除的技能以 null 交給 Domain 略過；技能不多，線性查找即可。
    // mastered 是已練滿職業的奧義，當作已學 Lv 1
    public static async Task<Func<Character, long, IReadOnlyList<EquippedSkill>>> LoadAtAsync(
        ISkillLoadoutRepository loadout, ISkillBookRepository skillBook, IGameContent content, Character character, IReadOnlyList<JobProficiency> proficiency,
        IReadOnlyList<LearnedSkill> mastered, Loadout equipment, CancellationToken cancellationToken)
    {
        SkillDefinition? FindSkill(string skillId) => content.AllSkills.FirstOrDefault(skill => skill.Id == skillId);

        var slots = SkillLoadout.ForBattle(
            await loadout.ListAsync(character.Id, cancellationToken),
            await skillBook.ListAsync(character.Id, cancellationToken),
            mastered,
            FindSkill);
        return (current, currentProficiency) => SkillLoadout.WithWeaponSkill(
            slots,
            EquipmentBonusCalculator.ActiveWeaponSkill(
                current, content.GetJob(current.JobId), EquipmentBonusLoader.LevelBonusesAt(proficiency, current, currentProficiency, content), equipment, content.FindItem),
            FindSkill);
    }
}
