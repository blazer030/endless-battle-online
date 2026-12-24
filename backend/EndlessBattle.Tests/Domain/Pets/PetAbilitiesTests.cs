using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

public class PetAbilitiesTests
{
    private static MonsterDefinition Species() =>
        new("monster-x", "測試", HealthPoints: 200, ManaPoints: 0, Attack: 40, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 0, Spirit: 0, Element: 0, Meet: 0)
        {
            Experience = 1,
        };

    // 規格 pet-combat「Level first, then intimacy」：Lv 11 的物種 HP 326、物理傷害 65，親密度 40 的比例 70% → 228、46
    [Fact]
    public void Level_first_then_intimacy()
    {
        var pet = PetAbilities.Of(Species(), level: 11, intimacy: 40);

        Assert.Equal((228, 46), (pet.HealthPoints, pet.Attack));
    }

    // 規格 pet-combat「The ratio by intimacy」：比例＝50%＋親密度 × 0.5%
    [Theory]
    [InlineData(0, 500)]
    [InlineData(30, 650)]
    [InlineData(100, 1000)]
    public void Ratio_by_intimacy(int intimacy, int healthPoints)
    {
        var pet = PetAbilities.Of(Species() with { HealthPoints = 1000 }, level: 1, intimacy);

        Assert.Equal(healthPoints, pet.HealthPoints);
    }

    // 規格 monster-levels「so a value met in a fight, a reward or a pet is always a whole number」：
    // 物種先照等級放大並四捨五入（Lv 1 是 14、4），再乘親密度比例與加成；
    // 積極的物理傷害多 10%：Lv 61 是 65 × 1.1 ＝ 71.5 → 72
    [Theory]
    [InlineData(1, 100, 14, 4)]
    [InlineData(1, 0, 7, 2)]
    [InlineData(61, 100, 260, 72)]
    public void One_decimal_species_gives_whole_numbers(int level, int intimacy, int healthPoints, int physicalDamage)
    {
        var species = Species() with
        {
            HealthPoints = 13.9m, ManaPoints = 1.5m, Attack = 3.5m, MagicAttack = 1.5m, Defense = 2.1m, MagicDefense = 2.1m,
            Strength = 1.5m, Intelligence = 1.5m, Agility = 2.7m, Spirit = 2.7m,
            Hit = 1.5m, Evasion = 1.5m, PhysicalCritical = 1.5m, MagicCritical = 1.5m, PhysicalCriticalResistance = 1.5m,
            MagicCriticalResistance = 1.5m, MagicResistance = 1.5m, StatusResistance = 1.5m,
        };

        var pet = PetAbilities.Of(TestPets.Create("小雪", "monster-x", intimacy: intimacy) with { Level = level }, species);

        Assert.Equal((healthPoints, physicalDamage), (pet.HealthPoints, pet.Attack));
        Assert.All(
            [pet.HealthPoints, pet.ManaPoints, pet.Attack, pet.MagicAttack, pet.Defense, pet.MagicDefense, pet.Strength, pet.Intelligence,
                pet.Agility, pet.Spirit, pet.Hit!.Value, pet.Evasion!.Value, pet.PhysicalCritical!.Value, pet.MagicCritical!.Value,
                pet.PhysicalCriticalResistance!.Value, pet.MagicCriticalResistance!.Value, pet.MagicResistance!.Value, pet.StatusResistance!.Value],
            value => Assert.True(decimal.IsInteger(value), $"{value} 不是整數"));
    }

    // 量的欄位都乘比例：SP、魔法傷害、兩種護甲、四項能力（Lv 1、親密度 0 → 一半）
    [Fact]
    public void Every_amount_is_multiplied()
    {
        var species = new MonsterDefinition("monster-x", "測試", HealthPoints: 10, ManaPoints: 30, Attack: 0, MagicAttack: 50, Defense: 70, MagicDefense: 90, Agility: 110, Spirit: 130, Element: 0, Meet: 0, Strength: 150, Intelligence: 170)
        {
            Experience = 1,
        };

        var pet = PetAbilities.Of(species, level: 1, intimacy: 0);

        Assert.Equal(
            (15, 25, 35, 45, 55, 65, 75, 85),
            (pet.ManaPoints, pet.MagicAttack, pet.Defense, pet.MagicDefense, pet.Agility, pet.Spirit, pet.Strength, pet.Intelligence));
    }

    // 規格 pet-combat 的表：物種自己寫的八個戰鬥值也乘比例；沒寫的仍是 null，由乘過的四項能力算
    [Fact]
    public void Ratings_the_species_sets_are_multiplied()
    {
        var species = Species() with
        {
            Hit = 10, Evasion = 20, PhysicalCritical = 30, MagicCritical = 40,
            PhysicalCriticalResistance = 50, MagicCriticalResistance = 60, MagicResistance = 70,
        };

        var pet = PetAbilities.Of(species, level: 1, intimacy: 0);

        Assert.Equal(
            ((int?)5, (int?)10, (int?)15, (int?)20, (int?)25, (int?)30, (int?)35, (int?)null),
            (pet.Hit, pet.Evasion, pet.PhysicalCritical, pet.MagicCritical, pet.PhysicalCriticalResistance, pet.MagicCriticalResistance, pet.MagicResistance, pet.StatusResistance));
    }

    // 規格 pet-combat「Element and skills are the species'」：屬性、穩定度、穿甲不乘，技能等級照寵物等級（Lv 21 → 設定 Lv 1 的技能用 Lv 3）
    [Fact]
    public void Element_stability_penetration_and_skill_levels_are_not_multiplied()
    {
        var skill = TestSkills.Create("burst", SkillType.Active);
        var species = Species() with
        {
            Element = 3,
            Stability = 80,
            ArmorPenetration = 12,
            Skills = [new EquippedSkill(skill, Level: 1, Slot: 0)],
        };

        var pet = PetAbilities.Of(species, level: 21, intimacy: 0);

        Assert.Equal((3, (int?)80, (int?)12), (pet.Element, pet.Stability, pet.ArmorPenetration));
        Assert.Equal(3, Assert.Single(pet.Skills).Level);
    }

    // 由寵物本身的等級與親密度算：同「Level first, then intimacy」
    [Fact]
    public void A_pet_uses_its_own_level_and_intimacy()
    {
        var now = DateTimeOffset.UnixEpoch;
        var pet = new Pet(1, "monster-x", "小白", PetPersonality.Cold, Satiety: 80, Intimacy: 40, Carried: true, now, now) { Level = 11 };

        var abilities = PetAbilities.Of(pet, Species());

        Assert.Equal((228, 46), (abilities.HealthPoints, abilities.Attack));
    }

    // 規格 pet-combat「Growth bonuses are applied after the intimacy ratio」：親密度比例之後 HP 3000、物理傷害 200、魔法傷害 150，
    // 活力 50 點、香氣 0、甜味 100 點、鐵壁（HP +100 點）→ HP 3000 × 1.2 = 3600、物理 200 × 1.05 = 210、魔法 150；
    // 護甲、力量、智力、敏捷、精神、SP 與戰鬥值都是比例之後的值
    [Fact]
    public void Growth_bonuses_are_applied_after_the_intimacy_ratio()
    {
        var species = new MonsterDefinition("monster-x", "測試", HealthPoints: 3000, ManaPoints: 80, Attack: 200, MagicAttack: 150, Defense: 30, MagicDefense: 20,
            Agility: 15, Spirit: 12, Element: 0, Meet: 0, Strength: 9, Intelligence: 8) { Experience = 1, Hit = 70, Evasion = 60 };
        var now = DateTimeOffset.UnixEpoch;
        var pet = new Pet(1, "monster-x", "小白", PetPersonality.Ironwall, Satiety: 80, Intimacy: 100, Carried: true, now, now)
        {
            FruitPoints = new PetBonusPoints(PhysicalDamage: 50, MagicDamage: 0, HealthPoints: 100, Entry: 0),
        };

        var abilities = PetAbilities.Of(pet, species);

        Assert.Equal((3600, 210, 150), (abilities.HealthPoints, abilities.Attack, abilities.MagicAttack));
        Assert.Equal((80, 30, 20, 9, 8, 15, 12, (int?)70, (int?)60),
            (abilities.ManaPoints, abilities.Defense, abilities.MagicDefense, abilities.Strength, abilities.Intelligence, abilities.Agility, abilities.Spirit, abilities.Hit, abilities.Evasion));
    }

    // 規格 pet-combat「Large values keep their bonus」逐列：親密度 100、Lv 1 時比例之後的 HP 就是物種的 HP；
    // 加成 0、100 用積極（不加 HP）配甜味點數，200 用鐵壁＋甜味 100 點。超過 int 上限停在 2,147,483,647；5→6、15→17 釘住四捨五入
    [Theory]
    [InlineData(3_000_000, 0, 3_000_000)]
    [InlineData(3_000_000, 100, 3_300_000)]
    [InlineData(2_210_750, 200, 2_652_900)]
    [InlineData(2_000_000_000, 200, 2_147_483_647)]
    [InlineData(5, 100, 6)]
    [InlineData(15, 100, 17)]
    public void Large_values_keep_their_bonus(int value, int bonusPoints, int result)
    {
        var personality = bonusPoints == 200 ? PetPersonality.Ironwall : PetPersonality.Aggressive;
        var pet = TestPets.Create(personality: personality) with
        {
            Intimacy = 100,
            FruitPoints = PetBonusPoints.None with { HealthPoints = Math.Min(bonusPoints, 100) },
        };

        var abilities = PetAbilities.Of(pet, Species() with { HealthPoints = value });

        Assert.Equal(result, abilities.HealthPoints);
    }

    // 強度係數比的是加成後的傷害：六項與主角都是 100，只有物理傷害 120；積極、活力 100 點 → 物理傷害 144，
    // 平均 (1.44 + 5) ÷ 6，係數 (1.5 − 平均) ÷ 0.5，親密度 100 的登場率 40 × 係數 ≈ 34.13%（沒有加成時是 37.33%）
    [Fact]
    public void The_strength_factor_compares_the_damage_after_the_bonuses()
    {
        static MonsterDefinition Species(int physical) =>
            new("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: physical, MagicAttack: 100, Defense: 100, MagicDefense: 100, Agility: 100, Spirit: 100, Element: 0, Meet: 0)
            {
                Experience = 1,
                Stability = 100,
            };
        var now = DateTimeOffset.UnixEpoch;
        var pet = new Pet(1, "monster-x", "小白", PetPersonality.Aggressive, Satiety: 80, Intimacy: 100, Carried: true, now, now)
        {
            FruitPoints = PetBonusPoints.None with { PhysicalDamage = 100 },
        };
        var hero = CombatantState.From(Species(100));

        var chance = new CarriedPet(pet, Species(120)).EntryPercent(hero);

        Assert.Equal(34.1333, chance, precision: 4);
    }

    // 規格 pets「Strength and battle ratings are listed」：物種在那一級力量 30、命中 120，親密度 100 → 寵物的狀態力量 30、命中 120
    [Fact]
    public void A_pets_state_carries_strength_and_battle_ratings()
    {
        var species = new MonsterDefinition("monster-x", "測試", HealthPoints: 100, ManaPoints: 0, Attack: 10, MagicAttack: 0, Defense: 0, MagicDefense: 0,
            Agility: 5, Spirit: 5, Element: 0, Meet: 0, Strength: 30) { Experience = 1, Hit = 120 };
        var now = DateTimeOffset.UnixEpoch;
        var pet = new Pet(1, "monster-x", "小白", PetPersonality.Cold, Satiety: 80, Intimacy: 100, Carried: true, now, now);

        var state = new CarriedPet(pet, species).State();

        Assert.Equal((30, 120), (state.Strength, state.Hit));
    }
}
