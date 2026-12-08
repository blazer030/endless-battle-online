using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Domain.Battle;

public class CombatantStateTests
{
    // 怪物每場都從滿 HP／SP 開始
    [Fact]
    public void From_MonsterStartsAtFullHpAndSp()
    {
        var monster = new MonsterDefinition("frost-wolf", "寒狼", Level: 5, HealthPoints: 95, ManaPoints: 10, Attack: 20, MagicAttack: 6, Defense: 9, MagicDefense: 5, Agility: 13, Spirit: 7, Element: 2, JobExperience: 18, Meet: 30);

        Assert.Equal(
            new CombatantState(HealthPoints: 95, MaxHealthPoints: 95, ManaPoints: 10, MaxManaPoints: 10, PhysicalDamage: new DamageRange(14, 20), MagicDamage: new DamageRange(4, 6), PhysicalArmor: 9, MagicArmor: 5, Agility: 13, Spirit: 7, Element: 2, Strength: 0, Intelligence: 0, Level: 5)
            {
                Stability = 70,
            },
            CombatantState.From(monster));
    }

    // 規格 Example「水妖」：沒有新欄位時穩定度 70、命中、迴避、物理暴擊與抵抗用敏捷×10，其餘四個用精神×10
    [Fact]
    public void Monster_WaterSpiritUsesItsContentValues()
    {
        var waterSpirit = new MonsterDefinition("monster-6", "水妖", Level: 4, HealthPoints: 54, ManaPoints: 130, Attack: 20, MagicAttack: 25, Defense: 5, MagicDefense: 12, Agility: 6, Spirit: 12, Element: 5, JobExperience: 1, Meet: 0);

        var state = CombatantState.From(waterSpirit);

        Assert.Equal(new DamageRange(14, 20), state.PhysicalDamage);
        Assert.Equal(new DamageRange(18, 25), state.MagicDamage);
        Assert.Equal((5, 12), (state.PhysicalArmor, state.MagicArmor));
        Assert.Equal((60, 60, 60, 60), (state.Hit, state.Evasion, state.PhysicalCritical, state.PhysicalCriticalResistance));
        Assert.Equal((120, 120, 120, 120), (state.MagicCritical, state.MagicCriticalResistance, state.MagicResistance, state.StatusResistance));
        Assert.Equal(0, state.ArmorPenetration);
    }

    [Fact]
    public void Monster_UsesItsOptionalCombatFields()
    {
        var monster = new MonsterDefinition("monster-x", "測試", Level: 4, HealthPoints: 54, ManaPoints: 130, Attack: 100, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 6, Spirit: 12, Element: 5, JobExperience: 1, Meet: 0)
        {
            Hit = 40, Evasion = 30, Stability = 50, ArmorPenetration = 25,
        };

        var state = CombatantState.From(monster);

        Assert.Equal(new DamageRange(50, 100), state.PhysicalDamage);
        Assert.Equal(new DamageRange(0, 0), state.MagicDamage);
        Assert.Equal((40, 30, 25), (state.Hit, state.Evasion, state.ArmorPenetration));
    }

    // 怪物資料直接填的戰鬥值蓋過能力×10：物理暴擊抵抗 190，敏捷 15 的角色暴擊率 5＋150÷(150＋190)×30＝18.2
    [Fact]
    public void Monster_ContentRatingReplacesStatTimesTen()
    {
        var monster = new MonsterDefinition("monster-x", "測試", Level: 4, HealthPoints: 54, ManaPoints: 130, Attack: 100, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 6, Spirit: 12, Element: 5, JobExperience: 1, Meet: 0)
        {
            PhysicalCriticalResistance = 190,
        };
        var character = new CombatantState(100, 100, 10, 10, new DamageRange(1, 2), null, 0, 0, Agility: 15, Spirit: 5, Element: 0, Strength: 0, Intelligence: 0);

        var state = CombatantState.From(monster);

        Assert.Equal((190, 60), (state.PhysicalCriticalResistance, state.PhysicalCritical));
        Assert.Equal(18.2, Math.Round(CombatFormulas.CriticalChance(character.PhysicalCritical, state.PhysicalCriticalResistance, skillPoints: 0), 1));
    }

    // 玩家的命中、迴避是敏捷×10，技能改了敏捷也跟著變
    [Fact]
    public void Player_HitAndEvasionFollowAgility()
    {
        var state = new CombatantState(100, 100, 10, 10, new DamageRange(1, 2), null, 0, 0, Agility: 30, Spirit: 5, Element: 0, Strength: 0, Intelligence: 0);

        Assert.Equal((300, 300), (state.Hit, state.Evasion));
        Assert.Equal((450, 450), ((state with { Agility = 45 }).Hit, (state with { Agility = 45 }).Evasion));
    }

    // 規格：參戰時戰鬥值最低 0；能力×10＋加成算出負數、或資料直接填負數都當 0
    [Fact]
    public void Ratings_NeverGoBelowZeroInAFight()
    {
        var state = new CombatantState(100, 100, 10, 10, new DamageRange(1, 2), null, 0, 0, Agility: 2, Spirit: 1, Element: 0, Strength: 0, Intelligence: 0)
        {
            RatingBonus = new BattleRatings(-50, -20, -21, -11, -30, -15, -10, -100),
            FixedMagicResistance = -5,
        };

        Assert.Equal(
            (0, 0, 0, 0, 0, 0, 0, 0),
            (state.Hit, state.Evasion, state.PhysicalCritical, state.MagicCritical,
                state.PhysicalCriticalResistance, state.MagicCriticalResistance, state.MagicResistance, state.StatusResistance));
    }
}
