using System.Text.Json;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Skills;

// 技能由發動條件、消耗、效果組成：戰鬥只依種類與數值計算（spec skill-effects）
public class SkillEffectTests
{
    private static CombatantState Player(int at = 200, int hp = 1000, int sp = 100, int str = 100) =>
        new(HealthPoints: hp, MaxHealthPoints: 1000, ManaPoints: sp, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(at), MagicDamage: Damage.Fixed(100), PhysicalArmor: 50, MagicArmor: 50, Agility: 20, Spirit: 25, Element: 0, Strength: str, Intelligence: 50);

    private static SkillDefinition Skill(SkillType type, params SkillLevel[] levels) =>
        new("skill", "技能", type, SkillTiming.BeforeAttack, "說明", levels);

    private static SkillLevel Level(int level, IReadOnlyList<SkillCondition> conditions, IReadOnlyList<SkillEffect> effects,
        IReadOnlyList<SkillCost>? costs = null, int cooldown = 0) =>
        new(level, Money: 500, cooldown, conditions, costs ?? [], effects);

    private static SkillCondition Chance(int percent) => new(SkillConditionKind.Chance, percent);

    private static StatChangeEffect AttackPercent(double percent, int rounds = 3) =>
        new(SkillTarget.Caster, SkillStat.PhysicalDamage, percent, Amount: null, Scaling: null, rounds);

    private static int AttackAfter(SkillCaster caster, CombatantState player) => caster.Current.ApplyToCaster(player).PhysicalMaximum;

    [Fact]
    public void StatChange_RaisesAttackByLevelPercent()
    {
        var skill = Skill(SkillType.Active,
            Level(1, [Chance(40)], [AttackPercent(1)]),
            Level(2, [Chance(50)], [AttackPercent(2)]),
            Level(3, [Chance(60)], [AttackPercent(3)]));
        var player = Player(at: 200);
        var caster = new SkillCaster(player, [new EquippedSkill(skill, Level: 3, Slot: 1)]);

        caster.CastBeforeAttack(player.HealthPoints, player.ManaPoints, new ScriptedRandom(0.0));
        var rounds = new List<int> { AttackAfter(caster, player) };
        for (var round = 2; round <= 4; round++)
        {
            caster.ExpireAtRoundStart();
            rounds.Add(AttackAfter(caster, player));
        }

        Assert.Equal([206, 206, 206, 200], rounds);
    }

    // PhpRandom.Between(1, 100) 擲出 roll 的亂數值
    private static double Roll(int roll) => (roll - 0.5) / 100;

    private static SkillCondition HitPointsBelow(int percent) => new(SkillConditionKind.HitPointsBelow, percent);

    [Fact]
    public void CombinedEffects_ApplyTogether()
    {
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)],
        [
            new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.45)], Rounds: 1),
            new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, Percent: null, Amount: -70, Scaling: null, Rounds: 1),
        ]));
        var caster = new SkillCaster(Player(str: 100), [new EquippedSkill(skill, Level: 1, Slot: 1)]);

        caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));

        Assert.Equal((45, -70), (caster.Current.PartBonusDamage(AttackKind.Physical), caster.Current.HitRate));
        Assert.Equal(0, caster.Current.PartBonusDamage(AttackKind.Magic));
    }

    [Theory]
    [InlineData(500, null, false)]
    [InlineData(200, 25, true)]
    [InlineData(200, 31, false)]
    public void Conditions_AllMustHold(int hp, int? roll, bool activates)
    {
        var skill = Skill(SkillType.Active, Level(1, [HitPointsBelow(30), Chance(30)], [AttackPercent(10)]));
        var random = new ScriptedRandom(0.0, roll is { } value ? [Roll(value)] : []);
        var caster = new SkillCaster(Player(hp: hp), [new EquippedSkill(skill, Level: 1, Slot: 1)]);

        var casts = caster.CastBeforeAttack(hp, 100, random);

        Assert.Equal(activates, casts.Count == 1);
        Assert.Equal(roll is null ? 0 : 1, random.Consumed);
    }

    [Fact]
    public void NoConditions_IsAlwaysOn()
    {
        var skill = Skill(SkillType.Passive, Level(1, [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalArmor, 10, null, null, Rounds: 0)]));
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(), [new EquippedSkill(skill, Level: 1, Slot: 4)]);

        Assert.Empty(caster.CastBeforeAttack(1000, 100, random));
        caster.ExpireAtRoundStart();

        Assert.Equal((55, 0), (caster.Current.ApplyToCaster(Player()).PhysicalArmor, random.Consumed));
    }

    [Fact]
    public void LastingSkill_DoesNotReactivate()
    {
        var skill = Skill(SkillType.Active, Level(1, [HitPointsBelow(50), Chance(100)], [AttackPercent(10, rounds: 3)]));
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Player(hp: 300), [new EquippedSkill(skill, Level: 1, Slot: 1)]);

        var activations = new List<int>();
        var consumed = new List<int>();
        for (var round = 1; round <= 4; round++)
        {
            if (round > 1)
            {
                caster.ExpireAtRoundStart();
            }

            var before = random.Consumed;
            activations.Add(caster.CastBeforeAttack(300, 100, random).Count);
            consumed.Add(random.Consumed - before);
        }

        Assert.Equal([1, 0, 0, 1], activations);
        Assert.Equal([1, 0, 0, 1], consumed);
    }

    [Fact]
    public void Stacking_SameSkillAddsDifferentSkillsMultiply()
    {
        var player = Player(at: 200);
        var twice = Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(5), AttackPercent(5)]));
        var once = Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(5)]));

        var sameSkill = new SkillCaster(player, [new EquippedSkill(twice, Level: 1, Slot: 1)]);
        sameSkill.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));
        var twoSkills = new SkillCaster(player,
            [new EquippedSkill(once, Level: 1, Slot: 1), new EquippedSkill(once with { Id = "other" }, Level: 1, Slot: 2)]);
        twoSkills.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));

        Assert.Equal((220, 221), (AttackAfter(sameSkill, player), AttackAfter(twoSkills, player)));
    }

    [Fact]
    public void LevelValues_AreUsedAsWritten()
    {
        var skill = Skill(SkillType.Active,
            Level(1, [Chance(40)], [AttackPercent(1)]),
            Level(2, [Chance(70)], [AttackPercent(9)]));
        var player = Player(at: 200);
        var caster = new SkillCaster(player, [new EquippedSkill(skill, Level: 2, Slot: 1)]);

        var casts = caster.CastBeforeAttack(1000, 100, new ScriptedRandom(Roll(65)));

        Assert.Single(casts);
        Assert.Equal(218, AttackAfter(caster, player));
    }

    [Fact]
    public void Stun_IsRolledAtTheActivation()
    {
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(20), new StunEffect(Chance: 12, Rounds: 1)]));
        var player = Player(at: 200);
        var caster = new SkillCaster(player, [new EquippedSkill(skill, Level: 1, Slot: 1)]);

        var cast = Assert.Single(caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));

        Assert.Equal(240, AttackAfter(caster, player));
        Assert.Equal([(1, 1)], cast.Stuns.Select(stun => (stun.Rounds, stun.Order)));
    }

    // 力量 20 等於玩家的敏捷：玩家的物理暴擊率 20%（力量 0 時物理暴擊抵抗 0，會每下都暴擊）
    private static CombatantState Monster() =>
        new(HealthPoints: 3000, MaxHealthPoints: 3000, ManaPoints: 0, MaxManaPoints: 0, PhysicalDamage: Damage.Fixed(120), MagicDamage: Damage.Fixed(0), PhysicalArmor: 50, MagicArmor: 50, Agility: 15, Spirit: 10, Element: 0, Strength: 20, Intelligence: 0);

    private static string BattleWith(SkillDefinition skill, int level, int slot = 1) =>
        // 以執行期型別序列化，才會寫出各事件自己的欄位
        JsonSerializer.Serialize(
            WogBattle.Run(Player(), Monster(), [new EquippedSkill(skill, level, slot)], new SeededRandom(7)).Events.Cast<object>().ToList());

    private static SkillLevel AttackLevel(int level, double percent) =>
        Level(level, [Chance(60)], [AttackPercent(percent)], costs: [new SkillCost(SkillCostKind.SkillPoints, 5)]);

    [Fact]
    public void SameParts_GiveSameBattle()
    {
        var ruin = Skill(SkillType.Active, AttackLevel(1, 5));
        var burst = Skill(SkillType.Active, AttackLevel(1, 1), AttackLevel(2, 2), AttackLevel(3, 3), AttackLevel(4, 4), AttackLevel(5, 5));

        // 戰鬥事件會記錄技能等級，比較時去掉這個欄位
        static string WithoutLevel(string events) => System.Text.RegularExpressions.Regex.Replace(events, "\"Level\":\\d+", "");

        Assert.Equal(WithoutLevel(BattleWith(ruin, level: 1)), WithoutLevel(BattleWith(burst, level: 5)));
    }

    [Fact]
    public void ActiveAndPassive_BehaveTheSame()
    {
        var active = Skill(SkillType.Active, AttackLevel(1, 5));
        var passive = Skill(SkillType.Passive, AttackLevel(1, 5));

        // 事件寫的欄位本來就不同，比較時換成同一欄
        Assert.Equal(BattleWith(active, level: 1, slot: 1), BattleWith(passive, level: 1, slot: 4).Replace("\"Slot\":4", "\"Slot\":1", StringComparison.Ordinal));
        Assert.Contains("\"ManaPointsAfter\":95", BattleWith(passive, level: 1, slot: 4));
    }

    [Fact]
    public void ChangingValue_ChangesResult()
    {
        var player = Player(at: 200);
        int AttackWith(double percent)
        {
            var caster = new SkillCaster(player, [new EquippedSkill(Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(percent)])), 1, 1)]);
            caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));
            return AttackAfter(caster, player);
        }

        Assert.Equal((206, 212), (AttackWith(3), AttackWith(6)));
    }

    private static StatChangeEffect Change(SkillStat stat, double? percent = null, double? amount = null, IReadOnlyList<SkillScaling>? scaling = null,
        SkillTarget target = SkillTarget.Caster) => new(target, stat, percent, amount, scaling, Rounds: 0);

    private static SkillCaster AlwaysOn(CombatantState player, params SkillEffect[] effects) =>
        new(player, [new EquippedSkill(Skill(SkillType.Passive, Level(1, [], effects)), 1, 4)]);

    // 爆氣 lv10：物理傷害 +10%，上下限一起乘：158～210 → 174～231
    [Fact]
    public void PercentIncrease_ScalesBothBounds()
    {
        var warrior = Player() with { PhysicalDamage = new DamageRange(158, 210) };

        var raised = AlwaysOn(warrior, AttackPercent(10)).Current.ApplyToCaster(warrior);

        Assert.Equal(new DamageRange(174, 231), raised.PhysicalDamage);
    }

    // 固定值加在上限，下限照穩定度重算：穩定度 75、上限 210 加 20 → 230×0.75 = 172.5 → 173～230
    [Fact]
    public void AmountIncrease_AddsToMaximumAndRecomputesTheMinimum()
    {
        var warrior = Player() with { PhysicalDamage = new DamageRange(158, 210), Stability = 75 };

        var raised = AlwaysOn(warrior, Change(SkillStat.PhysicalDamage, amount: 20)).Current.ApplyToCaster(warrior);

        Assert.Equal(new DamageRange(173, 230), raised.PhysicalDamage);
    }

    // 吟遊詩人（物理權重合計 0.3、魔法 0.7）不分種類的追加傷害 100：物理那一份加 30、魔法那一份加 70，都在減傷之前。
    // 對手護甲 0；擲骰：物理命中 0.0、暴擊 0.99、傷害；魔法暴擊 0.99、傷害、魔法抵抗 0.99 都不成立
    [Fact]
    public void BonusDamageOfAnyKind_IsSplitByTheWeightTotals()
    {
        var minstrel = Player() with { PhysicalDamage = Damage.Fixed(100), MagicDamage = Damage.Fixed(100), PhysicalWeightTotal = 0.3, MagicWeightTotal = 0.7, Intelligence = 10 };
        var target = Monster() with { PhysicalArmor = 0, MagicArmor = 0 };

        var result = RoundResolver.Strike(minstrel, target, [AttackKind.Physical, AttackKind.Magic], new ScriptedRandom(0.99, 0.0), new BattleModifiers(BonusDamage: 100));

        Assert.Equal([130, 170], result.Parts.Select(part => part.Damage));
    }

    // 缺陷：物理 0.3、魔法 0.1＋0.2（0.30000000000000004）應該各半，追加傷害 1 的商卻是 0.4999999999999999，物理拿到 0。
    // 一半進位給物理：物理 101、魔法 100
    [Fact]
    public void BonusDamageOfAnyKind_SplitIgnoresFloatingPointError()
    {
        var fighter = Player() with { PhysicalDamage = Damage.Fixed(100), MagicDamage = Damage.Fixed(100), PhysicalWeightTotal = 0.3, MagicWeightTotal = 0.1 + 0.2, Intelligence = 10 };
        var target = Monster() with { PhysicalArmor = 0, MagicArmor = 0 };

        var result = RoundResolver.Strike(fighter, target, [AttackKind.Physical, AttackKind.Magic], new ScriptedRandom(0.99, 0.0), new BattleModifiers(BonusDamage: 1));

        Assert.Equal([101, 100], result.Parts.Select(part => part.Damage));
    }

    // 規格 combat-formulas「The weaker side still feeds skills」：戰士魔法 53～70，物理的追加傷害照魔法傷害×1 → 普通攻擊的物理那一份加 70。
    // 對手護甲 0；擲骰：命中 0.0、暴擊 0.99 不成立、傷害 0.0 → 158
    [Fact]
    public void Bonus_damage_scaled_by_the_weaker_side_adds_to_the_normal_attack()
    {
        var warrior = Player() with
        {
            PhysicalDamage = new DamageRange(158, 210), MagicDamage = new DamageRange(53, 70), NormalAttack = NormalAttack.Physical,
        };
        var skills = AlwaysOn(warrior, new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.MagicDamage, 1)], Rounds: 0)).Current;
        var target = Monster() with { PhysicalArmor = 0 };

        var result = RoundResolver.Strike(warrior, target, RoundResolver.PlayerKinds(warrior), new ScriptedRandom(0, 0.0, 0.99, 0.0), skills);

        Assert.Equal(new StrikePart(AttackKind.Physical, Hit: true, Critical: false, Resisted: false, Damage: 228), Assert.Single(result.Parts));
    }

    // 規格 combat-formulas「Bonus damage scaled by negative armor lowers the hit」：重擊 lv6 物理護甲×12%，
    // 施放者護甲 −500 → 加成 −60，物理那份 200 → 進護甲前 140（對手護甲 0，所以命中 140）
    [Fact]
    public void BonusDamageScaledByNegativeArmor_LowersThePart()
    {
        var caster = Player() with { PhysicalDamage = Damage.Fixed(200), PhysicalArmor = -500 };
        var skills = AlwaysOn(caster, new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.PhysicalArmor, 0.12)], Rounds: 0)).Current;
        var target = Monster() with { PhysicalArmor = 0 };

        var result = RoundResolver.Strike(caster, target, [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.99, 0.0), skills);

        Assert.Equal((-60, 140), (skills.PhysicalBonusDamage, result.Damage));
    }

    // 加成扣到進護甲前 0 以下時，打中的那份仍至少 1（對手護甲 0 與 50 都一樣）
    [Theory]
    [InlineData(0)]
    [InlineData(50)]
    [InlineData(400)]
    public void BonusDamageBelowZero_StillDealsAtLeastOne(int targetArmor)
    {
        var caster = Player() with { PhysicalDamage = Damage.Fixed(200), PhysicalArmor = -5000 };
        var skills = AlwaysOn(caster, new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.PhysicalArmor, 0.12)], Rounds: 0)).Current;
        var target = Monster() with { PhysicalArmor = targetArmor };

        var result = RoundResolver.Strike(caster, target, [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.99, 0.0), skills);

        Assert.Equal((-600, true, 1), (skills.PhysicalBonusDamage, Assert.Single(result.Parts).Hit, result.Damage));
    }

    [Fact]
    public void Evasion_LowersOpponentHitChance()
    {
        // 怪物敏捷 15 對玩家 20：命中 70−20×(20÷15−1) ≈ 63.3；迴避 70 後 −6.7，限制在下限 10。擲 0.25 → 25：沒有迴避時命中，有迴避時落空
        var caster = AlwaysOn(Player(), Change(SkillStat.Evasion, amount: 70));

        var without = RoundResolver.Strike(Monster(), Player(), [AttackKind.Physical], new ScriptedRandom(0.99, 0.25));
        var with = RoundResolver.Strike(Monster(), Player(), [AttackKind.Physical], new ScriptedRandom(0.99, 0.25), defenderModifiers: caster.Current);

        Assert.Equal(-70, caster.Current.EnemyHitRate);
        Assert.Equal((true, false), (without.Parts[0].Hit, with.Parts[0].Hit));
    }

    [Fact]
    public void MagicCriticalChance_RaisesMagicCriticalOdds()
    {
        var mage = Player() with { MagicDamage = Damage.Fixed(300), Spirit = 10, Intelligence = 10 };
        var target = Monster() with { Spirit = 10 };
        // 魔法必中；暴擊擲 0.3 → 30：智力與精神相同時暴擊率 20% 不暴擊，加 50 個百分點後 70% 暴擊
        var withoutBonus = RoundResolver.Strike(mage, target, [AttackKind.Magic], new ScriptedRandom(0.0, 0.3));
        var withBonus = RoundResolver.Strike(mage, target, [AttackKind.Magic], new ScriptedRandom(0.0, 0.3), new BattleModifiers(MagicCritChanceBonus: 50));

        Assert.Equal((false, true), (withoutBonus.Parts[0].Critical, withBonus.Parts[0].Critical));
        Assert.Equal(50, AlwaysOn(Player(), Change(SkillStat.MagicCriticalChance, amount: 50)).Current.CriticalChanceFor(AttackKind.Magic));
        Assert.Equal(0, AlwaysOn(Player(), Change(SkillStat.MagicCriticalChance, amount: 50)).Current.CriticalChanceFor(AttackKind.Physical));
    }

    [Fact]
    public void PhysicalCriticalDamage_RaisesCriticalDamage()
    {
        // 物理暴擊傷害 150% 加 25 個百分點 → 175%：暴擊擲到上限 210 時 210×1.75＝368
        var modifiers = AlwaysOn(Player(), Change(SkillStat.PhysicalCriticalDamage, amount: 25)).Current;
        var attacker = Player() with { PhysicalDamage = new DamageRange(158, 210) };
        var defender = Monster() with { PhysicalArmor = 0 };

        var result = RoundResolver.Strike(attacker, defender, [AttackKind.Physical], new ScriptedRandom(0.99, 0.0, 0.0), modifiers);

        Assert.Equal(25, modifiers.CriticalDamageFor(AttackKind.Physical));
        Assert.Equal(new StrikePart(AttackKind.Physical, Hit: true, Critical: true, Resisted: false, Damage: 368), result.Parts[0]);
    }

    [Fact]
    public void MagicCriticalDamage_AcceptsFractionalAmount()
    {
        // 熱情律動第 1 級：魔法暴擊傷害 +2.5 個百分點
        Assert.Equal(2.5, AlwaysOn(Player(), Change(SkillStat.MagicCriticalDamage, amount: 2.5)).Current.CriticalDamageFor(AttackKind.Magic), 10);
    }

    [Fact]
    public void EscapeRate_RaisesEscapeChance()
    {
        // 敏捷 10 對 30：10＋10/40×80 = 30；擲 0.4 → 40，加 20 個百分點（50）才逃得掉
        Assert.False(EscapeRules.Succeeds(new ScriptedRandom(0.4), 10, 30));
        Assert.True(EscapeRules.Succeeds(new ScriptedRandom(0.4), 10, 30, bonus: 20));
        Assert.Equal(20, AlwaysOn(Player(), Change(SkillStat.EscapeRate, amount: 20)).Current.EscapeBonus);
    }

    // 規格 combat-formulas「A flat reduction goes below zero」：護甲 100、技能 −300 → −200，被 200 打 → 300
    [Theory]
    [InlineData(SkillTarget.Caster)]
    [InlineData(SkillTarget.Opponent)]
    public void FlatArmorReduction_GoesBelowZero(SkillTarget target)
    {
        var defender = Monster() with { PhysicalArmor = 100 };
        var modifiers = AlwaysOn(Player(), Change(SkillStat.PhysicalArmor, amount: -300, target: target)).Current;

        var lowered = target == SkillTarget.Caster ? modifiers.ApplyToCaster(defender) : modifiers.ApplyToOpponent(defender);

        Assert.Equal((-200, 300), (lowered.PhysicalArmor, CombatFormulas.Mitigate(200, lowered.PhysicalArmor, 0)));
    }

    // 規格 combat-formulas Example「percent changes on negative armor」：原值＋|原值|×變動
    [Theory]
    [InlineData(-250, -20, -300)]
    [InlineData(-250, 20, -200)]
    [InlineData(250, -20, 200)]
    // 浮點誤差：−250×1.09＝−272.49999…、−170×1.15＝−195.49999…，先修到小數 6 位再遠離零進位
    [InlineData(-250, -9, -273)]
    [InlineData(-170, -15, -196)]
    public void PercentArmorChange_MovesByTheMagnitude(int armor, double percent, int expected)
    {
        var defender = Player() with { PhysicalArmor = armor, MagicArmor = armor };
        var modifiers = AlwaysOn(Player(),
            Change(SkillStat.PhysicalArmor, percent: percent), Change(SkillStat.MagicArmor, percent: percent),
            Change(SkillStat.PhysicalArmor, percent: percent, target: SkillTarget.Opponent), Change(SkillStat.MagicArmor, percent: percent, target: SkillTarget.Opponent)).Current;

        var caster = modifiers.ApplyToCaster(defender);
        var opponent = modifiers.ApplyToOpponent(defender);

        Assert.Equal((expected, expected, expected, expected), (caster.PhysicalArmor, caster.MagicArmor, opponent.PhysicalArmor, opponent.MagicArmor));
    }

    [Fact]
    public void OpponentRating_LowersMonsterRatings()
    {
        var monster = Monster() with { Agility = 250, Spirit = 100 };

        var lowered = AlwaysOn(Player(), Change(SkillStat.PhysicalCriticalRating, amount: -200, target: SkillTarget.Opponent)).Current.ApplyToOpponent(monster);
        var floored = AlwaysOn(Player(), Change(SkillStat.MagicResistanceRating, amount: -490, target: SkillTarget.Opponent)).Current.ApplyToOpponent(monster);

        // 減到負數時當 0；能力本身不變
        Assert.Equal((50, 0), (lowered.PhysicalCritical, floored.MagicResistance));
        Assert.Equal((250, 100), (lowered.Agility, floored.Spirit));
    }

    // 規格「Skill effects apply to the new battle values」：怪物內容直接填的戰鬥值（迴避 40、物理暴擊抵抗 30，跟敏捷 20 不同）也被技能改
    [Fact]
    public void OpponentRating_ChangesTheMonsterContentRatings()
    {
        var monster = CombatantState.From(
            new EndlessBattle.Domain.Content.MonsterDefinition("monster-x", "測試", HealthPoints: 10, ManaPoints: 0, Attack: 5, MagicAttack: 0,
                Defense: 0, MagicDefense: 0, Agility: 20, Spirit: 10, Element: 0, Meet: 0) { Experience = 10, Evasion = 40, PhysicalCriticalResistance = 30 });

        var lowered = AlwaysOn(Player(), Change(SkillStat.EvasionRating, percent: -50, target: SkillTarget.Opponent),
            Change(SkillStat.PhysicalCriticalResistanceRating, amount: -10, target: SkillTarget.Opponent)).Current.ApplyToOpponent(monster);

        Assert.Equal((40, 30), (monster.Evasion, monster.PhysicalCriticalResistance));
        Assert.Equal((20, 20), (lowered.Evasion, lowered.PhysicalCriticalResistance));
    }

    [Fact]
    public void Scaling_UsesSpirit()
    {
        // 力量之舞：物理傷害 + 精神×5%；精神 100 → +5
        var player = Player(at: 200) with { Spirit = 100 };
        var caster = AlwaysOn(player, Change(SkillStat.PhysicalDamage, scaling: [new SkillScaling(SkillScalingBasis.Spirit, 0.05)]));

        Assert.Equal(205, caster.Current.ApplyToCaster(player).PhysicalMaximum);
    }

    [Fact]
    public void Scaling_UsesLevel()
    {
        var player = Player(at: 200) with { Level = 10 };
        var caster = AlwaysOn(player, Change(SkillStat.PhysicalDamage, scaling: [new SkillScaling(SkillScalingBasis.Level, 2)]));

        Assert.Equal(220, caster.Current.ApplyToCaster(player).PhysicalMaximum);
    }

    [Fact]
    public void StunChance_DoesNotAffectOtherEffects()
    {
        // 斯巴達：力量比對手高、發動骰 30 ≤ 40 → 必殺率 +20 一定生效；無法行動的 12% 在發動時另外擲（0.99 沒中），不影響必殺率
        var skill = Skill(SkillType.Active, Level(1, [new SkillCondition(SkillConditionKind.StatAbove, 0) { Stat = SkillScalingBasis.Strength }, Chance(40)],
            [Change(SkillStat.PhysicalCriticalChance, amount: 20) with { Rounds = 1 }, new StunEffect(Chance: 12, Rounds: 1)]));
        var random = new ScriptedRandom(0.99, 0.29);
        var caster = new SkillCaster(Player(), [new EquippedSkill(skill, 1, 1)], opponent: Monster());

        Assert.Empty(Assert.Single(caster.CastBeforeAttack(1000, 100, random)).Stuns);
        Assert.Equal(2, random.Consumed);
        Assert.Equal(20, caster.Current.CriticalChanceFor(AttackKind.Physical));
    }

    private static SkillCaster Active(CombatantState player, params SkillEffect[] effects) =>
        new(player, [new EquippedSkill(Skill(SkillType.Active, Level(1, [Chance(100)], effects)), 1, 1)]);

    [Fact]
    public void PercentDamage_CutsOpponentCurrentHp()
    {
        var caster = Active(Player(), new PercentDamageEffect(Percent: 10, Rounds: 0));

        var cast = Assert.Single(caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0), opponentHealthPoints: 500));

        Assert.Equal(50, cast.OpponentDamage);
    }

    [Fact]
    public void DamageOverTime_HitsEachRound()
    {
        // 施毒：每回合智力×10%（智力 50 → 5），持續 3 回合
        var caster = Active(Player(), new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 0.1)], Rounds: 3));
        caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));

        var damage = new List<int> { caster.DamageOverTime() };
        for (var round = 2; round <= 4; round++)
        {
            caster.ExpireAtRoundStart();
            damage.Add(caster.DamageOverTime());
        }

        Assert.Equal([5, 5, 5, 0], damage);
    }

    // 持續傷害在下一回合開頭（回合事件之後）生效，記成技能事件；打倒怪物就結束戰鬥。
    // 怪物的異常狀態抵抗值 0，一定施加：智力 50 × 100 = 5000
    [Fact]
    public void DamageOverTime_DefeatsMonsterWhenTheNextRoundBegins()
    {
        var poison = Skill(SkillType.Active, Level(1, [Chance(100)], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 100)], Rounds: 3)]));

        var outcome = WogBattle.Run(Player(), Monster().WithoutStatusResistance(), [new EquippedSkill(poison, 1, 1)], new SeededRandom(7));

        Assert.Equal(CombatSide.Player, outcome.Winner);
        var tick = outcome.Events.OfType<SkillEvent>().Last();
        Assert.Equal((5000, 0), (tick.Damage, tick.OpponentHealthPointsAfter));
        Assert.Equal(new RoundEvent(outcome.Events[^3].AtSeconds, 2), outcome.Events[^3]);
        Assert.IsType<DefeatEvent>(outcome.Events[^1]);
    }

    // 發動那一次是施放；下一回合開頭起的持續傷害標成持續結算（智力 50 × 0.1 = 5）
    [Fact]
    public void DamageOverTime_TicksAreMarkedLasting()
    {
        var poison = Skill(SkillType.Active, Level(1, [Chance(100)], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 0.1)], Rounds: 3)]));

        var outcome = WogBattle.Run(Player(), Monster().WithoutStatusResistance(), [new EquippedSkill(poison, 1, 1)], new SeededRandom(7));

        var events = outcome.Events.OfType<SkillEvent>().Take(2).ToList();
        Assert.Equal((false, 0), (events[0].Lasting, events[0].Damage));
        Assert.Equal((true, 5), (events[1].Lasting, events[1].Damage));
    }

    // 常駐削減對手 SP 每回合生效：事件帶出實際削減的量（30 → 10 → 0），削完就沒有事件
    [Fact]
    public void AlwaysOnSkillPointsReduction_RecordsTheSpRemoved()
    {
        var drain = Skill(SkillType.Passive, Level(1, [], [new ReduceSkillPointsEffect(Amount: 20, PercentOfMaximum: null, Rounds: 0)]));

        var outcome = WogBattle.Run(Player(), Monster() with { ManaPoints = 30, MaxManaPoints = 30 }, [new EquippedSkill(drain, 1, 4)], new SeededRandom(7));

        Assert.Equal([20, 10], outcome.Events.OfType<SkillEvent>().Select(skill => skill.OpponentManaPointsLoss));
    }

    [Fact]
    public void ChanceCoversAllEffects()
    {
        // 施毒：機率 25% 擲 20，對手物理傷害降低與持續傷害兩個效果都生效
        var skill = Skill(SkillType.Active, Level(1, [Chance(25)],
        [
            Change(SkillStat.PhysicalDamage, percent: -8, target: SkillTarget.Opponent) with { Rounds = 3 },
            new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Intelligence, 0.1)], Rounds: 3),
        ]));
        var caster = new SkillCaster(Player(), [new EquippedSkill(skill, 1, 1)]);

        caster.CastBeforeAttack(1000, 100, new ScriptedRandom(Roll(20)));

        Assert.Equal((0.92, 5), (Math.Round(caster.Current.EnemyPhysicalDamage, 10), caster.DamageOverTime()));
    }

    [Fact]
    public void MagicDamageReduction_LowersMagicTaken()
    {
        var caster = AlwaysOn(Player(), new DamageReductionEffect(SkillAttackKind.Magic, 20, Rounds: 0));

        Assert.Equal((80, 100), (caster.Current.DamageTaken(AttackKind.Magic, 100), caster.Current.DamageTaken(AttackKind.Physical, 100)));
    }

    [Fact]
    public void RestoreSkillPoints_UsesPercentOfMaximum()
    {
        // 魔力吸收：回復 SP 最大值×10%（最大 100 → 10）
        var caster = Active(Player(sp: 50), new RestoreEffect(SkillResource.SkillPoints, null, null, Rounds: 0) { PercentOfMaximum = 10 });

        var cast = Assert.Single(caster.CastBeforeAttack(1000, 50, new ScriptedRandom(0.0)));

        Assert.Equal((60, 10), (cast.ManaPointsAfter, cast.ManaPointsGain));
    }

    [Fact]
    public void AttackElement_ChangesElementMultiplier()
    {
        // 魔劍-火：攻擊屬性轉成火（3），打木（4）的怪是剋制 1.2
        var caster = AlwaysOn(Player(), new AttackElementEffect(Element: new FixedElement(3), Rounds: 0));
        var attacker = caster.Current.AttackingAs(Player());

        Assert.Equal(1.2, RoundResolver.Strike(attacker, Monster() with { Element = 4 }, [AttackKind.Magic], new ScriptedRandom(0.0)).ElementMultiplier);
        Assert.Equal(0, caster.Current.DefendingAs(Player()).Element);
    }

    [Fact]
    public void ElementAdvantage_RaisesAdvantageDamage()
    {
        var fire = Player() with { Element = 3 };

        var result = RoundResolver.Strike(fire, Monster() with { Element = 4 }, [AttackKind.Magic], new ScriptedRandom(0.0), new BattleModifiers(ElementAdvantagePercent: 5));

        Assert.Equal(1.26, result.ElementMultiplier, 10);
        Assert.Equal(5, AlwaysOn(Player(), new ElementAdvantageEffect(Percent: 5, Rounds: 0)).Current.ElementAdvantagePercent);
    }

    [Fact]
    public void ReduceSkillPoints_LowersOpponentSp()
    {
        var caster = Active(Player(), new ReduceSkillPointsEffect(Amount: 20, PercentOfMaximum: null, Rounds: 0));

        var cast = Assert.Single(caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0), opponentManaPoints: 100));

        Assert.Equal(20, cast.OpponentManaPointsLoss);
    }

    [Fact]
    public void Silence_BlocksOpponentSkills()
    {
        // 被封鎖 2 回合的一方：技能不發動也不擲骰，第 3 回合恢復
        var random = new ScriptedRandom(0.0);
        var silenced = Active(Player(), AttackPercent(5, rounds: 0));
        silenced.Silence(rounds: 2);

        var activations = new List<int>();
        for (var round = 1; round <= 3; round++)
        {
            if (round > 1)
            {
                silenced.ExpireAtRoundStart();
            }

            activations.Add(silenced.CastBeforeAttack(1000, 100, random).Count);
        }

        Assert.Equal([0, 0, 1], activations);
        Assert.Equal(1, random.Consumed);
    }

    [Theory]
    [InlineData(2, 2)]
    [InlineData(0, 1)]
    public void Silence_OnSuccess_ReportsRoundsForTheOpponent(int rounds, int expected)
    {
        var cast = Assert.Single(Active(Player(), new SilenceEffect(Chance: 10, rounds)).CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));

        Assert.Equal(expected, cast.SilenceRounds);
    }

    [Fact]
    public void Silence_KeepsSkillsAlreadyActive()
    {
        var player = Player();
        var caster = Active(player, AttackPercent(5, rounds: 3));
        caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));

        caster.Silence(rounds: 2);

        Assert.Equal(210, AttackAfter(caster, player));
    }

    [Theory]
    [InlineData(25, 0)]
    [InlineData(15, 45)]
    public void BonusDamageChance_RollsAfterActivation(int roll, int expected)
    {
        // 暗器：發動後另擲 20%，擲中才追加 力量×45%（力量 100 → 45）
        var caster = Active(Player(str: 100),
            new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.45)], Rounds: 1) { Chance = 20 });

        caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0, 0.0, Roll(roll)));

        Assert.Equal(expected, caster.Current.PartBonusDamage(AttackKind.Physical));
    }

    [Fact]
    public void AlwaysOnPercentDamage_AppliesEveryTiming()
    {
        var caster = AlwaysOn(Player(), new PercentDamageEffect(Percent: 10, Rounds: 0));

        var first = caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0), opponentHealthPoints: 500);
        caster.ExpireAtRoundStart();
        var second = caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0), opponentHealthPoints: 450);

        Assert.Equal([50, 45], first.Concat(second).Select(cast => cast.OpponentDamage));
    }

    private static SkillCost HitPointsPercent(double percent) => new(SkillCostKind.HitPoints, 0) { Percent = percent };

    [Fact]
    public void StatAbove_BlocksWhenLower()
    {
        // 劍雨：魔法傷害比對手高才發動；50 對 60 不發動、不扣 SP、不擲骰
        var skill = Skill(SkillType.Active, Level(1,
            [new SkillCondition(SkillConditionKind.StatAbove, 0) { Stat = SkillScalingBasis.MagicDamage }, Chance(40)],
            [AttackPercent(5)], costs: [new SkillCost(SkillCostKind.SkillPoints, 5)]));
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Player() with { MagicDamage = Damage.Fixed(50) }, [new EquippedSkill(skill, 1, 1)], opponent: Monster() with { MagicDamage = Damage.Fixed(60) });

        Assert.Empty(caster.CastBeforeAttack(1000, 100, random));
        Assert.Equal(0, random.Consumed);
        Assert.Single(new SkillCaster(Player() with { MagicDamage = Damage.Fixed(70) }, [new EquippedSkill(skill, 1, 1)], opponent: Monster() with { MagicDamage = Damage.Fixed(60) })
            .CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));
    }

    [Fact]
    public void HitPointsCost_PaidOnActivation()
    {
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(50)], costs: [HitPointsPercent(45)]));

        var cast = Assert.Single(new SkillCaster(Player(hp: 1000), [new EquippedSkill(skill, 1, 1)]).CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));

        Assert.Equal((550, 450), (cast.HealthPointsAfter, cast.HealthPointsCost));
    }

    [Fact]
    public void UnaffordableCost_BlocksSkill()
    {
        // HP 必須大於消耗量：目前 400、扣 45%（450）→ 不發動、不擲骰
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(50)], costs: [HitPointsPercent(45)]));
        var random = new ScriptedRandom(0.0);

        Assert.Empty(new SkillCaster(Player(hp: 400), [new EquippedSkill(skill, 1, 1)]).CastBeforeAttack(400, 100, random));
        Assert.Equal(0, random.Consumed);
    }

    [Fact]
    public void EffectValues_UseResourcesBeforeCost()
    {
        // 魔力爆發：消耗全部 SP，魔法傷害 + SP×0.1；SP 300、魔法傷害 100 → 130，SP 變 0
        var player = Player() with { MagicDamage = Damage.Fixed(100), ManaPoints = 300, MaxManaPoints = 300 };
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)],
            [Change(SkillStat.MagicDamage, scaling: [new SkillScaling(SkillScalingBasis.SkillPoints, 0.1)]) with { Rounds = 1 }],
            costs: [new SkillCost(SkillCostKind.SkillPoints, 0) { All = true }]));
        var caster = new SkillCaster(player, [new EquippedSkill(skill, 1, 1)]);

        var cast = Assert.Single(caster.CastBeforeAttack(1000, 300, new ScriptedRandom(0.0)));

        Assert.Equal((130, 0, 300), (caster.Current.ApplyToCaster(player).MagicMaximum, cast.ManaPointsAfter, cast.ManaPointsCost));
    }

    [Fact]
    public void MonsterMoneyCost_IsNotPaid()
    {
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)], [AttackPercent(5)], costs: [new SkillCost(SkillCostKind.Money, 100)]));

        // 金錢不限（怪物）時照樣發動、不記扣錢；玩家錢不夠就不發動
        var unlimited = Assert.Single(new SkillCaster(Player(), [new EquippedSkill(skill, 1, 1)]).CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));
        var poor = new SkillCaster(Player(), [new EquippedSkill(skill, 1, 1)], money: 50).CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));
        var rich = new SkillCaster(Player(), [new EquippedSkill(skill, 1, 1)], money: 500);
        var paid = Assert.Single(rich.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0)));

        Assert.Equal((0, 0, 100, 400L), (unlimited.MoneyCost, poor.Count, paid.MoneyCost, rich.Money!.Value));
    }

    [Theory]
    [InlineData(300, 500, true)]
    [InlineData(600, 500, false)]
    public void HitPointsBelowOpponent_TriggersOnlyWhenBehind(int hp, int opponentHp, bool activates)
    {
        var skill = Skill(SkillType.Active, Level(1, [new SkillCondition(SkillConditionKind.HitPointsBelowOpponent, 0)], [AttackPercent(5)]));

        var casts = new SkillCaster(Player(hp: hp), [new EquippedSkill(skill, 1, 1)]).CastBeforeAttack(hp, 100, new ScriptedRandom(0.0), opponentHp);

        Assert.Equal(activates, casts.Count == 1);
    }

    [Fact]
    public void RoundEndTiming_ActivatesAtRoundEnd()
    {
        var skill = Skill(SkillType.Active, Level(1, [Chance(100)], [new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 1)], null, 0)]))
            with { Timing = SkillTiming.RoundEnd };
        var caster = new SkillCaster(Player(hp: 500), [new EquippedSkill(skill, 1, 1)]);

        Assert.Empty(caster.CastBeforeAttack(500, 100, new ScriptedRandom(0.0)));
        Assert.Equal(550, Assert.Single(caster.CastAtRoundEnd(500, 100, new ScriptedRandom(0.0))).HealthPointsAfter);
    }
}

internal static class SkillCasterTestExtensions
{
    // 施放一次（擲骰都中），回傳同一個 caster 方便串接
    public static SkillCaster AfterCast(this SkillCaster caster)
    {
        caster.CastBeforeAttack(1000, 100, new ScriptedRandom(0.0));
        return caster;
    }
}