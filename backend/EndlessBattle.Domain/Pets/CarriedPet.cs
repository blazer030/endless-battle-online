using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Pets;

// 攜帶中的寵物與牠的物種；每場依主角當下的能力組出戰鬥用的寵物（規格 pet-combat）
public sealed record CarriedPet(Pet Pet, MonsterDefinition Species)
{
    // 物種在寵物等級的樣子乘親密度比例與加成；元素與技能是物種的；登場率以主角這一場的能力與寵物的登場加成算
    public BattlePet ToBattlePet(CombatantState hero)
    {
        var state = State();
        return new BattlePet(Pet.Name, state, Species.Skills, PetEntryChance.Percent(Pet.Intimacy, state, hero, PetBonuses.Total(Pet).Entry));
    }

    // 清單與戰鬥共用同一份換算
    public CombatantState State() => CombatantState.From(PetAbilities.Of(Pet, Species), Pet.Level);

    public double EntryPercent(CombatantState hero) => PetEntryChance.Percent(Pet.Intimacy, State(), hero, PetBonuses.Total(Pet).Entry);
}
