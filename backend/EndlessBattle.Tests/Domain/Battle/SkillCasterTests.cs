using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

public class SkillCasterTests
{
    private static readonly SkillDefinition Burst = TestSkills.Battle("burst", "爆氣", SkillPreset.AtMultiplier);
    private static readonly SkillDefinition IronSkin = TestSkills.Battle("iron-skin", "硬甲", SkillPreset.DfMultiplier, SkillType.Passive);
    private static readonly SkillDefinition Lullaby = TestSkills.Battle("lullaby", "靡靡之音", SkillPreset.EnemyMagicCriticalResistanceDown);
    private static readonly SkillDefinition ManaSurge = TestSkills.Battle("mana-surge", "魔力增幅", SkillPreset.MatMultiplier);

    private static CombatantState Player(int sp) =>
        new(HealthPoints: 100, MaxHealthPoints: 100, ManaPoints: sp, MaxManaPoints: sp, PhysicalDamage: Damage.Fixed(100), MagicDamage: Damage.Fixed(0), PhysicalArmor: 50, MagicArmor: 50, Agility: 20, Spirit: 25, Element: 0, Strength: 100, Intelligence: 0);

    // 欄位 3、1、2 亂序傳入，擲骰都是 0.0 → 1，不超過任何等級的發動率（30 + 10·lv）。依欄位 1→5：
    // 爆氣 lv1 sp 5（20 → 15）、魔力增幅 lv2 sp 8（15 → 7）、靡靡之音 lv3 sp 11 > 7 → 不擲骰也不扣。
    // 修正值：at ×1.01、mat ×1.02，其他維持預設
    [Fact]
    public void Caster_CastsInSlotOrder_AndDeductsSp()
    {
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Player(sp: 20),
        [
            new EquippedSkill(Lullaby, Level: 3, Slot: 3),
            new EquippedSkill(Burst, Level: 1, Slot: 1),
            new EquippedSkill(ManaSurge, Level: 2, Slot: 2),
        ]);

        var casts = caster.CastBeforeAttack(healthPoints: 100, manaPoints: 20, random);

        Assert.Equal(["burst", "mana-surge"], casts.Select(cast => cast.Equipped.Skill.Id));
        Assert.Equal([15, 7], casts.Select(cast => cast.ManaPointsAfter));
        Assert.Equal(2, random.Consumed);
        Assert.Equal(1.01, caster.Current.PhysicalDamage, 10);
        Assert.Equal(1.02, caster.Current.MagicDamage, 10);
        Assert.Equal(new BattleModifiers(), caster.Current with { PhysicalDamage = 1, MagicDamage = 1 });
    }

    // 被動常駐：裝上就生效、不擲骰、不扣 SP，回合開頭也不會失效
    [Fact]
    public void Caster_PassivesAreAlwaysOn_WithoutRollOrSp()
    {
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(sp: 0), [new EquippedSkill(IronSkin, Level: 2, Slot: 4)]);

        Assert.Equal(1.02, caster.Current.PhysicalArmor, 10);
        Assert.Empty(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, random));
        caster.ExpireAtRoundStart();
        caster.ExpireAtRoundStart();

        Assert.Equal(0, random.Consumed);
        Assert.Equal(1.02, caster.Current.PhysicalArmor, 10);
    }

    // 攻擊後的被動（嗜血 lv5：傷害 ×0.1）每次物理命中都回復，不擲骰、不扣 SP
    [Fact]
    public void Caster_PassiveAfterHit_HealsWithoutRollOrSp()
    {
        var bloodthirst = TestSkills.Battle("bloodthirst", "嗜血", SkillPreset.Bloodthirst, SkillType.Passive, SkillTiming.AfterHit, rounds: 1);
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(sp: 0), [new EquippedSkill(bloodthirst, Level: 5, Slot: 4)]);

        var first = Assert.Single(caster.CastAfterHit(SkillTiming.AfterHit, damage: 150, healthPoints: 50, manaPoints: 0, random));
        var second = Assert.Single(caster.CastAfterHit(SkillTiming.AfterHit, damage: 150, healthPoints: 65, manaPoints: 0, random));

        Assert.Equal((65, 0, 15), (first.HealthPointsAfter, first.ManaPointsAfter, first.Heal));
        Assert.Equal((80, 0, 15), (second.HealthPointsAfter, second.ManaPointsAfter, second.Heal));
        Assert.Equal(0, random.Consumed);
    }

    // 依 WogBattle 的順序跑 n 回合（回合開頭失效 → 出手前施放），回傳有施放的回合
    private static List<int> CastRounds(SkillCaster caster, int rounds, int hp, IRandomSource random)
    {
        var castRounds = new List<int>();
        for (var round = 1; round <= rounds; round++)
        {
            caster.ExpireAtRoundStart();
            if (caster.CastBeforeAttack(hp, manaPoints: 100, random).Count > 0)
            {
                castRounds.Add(round);
            }
        }

        return castRounds;
    }

    // 冷卻 2、持續 1 回合，擲骰都是 0.0（必中）：第 1 回合施放，接下來 2 次玩家出手（第 2、3 回合）冷卻中、不擲骰，
    // 第 4 回合冷卻結束可再施放，第 5 回合又在冷卻中。只擲了 2 顆
    [Fact]
    public void Caster_CooldownBlocksTheNextPlayerTurns()
    {
        var strike = TestSkills.Battle("strike", "強擊", SkillPreset.AtMultiplier, rounds: 1, cooldown: 2);
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Player(sp: 100), [new EquippedSkill(strike, Level: 1, Slot: 1)]);

        Assert.Equal([1, 4], CastRounds(caster, rounds: 5, hp: 100, random));
        Assert.Equal(2, random.Consumed);
    }

    // SP 不夠時不發動、不擲骰，也不進冷卻：強擊 lv1 耗 5、冷卻 3。第 1 回合 SP 4 不發；第 2 回合 SP 夠了立刻發動
    [Fact]
    public void Caster_SpShortActive_DoesNotStartCooldown()
    {
        var strike = TestSkills.Battle("strike", "強擊", SkillPreset.AtMultiplier, rounds: 1, cooldown: 3);
        var random = new ScriptedRandom(0.0);
        var caster = new SkillCaster(Player(sp: 100), [new EquippedSkill(strike, Level: 1, Slot: 1)]);

        caster.ExpireAtRoundStart();
        Assert.Empty(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 4, random));
        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 5, random));

        Assert.Equal(1, random.Consumed);
    }

    // 規格 battle-turn-flow「Cooldown 4」：冷卻 4、機率 100、SP 一直夠 → 跑 6 回合只在第 1 與第 6 回合發動
    [Fact]
    public void Cooldown_four_cast_in_round_one_is_ready_again_in_round_six()
    {
        var strike = TestSkills.Battle("strike", "強擊", SkillPreset.AtMultiplier, rounds: 1, cooldown: 4).WithActivationRate(100);
        var caster = new SkillCaster(Player(sp: 100), [new EquippedSkill(strike, Level: 1, Slot: 1)]);

        Assert.Equal([1, 6], CastRounds(caster, rounds: 6, hp: 100, new ScriptedRandom(0.99)));
    }

    // 發動那一回合本身不算冷卻：Cooldown 1 → 第 1 回合發動、第 2 回合不能發、第 3 回合起可以再發
    [Fact]
    public void Caster_CooldownOne_SkipsExactlyOneTurn()
    {
        var strike = TestSkills.Battle("strike", "強擊", SkillPreset.AtMultiplier, rounds: 1, cooldown: 1);
        var caster = new SkillCaster(Player(sp: 100), [new EquippedSkill(strike, Level: 1, Slot: 1)]);

        Assert.Equal([1, 3], CastRounds(caster, rounds: 3, hp: 100, new ScriptedRandom(0.0)));
    }

    // Cooldown 0 且只持續 1 回合：下一回合就能再判斷，每回合都發動
    [Fact]
    public void Caster_CooldownZero_AllowsTheNextTurn()
    {
        var strike = TestSkills.Battle("strike", "強擊", SkillPreset.AtMultiplier, rounds: 1);
        var caster = new SkillCaster(Player(sp: 100), [new EquippedSkill(strike, Level: 1, Slot: 1)]);

        Assert.Equal([1, 2, 3], CastRounds(caster, rounds: 3, hp: 100, new ScriptedRandom(0.0)));
    }

    // 治癒（hpBelow 50）：智力 20、lv1 回復 20。HP 49／100 低於 50% 必定發動、不擲骰；50／100 不低於門檻就不發
    [Theory]
    [InlineData(49, true)]
    [InlineData(50, false)]
    public void Caster_HpBelow_FiresOnlyUnderThresholdWithoutRoll(int hp, bool fires)
    {
        var heal = TestSkills.Battle("heal", "治癒", SkillPreset.Heal, rounds: 1, trigger: TestTrigger.HpBelow(50));
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(sp: 100) with { Intelligence = 20 }, [new EquippedSkill(heal, Level: 1, Slot: 1)]);

        var casts = caster.CastBeforeAttack(hp, manaPoints: 100, random);

        Assert.Equal(fires ? [(hp + 20, 95)] : [], casts.Select(cast => (cast.HealthPointsAfter, cast.ManaPointsAfter)));
        Assert.Equal(0, random.Consumed);
    }

    // 回復技滿血時不發動：門檻最高 99%，HP 100／100 永遠不觸發
    [Fact]
    public void Caster_HpBelowHeal_SkipsAtFullHp()
    {
        var heal = TestSkills.Battle("heal", "治癒", SkillPreset.Heal, rounds: 1, trigger: TestTrigger.HpBelow(99));
        var caster = new SkillCaster(Player(sp: 100) with { Intelligence = 20 }, [new EquippedSkill(heal, Level: 1, Slot: 1)]);

        Assert.Empty(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 100, new ScriptedRandom(0.0)));
    }

    // hpBelow 也吃冷卻：冷卻 4、HP 一直低於門檻，第 1 回合發動後第 2～5 回合不發，第 6 回合再發
    [Fact]
    public void Caster_HpBelow_RespectsCooldown()
    {
        var heal = TestSkills.Battle("heal", "治癒", SkillPreset.Heal, rounds: 1, cooldown: 4, trigger: TestTrigger.HpBelow(50));
        var caster = new SkillCaster(Player(sp: 100) with { Intelligence = 20 }, [new EquippedSkill(heal, Level: 1, Slot: 1)]);

        Assert.Equal([1, 6], CastRounds(caster, rounds: 6, hp: 10, new ScriptedRandom(0.0)));
    }

    // 掛 hpBelow 的被動：平時不生效，HP 低於門檻才觸發；不擲骰、不扣 SP（SP 0 也能發）。硬甲 lv2 觸發後 df ×1.02
    [Fact]
    public void Caster_TriggeredPassive_AppliesOnlyWhenTriggered_WithoutSp()
    {
        var lastStand = TestSkills.Battle("last-stand", "背水", SkillPreset.DfMultiplier, SkillType.Passive, trigger: TestTrigger.HpBelow(30));
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(sp: 0), [new EquippedSkill(lastStand, Level: 2, Slot: 4)]);

        Assert.Equal(1.0, caster.Current.PhysicalArmor);
        Assert.Empty(caster.CastBeforeAttack(healthPoints: 30, manaPoints: 0, random));
        var cast = Assert.Single(caster.CastBeforeAttack(healthPoints: 29, manaPoints: 0, random));

        Assert.Equal(0, cast.ManaPointsAfter);
        Assert.Equal(1.02, caster.Current.PhysicalArmor, 10);
        Assert.Equal(0, random.Consumed);
    }

    // 觸發型被動也能擲骰（chance 型）：lv5 發動率 80。第 1 回合擲 0.99 → 100 不發；第 2 回合擲 0.0 → 1 發動，不扣 SP，
    // 效果照該級 rounds 持續 3 回合（第 2～4 回合），持續中不再擲骰；第 5 回合開頭失效後再擲 0.0 又發動。共擲 3 顆
    [Fact]
    public void Caster_ChancePassive_RollsAndLastsItsRounds()
    {
        var guard = TestSkills.Battle("guard", "架式", SkillPreset.DfMultiplier, SkillType.Passive, rounds: 3, trigger: TestTrigger.Chance);
        var random = new ScriptedRandom(0.0, 0.99);
        var caster = new SkillCaster(Player(sp: 0), [new EquippedSkill(guard, Level: 5, Slot: 4)]);
        var dfByRound = new List<double>();

        for (var round = 1; round <= 5; round++)
        {
            caster.ExpireAtRoundStart();
            Assert.All(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, random), cast => Assert.Equal(0, cast.ManaPointsAfter));
            dfByRound.Add(Math.Round(caster.Current.PhysicalArmor, 10));
        }

        Assert.Equal([1.0, 1.05, 1.05, 1.05, 1.05], dfByRound);
        Assert.Equal(3, random.Consumed);
    }

    // 攻擊後的被動也吃冷卻（嗜血 lv5、冷卻 1）：第 1 回合第一下回復，同回合第二下與第 2 回合都在冷卻中，第 3 回合再回復
    [Fact]
    public void Caster_PassiveAfterHit_RespectsCooldown()
    {
        var bloodthirst = TestSkills.Battle("bloodthirst", "嗜血", SkillPreset.Bloodthirst, SkillType.Passive, SkillTiming.AfterHit, rounds: 1, cooldown: 1);
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(sp: 0), [new EquippedSkill(bloodthirst, Level: 5, Slot: 4)]);
        var heals = new List<int>();

        for (var round = 1; round <= 3; round++)
        {
            caster.ExpireAtRoundStart();
            heals.Add(caster.CastAfterHit(SkillTiming.AfterHit, damage: 150, healthPoints: 10, manaPoints: 0, random).Sum(cast => cast.Heal));
            heals.Add(caster.CastAfterHit(SkillTiming.AfterHit, damage: 150, healthPoints: 10, manaPoints: 0, random).Sum(cast => cast.Heal));
        }

        Assert.Equal([15, 0, 0, 0, 15, 0], heals);
        Assert.Equal(0, random.Consumed);
    }

    // SP 剛好等於消耗（爆氣 lv1 sp 5）也能施放，施放後 SP 為 0
    [Fact]
    public void Caster_CastsWhenSpEqualsCost()
    {
        var caster = new SkillCaster(Player(sp: 5), [new EquippedSkill(Burst, Level: 1, Slot: 1)]);

        var cast = Assert.Single(caster.CastBeforeAttack(healthPoints: 100, manaPoints: 5, new ScriptedRandom(0.0)));

        Assert.Equal(0, cast.ManaPointsAfter);
    }

    // 技能表的公式（value = lv）；玩家力量 100、精神 25
    public static TheoryData<SkillPreset, int, BattleModifiers> EffectFormulas => new()
    {
        { SkillPreset.AtMultiplier, 5, new BattleModifiers(PhysicalDamage: 1.05) },
        { SkillPreset.MatMultiplier, 5, new BattleModifiers(MagicDamage: 1.05) },
        { SkillPreset.DfMultiplier, 5, new BattleModifiers(PhysicalArmor: 1.05) },
        { SkillPreset.MdfMultiplier, 5, new BattleModifiers(MagicArmor: 1.05) },
        { SkillPreset.EvasionRatingUp, 5, new BattleModifiers { RatingPercent = RatingPercents.Zero with { Evasion = 5 } } },
        { SkillPreset.MultiHit, 3, new BattleModifiers(PhysicalDamage: 0.97, PhysicalHits: 4) },
        { SkillPreset.MagicMultiHit, 3, new BattleModifiers(MagicHits: 4) },
        { SkillPreset.EnemyMagicCriticalResistanceDown, 5, new BattleModifiers { EnemyRatingPercent = RatingPercents.Zero with { MagicCriticalResistance = -5 } } },
        { SkillPreset.EnemyAttackDown, 5, new BattleModifiers(EnemyPhysicalDamage: 0.9, EnemyMagicDamage: 0.9) },
        { SkillPreset.Heal, 5, new BattleModifiers() },
        { SkillPreset.WarGodWrath, 1, new BattleModifiers(FlatPhysicalDamage: 45, HitRate: -70) },
        { SkillPreset.Counter, 5, new BattleModifiers(PhysicalDamage: 1.05, PhysicalTaken: 0.82) },
        { SkillPreset.CritChanceUp, 5, new BattleModifiers(CritChanceBonus: 10) },
        { SkillPreset.Bloodthirst, 5, new BattleModifiers() },
        { SkillPreset.BonusDamage, 5, new BattleModifiers(BonusDamage: 10) },
        { SkillPreset.Stun, 5, new BattleModifiers(StunChance: 15) },
    };

    [Theory]
    [MemberData(nameof(EffectFormulas))]
    public void Caster_AppliesEffectFormulas(SkillPreset effect, int level, BattleModifiers expected)
    {
        var caster = new SkillCaster(Player(sp: 100), [new EquippedSkill(TestSkills.Battle("skill", "技能", effect), level, Slot: 1)]);

        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 100, new ScriptedRandom(0.0));

        Assert.Equal(Normalize(expected), Normalize(caster.Current));
    }

    private static readonly BattleRatings EnteredWith = new(Hit: 150, Evasion: 200, PhysicalCritical: 300, MagicCritical: 40, PhysicalCriticalResistance: 50,
        MagicCriticalResistance: 60, MagicResistance: 70, StatusResistance: 80);

    private static SkillCaster Always(CombatantState owner, params StatChangeEffect[] effects) =>
        new(owner, [new EquippedSkill(new SkillDefinition("rating", "戰鬥值", SkillType.Passive, SkillTiming.BeforeAttack, "說明",
            [new SkillLevel(1, Money: 0, Cooldown: 0, [], [], effects)]), 1, 4)]);

    private static StatChangeEffect Rating(SkillStat stat, double? percent = null, double? amount = null, SkillTarget target = SkillTarget.Caster) =>
        new(target, stat, percent, amount, null, Rounds: 3);

    // 規格 combat-stat-weights Scenario「A rating percent raises the caster's rating」：迴避 200 +10% → 220，命中不變
    [Fact]
    public void RatingChange_PercentRaisesTheCasterRating()
    {
        var player = Player(sp: 100) with { EntryRatings = EnteredWith };

        var changed = Always(player, Rating(SkillStat.EvasionRating, percent: 10)).Current.ApplyToCaster(player);

        Assert.Equal((220, 150), (changed.Evasion, changed.Hit));
    }

    // 規格 Example「combining changes to one rating」：自己的效果與對手的效果疊在同一個值上
    public static TheoryData<string, int, StatChangeEffect[], StatChangeEffect[], int> CombinedRatingChanges => new()
    {
        { "percent 10 and percent 5", 200, [Rating(SkillStat.EvasionRating, percent: 10), Rating(SkillStat.EvasionRating, percent: 5)], [], 230 },
        { "percent -30 from the opponent", 200, [], [Rating(SkillStat.EvasionRating, percent: -30, target: SkillTarget.Opponent)], 140 },
        { "percent 10 and amount 40", 200, [Rating(SkillStat.EvasionRating, percent: 10), Rating(SkillStat.EvasionRating, amount: 40)], [], 260 },
        { "percent -150", 20, [Rating(SkillStat.EvasionRating, percent: -150)], [], 0 },
        { "amount -490", 200, [], [Rating(SkillStat.EvasionRating, amount: -490, target: SkillTarget.Opponent)], 0 },
        { "amount -490 and percent 50", 200, [Rating(SkillStat.EvasionRating, percent: 50)], [Rating(SkillStat.EvasionRating, amount: -490, target: SkillTarget.Opponent)], 0 },
        { "0 with percent 50", 0, [Rating(SkillStat.EvasionRating, percent: 50)], [], 0 },
        { "0 with amount 30", 0, [Rating(SkillStat.EvasionRating, amount: 30)], [], 30 },
    };

    [Theory]
    [MemberData(nameof(CombinedRatingChanges))]
    public void RatingChange_CombinesLikeDamageAndArmor(string row, int entered, StatChangeEffect[] own, StatChangeEffect[] opponents, int expected)
    {
        var player = Player(sp: 100) with { EntryRatings = EnteredWith with { Evasion = entered } };

        var changed = Always(Player(sp: 100), opponents).Current.ApplyToOpponent(Always(player, own).Current.ApplyToCaster(player));

        Assert.True(expected == changed.Evasion, $"{row}: {changed.Evasion}");
    }

    // 規格 Scenario「A rating reduced to 0 leaves no chance」：物理暴擊 300 被扣 490 → 0，對物理暴擊抵抗 300 的暴擊率 0%
    [Fact]
    public void RatingChange_ReducedToZeroLeavesNoChance()
    {
        var attacker = Player(sp: 100) with { EntryRatings = EnteredWith };

        var lowered = Always(Player(sp: 100), Rating(SkillStat.PhysicalCriticalRating, amount: -490, target: SkillTarget.Opponent)).Current.ApplyToOpponent(attacker);

        Assert.Equal(0, lowered.PhysicalCritical);
        Assert.Equal(0, CombatFormulas.CriticalChance(lowered.PhysicalCritical, 300, skillPoints: 0));
    }

    // 規格 Scenario「Initiative ignores rating changes」：敏捷都是 100，一方迴避 +30% → 先攻率仍是 50%
    [Fact]
    public void RatingChange_DoesNotChangeInitiative()
    {
        var player = Player(sp: 100) with { Agility = 100 };

        var changed = Always(player, Rating(SkillStat.EvasionRating, percent: 30)).Current.ApplyToCaster(player);

        Assert.Equal(50, CombatFormulas.InitiativeChance(changed.Agility, 100));
    }

    private static BattleModifiers Normalize(BattleModifiers modifiers) => modifiers with
    {
        PhysicalDamage = Math.Round(modifiers.PhysicalDamage, 10),
        MagicDamage = Math.Round(modifiers.MagicDamage, 10),
        PhysicalArmor = Math.Round(modifiers.PhysicalArmor, 10),
        MagicArmor = Math.Round(modifiers.MagicArmor, 10),
        PhysicalTaken = Math.Round(modifiers.PhysicalTaken, 10),
        EnemyPhysicalDamage = Math.Round(modifiers.EnemyPhysicalDamage, 10),
        EnemyMagicDamage = Math.Round(modifiers.EnemyMagicDamage, 10),
    };

    // 攻擊技能：冷卻 4、連打 2 下、只持續發動回合
    private static EquippedSkill AttackSkill(string id, int slot, int chance = 100, int skillPoints = 0) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, chance)], skillPoints > 0 ? [new SkillCost(SkillCostKind.SkillPoints, skillPoints)] : [],
                [new MultiHitEffect(SkillAttackKind.Physical, 2, Rounds: 1)])]) { Role = SkillRole.Attack }, 1, slot);

    private static string? UsedAttack(SkillCaster caster, int manaPoints, IRandomSource random) =>
        caster.CastAttack(healthPoints: 100, manaPoints, random) is [var cast] ? cast.Equipped.Skill.Id : null;

    // 規格 battle-turn-flow「At most one attack skill per action」的表：前面的招放不出來就往下找；發動一招後後面的不判定、不擲骰、不扣消耗、不進冷卻
    [Fact]
    public void Only_the_first_castable_attack_skill_is_used()
    {
        // 兩招都能放：只有欄位 1 發動、只擲 1 顆、欄位 2 沒扣 SP（100 − 10）
        var random = new ScriptedRandom(0.99);
        var caster = new SkillCaster(Player(sp: 100), [AttackSkill("second", 2, skillPoints: 20), AttackSkill("first", 1, skillPoints: 10)]);
        caster.ExpireAtRoundStart();
        var first = Assert.Single(caster.CastAttack(healthPoints: 100, manaPoints: 100, random));
        Assert.Equal(("first", 90, 1), (first.Equipped.Skill.Id, first.ManaPointsAfter, random.Consumed));

        // 欄位 1 冷卻中 → 欄位 2（它沒有進冷卻）；兩招都冷卻中 → 普通攻擊
        caster.ExpireAtRoundStart();
        Assert.Equal("second", UsedAttack(caster, manaPoints: 90, random));
        caster.ExpireAtRoundStart();
        Assert.Null(UsedAttack(caster, manaPoints: 70, random));

        // 欄位 1 耗 SP 50、身上只有 20 → 欄位 2（耗 10）
        var shortOfSkillPoints = new SkillCaster(Player(sp: 100), [AttackSkill("first", 1, skillPoints: 50), AttackSkill("second", 2, skillPoints: 10)]);
        shortOfSkillPoints.ExpireAtRoundStart();
        Assert.Equal("second", UsedAttack(shortOfSkillPoints, manaPoints: 20, new ScriptedRandom(0.99)));

        // 欄位 1 機率 50、擲 0.99 沒中 → 欄位 2（機率 100）
        var missed = new SkillCaster(Player(sp: 100), [AttackSkill("first", 1, chance: 50), AttackSkill("second", 2)]);
        missed.ExpireAtRoundStart();
        Assert.Equal("second", UsedAttack(missed, manaPoints: 100, new ScriptedRandom(0.99)));
    }

    // 規格 skill-effects「Silenced caster」：冷卻 4 的攻擊技能第 1 回合發動後被封鎖 2 回合（第 1、2 回合），第 2 回合普通攻擊打中時劍意不生效、
    // 不回傳觸發；冷卻照常倒數 → 第 5 回合還不能發動，第 6 回合才行
    [Fact]
    public void A_silenced_caster_reduces_no_cooldown_when_a_normal_attack_lands()
    {
        var intent = new EquippedSkill(new SkillDefinition("sword-intent", "劍意", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ReduceCooldownEffect(SkillRole.Attack, 1) { Trigger = SkillEffectTrigger.NormalAttackHit }])]), 1, 5);
        var caster = new SkillCaster(Player(sp: 100), [AttackSkill("strike", 1), intent]);
        var random = new ScriptedRandom(0.0);

        caster.ExpireAtRoundStart();
        Assert.Equal("strike", UsedAttack(caster, manaPoints: 100, random));
        caster.Silence(2);
        caster.ExpireAtRoundStart();
        Assert.Empty(caster.NormalAttackLanded(healthPoints: 100, manaPoints: 100));

        var used = new List<string?>();
        for (var round = 3; round <= 6; round++)
        {
            caster.ExpireAtRoundStart();
            used.Add(UsedAttack(caster, manaPoints: 100, random));
        }

        Assert.Equal([null, null, null, "strike"], used);
    }

    // 常駐（沒有條件、消耗、冷卻）的輔助技能，只有一級
    private static EquippedSkill AlwaysOn(params SkillEffect[] effects) =>
        new(new SkillDefinition("always-on", "常駐", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static CombatantState Sturdy(int healthPoints) =>
        new(healthPoints, MaxHealthPoints: 1000, ManaPoints: 0, MaxManaPoints: 0, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    // 規格 skill-effects「An effect can require the caster's HP to be low」：HP×100 < 30×最大 HP 時第二個減傷才算（300 不算、299 算）
    [Fact]
    public void The_reduction_doubles_below_the_threshold()
    {
        var caster = new SkillCaster(Sturdy(healthPoints: 1000),
            [AlwaysOn(new DamageReductionEffect(SkillAttackKind.Physical, 8, 0), new DamageReductionEffect(SkillAttackKind.Physical, 8, 0) { WhileHitPointsBelow = 30 })]);

        caster.UpdateHealthPoints(300);
        Assert.Equal(0.92, caster.Current.PhysicalTaken, 10);

        caster.UpdateHealthPoints(299);
        Assert.Equal(0.84, caster.Current.PhysicalTaken, 10);
    }

    // 規格 skill-effects「A hit that lands starts nothing」：開戰時不生效、沒有迴避就一直不生效；迴避後生效、再迴避不變，出手結束後失效
    [Fact]
    public void An_evasion_effect_waits_for_an_evasion()
    {
        var caster = new SkillCaster(Sturdy(healthPoints: 1000),
            [AlwaysOn(new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, 20, null, 0) { Trigger = SkillEffectTrigger.Evaded })]);
        caster.ExpireAtRoundStart();
        caster.EndAttack();
        Assert.Equal(0, caster.Current.HitRate);

        Assert.True(caster.Evaded());
        Assert.False(caster.Evaded());
        Assert.Equal(20, caster.Current.HitRate);

        caster.EndAttack();
        Assert.Equal(0, caster.Current.HitRate);
    }

    // 規格 skill-effects「A drawback goes away at a higher level」：第 1、2 級額外傷害＋自己命中率 -30，第 3 級只有額外傷害
    [Theory]
    [InlineData(2, -30)]
    [InlineData(3, 0)]
    public void A_drawback_goes_away_at_a_higher_level(int level, double hitRate)
    {
        var bonus = new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.45)], Rounds: 1);
        var drawback = new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, -30, null, Rounds: 1);
        SkillLevel Level(int number, params SkillEffect[] effects) => new(number, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects);
        var reckless = new SkillDefinition("reckless", "捨身", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(1, bonus, drawback), Level(2, bonus, drawback), Level(3, bonus)]) { Role = SkillRole.Attack };
        var caster = new SkillCaster(Player(sp: 0), [new EquippedSkill(reckless, level, Slot: 1)]);

        Assert.Single(caster.CastAttack(healthPoints: 100, manaPoints: 0, new ScriptedRandom(0.0)));
        Assert.Equal(hitRate, caster.Current.HitRate);
    }

    // 規格 skill-effects「A share of the current SP is spent」：目前 SP×10%，最多 50；算出 0 就不發動
    [Theory]
    [InlineData(430, 43)]
    [InlineData(800, 50)]
    [InlineData(15, 2)]
    [InlineData(4, 0)]
    public void A_share_of_the_current_skill_points_is_spent(int skillPoints, int spent)
    {
        var overload = new SkillDefinition("overload", "過載", SkillType.Active, SkillTiming.BeforeAttack, "",
        [
            new SkillLevel(1, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)],
                [new SkillCost(SkillCostKind.SkillPoints, 0) { PercentOfCurrent = 10, Maximum = 50 }], [new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, 1, null, null, Rounds: 1)]),
        ]);
        var caster = new SkillCaster(Player(sp: 1000), [new EquippedSkill(overload, 1, Slot: 1)]);

        var casts = caster.CastBeforeAttack(healthPoints: 100, manaPoints: skillPoints, new ScriptedRandom(0.0));

        Assert.Equal(spent == 0 ? [] : [skillPoints - spent], casts.Select(cast => cast.ManaPointsAfter));
    }

    // 常駐的合奏：增益放大 10%
    private static EquippedSkill Ensemble(int slot = 5) =>
        new(new SkillDefinition("ensemble", "合奏", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new BuffAmplifyEffect(10)])]), 1, slot);

    // 機率 100、持續 3 回合的輔助技能
    private static EquippedSkill LastingSupport(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 5, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static StatChangeEffect CasterPercent(SkillStat stat, double percent) => new(SkillTarget.Caster, stat, percent, null, null, Rounds: 3);

    // 規格 skill-effects「Buffs grow with their number」第 2 列：一招發動中的物理傷害 +20% 變 +22%
    [Fact]
    public void One_lasting_buff_grows_by_ten_percent()
    {
        var caster = new SkillCaster(Player(sp: 0), [LastingSupport("a", 1, CasterPercent(SkillStat.PhysicalDamage, 20)), Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, new ScriptedRandom(0.0));

        Assert.Equal(1.22, caster.Current.PhysicalDamage, 10);
    }

    // 第 1 列：沒有發動中的輔助技能時什麼都不變
    [Fact]
    public void Nothing_changes_without_lasting_buffs()
    {
        var caster = new SkillCaster(Player(sp: 0), [LastingSupport("a", 1, CasterPercent(SkillStat.PhysicalDamage, 20)), Ensemble()]);

        Assert.Equal(new BattleModifiers(), caster.Current);
    }

    // 第 3 列：兩招發動中 → 各 ×1.2：物理傷害 +20% 變 +24%、受到的物理傷害 −10% 變 −12%
    [Fact]
    public void Two_lasting_buffs_grow_by_twenty_percent()
    {
        var caster = new SkillCaster(Player(sp: 0),
            [LastingSupport("a", 1, CasterPercent(SkillStat.PhysicalDamage, 20)), LastingSupport("b", 2, new DamageReductionEffect(SkillAttackKind.Physical, 10, Rounds: 3)), Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, new ScriptedRandom(0.0));

        Assert.Equal((1.24, 0.88), (Math.Round(caster.Current.PhysicalDamage, 10), Math.Round(caster.Current.PhysicalTaken, 10)));
    }

    // 第 4 列：同一招裡的負值不變：物理傷害 +20% 變 +22%、物理護甲 −10% 維持 −10%
    [Fact]
    public void Negative_changes_are_left_alone()
    {
        var caster = new SkillCaster(Player(sp: 0),
            [LastingSupport("a", 1, CasterPercent(SkillStat.PhysicalDamage, 20), CasterPercent(SkillStat.PhysicalArmor, -10)), Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, new ScriptedRandom(0.0));

        Assert.Equal((1.22, 0.9), (Math.Round(caster.Current.PhysicalDamage, 10), Math.Round(caster.Current.PhysicalArmor, 10)));
    }

    // 第 5 列：精神 100、每回合回復 精神 × 0.30 = 30 → 33（四捨五入前放大）
    [Fact]
    public void A_restore_over_rounds_grows_before_rounding()
    {
        var restore = new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3);
        var caster = new SkillCaster(Player(sp: 0) with { Spirit = 100 }, [LastingSupport("c", 1, restore), Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 50, manaPoints: 0, new ScriptedRandom(0.0));

        Assert.Equal(33, Assert.Single(caster.RestoreOverTimeBySkill()).HealthPoints);
    }

    // 缺陷：追加出手的發動帶著算出的 SP 消耗量；不耗 SP 生效時不扣 SP，消耗量照算
    [Theory]
    [InlineData(false, 10)]
    [InlineData(true, 0)]
    public void A_follow_up_cast_carries_the_skill_points_it_spends(bool free, int paid)
    {
        var echo = new EquippedSkill(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [])
            {
                Strikes = [new SkillStrike(StrikeSource.NormalAttack, 100, 1, DamageType: null, JudgedAs: null)],
            }]) { Role = SkillRole.Support }, 1, 4);
        var flow = new EquippedSkill(new SkillDefinition("flow", "魔力奔流", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new FreeSkillPointsEffect(Rounds: 0)])]), 1, 5);
        var caster = new SkillCaster(Player(sp: 100), free ? [echo, flow] : [echo]);

        var cast = Assert.Single(caster.CastFollowUp(healthPoints: 100, manaPoints: 100, new ScriptedRandom(0.0)));

        Assert.Equal((paid, 10), (cast.ManaPointsCost, cast.SkillPointsSpent));
    }

    // 缺陷：常駐的追加出手（迴響）發動後也不算發動中的輔助技能；每回合回復 30 仍只 ×1.1 = 33
    [Fact]
    public void An_always_on_follow_up_is_not_counted()
    {
        var restore = new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3);
        var echo = new EquippedSkill(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }]) { Role = SkillRole.Support }, 1, 4);
        var caster = new SkillCaster(Player(sp: 0) with { Spirit = 100 }, [LastingSupport("c", 1, restore), echo, Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 50, manaPoints: 0, new ScriptedRandom(0.0));
        Assert.Single(caster.CastFollowUp(healthPoints: 50, manaPoints: 0, new ScriptedRandom(0.0)));

        Assert.Equal(33, Assert.Single(caster.RestoreOverTimeBySkill()).HealthPoints);
    }

    // 缺陷：有條件、只有出手沒有效果的輔助技能發動後照樣算一招（「只有下一擊」的排除不能套到空的效果清單）；
    // 每回合回復 30 × 1.2 = 36
    [Fact]
    public void A_conditional_follow_up_without_effects_is_counted()
    {
        var restore = new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3);
        var echo = new EquippedSkill(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)],
            }]) { Role = SkillRole.Support }, 1, 4);
        var caster = new SkillCaster(Player(sp: 0) with { Spirit = 100 }, [LastingSupport("c", 1, restore), echo, Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 50, manaPoints: 0, new ScriptedRandom(0.0));
        Assert.Single(caster.CastFollowUp(healthPoints: 50, manaPoints: 0, new ScriptedRandom(0.0)));

        Assert.Equal(36, Assert.Single(caster.RestoreOverTimeBySkill()).HealthPoints);
    }

    // 規格 skill-effects「Always-on skills are left alone」：常駐的減傷 8% 不放大、也不算一招（發動中的另一招 +20% 只 ×1.1）
    [Fact]
    public void Always_on_buffs_are_left_alone()
    {
        var wall = new EquippedSkill(new SkillDefinition("wall", "鐵壁", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new DamageReductionEffect(SkillAttackKind.Physical, 8, Rounds: 0)])]), 1, 4);
        var caster = new SkillCaster(Player(sp: 0), [LastingSupport("a", 1, CasterPercent(SkillStat.PhysicalDamage, 20)), wall, Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, new ScriptedRandom(0.0));

        Assert.Equal((1.22, 0.92), (Math.Round(caster.Current.PhysicalDamage, 10), Math.Round(caster.Current.PhysicalTaken, 10)));
    }

    // 作用在對手身上的效果不放大
    [Fact]
    public void Effects_on_the_opponent_are_left_alone()
    {
        var caster = new SkillCaster(Player(sp: 0),
            [LastingSupport("a", 1, CasterPercent(SkillStat.PhysicalDamage, 20), new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, 10, null, null, Rounds: 3)), Ensemble()]);

        caster.CastBeforeAttack(healthPoints: 100, manaPoints: 0, new ScriptedRandom(0.0));

        Assert.Equal(1.1, caster.Current.EnemyPhysicalArmor, 10);
    }

    // 缺陷：逐招的追加出手只在開始時取一次施放者的 HP，第一招結算時被扣的血（例如出手被反射）第二招看不到
    [Fact]
    public void Follow_up_skills_read_the_casters_hit_points_before_each_skill()
    {
        static EquippedSkill Echo(string id, int slot) =>
            new(new SkillDefinition(id, "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
                [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }]), 1, slot);
        var caster = new SkillCaster(Player(sp: 0), [Echo("first", 1), Echo("second", 2)]);
        var healthPoints = 100;
        var after = new List<int>();

        caster.CastFollowUp(() => new SkillCaster.CasterResources(healthPoints, 0), new ScriptedRandom(0.0), () => new SkillCaster.SkillOpponent(100, 0, 0, 0, 0), cast =>
        {
            after.Add(cast.HealthPointsAfter);
            healthPoints = cast.HealthPointsAfter - 30;
        });

        Assert.Equal([100, 70], after);
    }

    // 規格 skill-strikes「A layered damage over time is not counted」：冷卻 1、第 1 回合發動並命中，onHit 是 4 回合的持續傷害（疊層或不疊層）、
    // 或疊層加 3 回合的對手能力增減 → 下一次能發動的回合
    [Theory]
    [InlineData(true, false, 3)]
    [InlineData(false, false, 5)]
    [InlineData(true, true, 4)]
    public void A_layered_damage_over_time_is_not_counted_as_lasting(bool layered, bool withStatChange, int nextRound)
    {
        var poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], 4) { Layers = layered ? new DamageOverTimeLayers(1, 5) : null };
        SkillEffect[] onHit = withStatChange ? [poison, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, Percent: -10, Amount: null, Scaling: null, Rounds: 3)] : [poison];
        var skill = new EquippedSkill(new SkillDefinition("hex", "hex", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 10, 1, DamageType.Magic, JudgedAs: null) { OnHit = onHit }],
            }]) { Role = SkillRole.Attack }, 1, 1);
        var caster = new SkillCaster(Player(100), [skill]) { Target = CombatSide.Monster };
        var castRounds = new List<int>();
        for (var round = 1; round <= 6; round++)
        {
            caster.ExpireAtRoundStart();
            if (caster.CastAttack(100, 100, new ScriptedRandom(0.0)).Count > 0)
            {
                castRounds.Add(round);
                caster.StrikeLanded(0, damage: 10, 100, 100, new ScriptedRandom(0.0), opponentHealthPoints: 1000, opponentMaxHealthPoints: 1000);
            }

            caster.EndAttack();
        }

        Assert.Equal([1, nextRound], castRounds.Take(2));
    }
}
