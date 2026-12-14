using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Pets;

// 攜帶中的寵物與牠的物種；每場依主角當下的能力組出戰鬥用的寵物（規格 pet-combat）
public sealed record CarriedPet(Pet Pet, MonsterDefinition Species)
{
    // 物種在寵物等級的樣子乘親密度比例；元素與技能是物種的；登場率以主角這一場的能力算
    public BattlePet ToBattlePet(CombatantState hero)
    {
        var abilities = PetAbilities.Of(Pet, Species);
        var state = CombatantState.From(abilities, Pet.Level);
        return new BattlePet(Pet.Name, state, abilities.Skills, PetEntryChance.Percent(Pet.Intimacy, state, hero));
    }
}
