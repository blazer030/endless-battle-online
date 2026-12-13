using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Domain.Battle;

public class CombatantStateTests
{
    // 怪物每場都從滿 HP／SP 開始
    [Fact]
    public void From_MonsterStartsAtFullHpAndSp()
    {
        var monster = new MonsterDefinition("frost-wolf", "寒狼", HealthPoints: 95, ManaPoints: 10, Attack: 20, MagicAttack: 6, Defense: 9, MagicDefense: 5, Agility: 13, Spirit: 7, Element: 2, Meet: 30, Strength: 18, Intelligence: 5) { Experience = 10 };

        Assert.Equal(
            new CombatantState(HealthPoints: 95, MaxHealthPoints: 95, ManaPoints: 10, MaxManaPoints: 10, PhysicalDamage: new DamageRange(14, 20), MagicDamage: new DamageRange(4, 6), PhysicalArmor: 9, MagicArmor: 5, Agility: 13, Spirit: 7, Element: 2, Strength: 18, Intelligence: 5, Level: 1)
            {
                EntryRatings = new BattleRatings(Hit: 13, Evasion: 13, PhysicalCritical: 13, MagicCritical: 5, PhysicalCriticalResistance: 18, MagicCriticalResistance: 7, MagicResistance: 7, StatusResistance: 7),
                Stability = 70,
            },
            CombatantState.From(monster));
    }

    // 遇到的等級記在戰鬥狀態上；沒給等級就是 Lv 1
    [Fact]
    public void From_MonsterCarriesTheLevelMet()
    {
        var monster = new MonsterDefinition("frost-wolf", "寒狼", HealthPoints: 95, ManaPoints: 10, Attack: 20, MagicAttack: 6, Defense: 9, MagicDefense: 5, Agility: 13, Spirit: 7, Element: 2, Meet: 30) { Experience = 10 };

        Assert.Equal((7, 1), (CombatantState.From(monster, level: 7).Level, CombatantState.From(monster).Level));
    }

    // 規格 Example「水妖」：沒有新欄位時穩定度 70；預設權重下命中、迴避、物理暴擊看敏捷 6，物理暴擊抵抗看力量 12，魔法暴擊看智力 16，其餘三個看精神 12
    [Fact]
    public void Monster_WaterSpiritUsesItsContentValues()
    {
        var waterSpirit = new MonsterDefinition("monster-6", "水妖", HealthPoints: 54, ManaPoints: 130, Attack: 20, MagicAttack: 25, Defense: 5, MagicDefense: 12, Agility: 6, Spirit: 12, Element: 5, Meet: 0, Strength: 12, Intelligence: 16) { Experience = 10 };

        var state = CombatantState.From(waterSpirit);

        Assert.Equal(new DamageRange(14, 20), state.PhysicalDamage);
        Assert.Equal(new DamageRange(18, 25), state.MagicDamage);
        Assert.Equal((5, 12), (state.PhysicalArmor, state.MagicArmor));
        Assert.Equal((6, 6, 6, 12), (state.Hit, state.Evasion, state.PhysicalCritical, state.PhysicalCriticalResistance));
        Assert.Equal((16, 12, 12, 12), (state.MagicCritical, state.MagicCriticalResistance, state.MagicResistance, state.StatusResistance));
        Assert.Equal(0, state.ArmorPenetration);
    }

    // 規格 combat-stat-weights「Base armor comes from weighted stats」：怪物沒有基本護甲，護甲就是內容值
    [Fact]
    public void Monster_HasNoBaseArmor()
    {
        var monster = new MonsterDefinition("monster-x", "測試", HealthPoints: 54, ManaPoints: 0, Attack: 10, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 60, Spirit: 80, Element: 0, Meet: 0, Strength: 300, Intelligence: 300) { Experience = 10 };

        var state = CombatantState.From(monster);

        Assert.Equal((5, 12), (state.PhysicalArmor, state.MagicArmor));
    }

    [Fact]
    public void Monster_UsesItsOptionalCombatFields()
    {
        var monster = new MonsterDefinition("monster-x", "測試", HealthPoints: 54, ManaPoints: 130, Attack: 100, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 6, Spirit: 12, Element: 5, Meet: 0)
        {
            Experience = 10,
            Hit = 40, Evasion = 30, Stability = 50, ArmorPenetration = 25,
        };

        var state = CombatantState.From(monster);

        Assert.Equal(new DamageRange(50, 100), state.PhysicalDamage);
        Assert.Equal(new DamageRange(0, 0), state.MagicDamage);
        Assert.Equal((40, 30, 25), (state.Hit, state.Evasion, state.ArmorPenetration));
    }

    // 怪物資料直接填的戰鬥值蓋過能力算出的值：物理暴擊抵抗 19，敏捷 15 的角色暴擊率 20−10×(19÷15−1)＝17.3
    [Fact]
    public void Monster_ContentRatingReplacesTheWeightedStats()
    {
        var monster = new MonsterDefinition("monster-x", "測試", HealthPoints: 54, ManaPoints: 130, Attack: 100, MagicAttack: 0, Defense: 5, MagicDefense: 12, Agility: 6, Spirit: 12, Element: 5, Meet: 0)
        {
            Experience = 10,
            PhysicalCriticalResistance = 19,
        };
        var character = new CombatantState(100, 100, 10, 10, new DamageRange(1, 2), null, 0, 0, Agility: 15, Spirit: 5, Element: 0, Strength: 0, Intelligence: 0);

        var state = CombatantState.From(monster);

        Assert.Equal((19, 6), (state.PhysicalCriticalResistance, state.PhysicalCritical));
        Assert.Equal(17.3, Math.Round(CombatFormulas.CriticalChance(character.PhysicalCritical, state.PhysicalCriticalResistance, skillPoints: 0), 1));
    }

    // 沒給進場戰鬥值的狀態：命中、迴避是敏捷乘預設權重
    [Fact]
    public void Player_HitAndEvasionFollowAgility()
    {
        var state = new CombatantState(100, 100, 10, 10, new DamageRange(1, 2), null, 0, 0, Agility: 30, Spirit: 5, Element: 0, Strength: 0, Intelligence: 0);

        Assert.Equal((30, 30), (state.Hit, state.Evasion));
        Assert.Equal((45, 45), ((state with { Agility = 45 }).Hit, (state with { Agility = 45 }).Evasion));
    }

    // 規格：參戰時戰鬥值最低 0；進場的值是負的、或技能扣到負的都當 0
    [Fact]
    public void Ratings_NeverGoBelowZeroInAFight()
    {
        var state = new CombatantState(100, 100, 10, 10, new DamageRange(1, 2), null, 0, 0, Agility: 2, Spirit: 1, Element: 0, Strength: 0, Intelligence: 0)
        {
            EntryRatings = new BattleRatings(-48, 18, -19, -10, 28, -14, -5, 99),
            RatingAmount = new BattleRatings(0, -20, 0, 0, -30, 0, 0, -100),
        };

        Assert.Equal(
            (0, 0, 0, 0, 0, 0, 0, 0),
            (state.Hit, state.Evasion, state.PhysicalCritical, state.MagicCritical,
                state.PhysicalCriticalResistance, state.MagicCriticalResistance, state.MagicResistance, state.StatusResistance));
    }
}
