using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;

namespace EndlessBattle.Tests.Domain.Pets;

public class PetEntryChanceTests
{
    // 六項：物理傷害上限、魔法傷害上限（穩定度 100 時就是資料的值）、物理護甲、魔法護甲、敏捷、精神
    private static CombatantState Combatant(int physical, int magic, int physicalArmor, int magicArmor, int agility, int spirit) =>
        CombatantState.From(
            new MonsterDefinition("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: physical, MagicAttack: magic, Defense: physicalArmor, MagicDefense: magicArmor, Agility: agility, Spirit: spirit, Element: 0, Meet: 0)
            {
                Experience = 1,
                Stability = 100,
            });

    private static readonly CombatantState Hero = Combatant(100, 100, 100, 100, 100, 100);

    // 規格 pet-combat「Entry chance by intimacy」：不比主角強的寵物，20＋2×⌊親密度÷10⌋
    [Theory]
    [InlineData(0, 20)]
    [InlineData(35, 26)]
    [InlineData(100, 40)]
    public void Chance_by_intimacy(int intimacy, double chance)
    {
        Assert.Equal(chance, PetEntryChance.Percent(intimacy, pet: Hero, hero: Hero), precision: 6);
    }

    // 規格 pet-combat「A pet stronger than the hero enters less often」：平均 ≤1 是 1、≥1.5 是 0，中間線性
    [Theory]
    [InlineData(80, 40)]
    [InlineData(125, 20)]
    [InlineData(150, 0)]
    [InlineData(200, 0)]
    public void Stronger_pet_enters_less_often(int petValue, double chance)
    {
        var pet = Combatant(petValue, petValue, petValue, petValue, petValue, petValue);

        Assert.Equal(chance, PetEntryChance.Percent(intimacy: 100, pet, Hero), precision: 6);
    }

    // 規格 pet-combat「An item the hero does not have is left out」：主角魔法傷害 0 時，平均只算其他五項
    [Fact]
    public void Item_with_hero_value_zero_or_less_is_left_out()
    {
        var hero = Combatant(100, 0, 100, -20, 100, 100);
        var pet = Combatant(100, 500, 100, 300, 100, 100);

        Assert.Equal(40, PetEntryChance.Percent(intimacy: 100, pet, hero), precision: 6);
    }

    // 六項都不列入時平均當 0，係數是 1
    [Fact]
    public void All_items_left_out_gives_average_zero()
    {
        var hero = Combatant(0, 0, 0, -5, 0, 0);
        var pet = Combatant(900, 900, 900, 900, 900, 900);

        Assert.Equal(40, PetEntryChance.Percent(intimacy: 100, pet, hero), precision: 6);
    }

    // 規格 pet-combat「The entry bonus is added before the strength factor」逐列：
    // (20＋2×⌊親密÷10⌋＋登場加成點數×0.1) × 強度係數；係數 1／0.5／0 分別用六項 100／125／150 的寵物
    [Theory]
    [InlineData(50, 0, 100, 30)]
    [InlineData(50, 140, 100, 44)]
    [InlineData(100, 200, 100, 60)]
    [InlineData(50, 140, 125, 22)]
    [InlineData(100, 200, 150, 0)]
    public void The_entry_bonus_is_added_before_the_strength_factor(int intimacy, int entryPoints, int petValue, double chance)
    {
        var pet = Combatant(petValue, petValue, petValue, petValue, petValue, petValue);

        Assert.Equal(chance, PetEntryChance.Percent(intimacy, pet, Hero, entryPoints), precision: 6);
    }

    // 規格 pet-growth「Entry bonus is added in percentage points」：危急（登場 +100 點）、野性 40 點、親密度 50、不比主角強 → 44%
    [Fact]
    public void A_desperate_pet_with_wild_points_enters_more_often()
    {
        var species = new MonsterDefinition("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: 100, MagicAttack: 100, Defense: 100, MagicDefense: 100,
            Agility: 100, Spirit: 100, Element: 0, Meet: 0) { Experience = 1, Stability = 100 };
        var now = DateTimeOffset.UnixEpoch;
        var pet = new Pet(1, "monster-x", "小白", PetPersonality.Desperate, Satiety: 80, Intimacy: 50, Carried: true, now, now)
        {
            FruitPoints = PetBonusPoints.None with { Entry = 40 },
        };

        Assert.Equal(44, new CarriedPet(pet, species).EntryPercent(Hero), precision: 6);
    }
}
