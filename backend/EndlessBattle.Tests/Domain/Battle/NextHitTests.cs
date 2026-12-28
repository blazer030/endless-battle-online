using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Strengthening the next hit」。雙方暴擊值 0、護甲 0（攻擊事件的傷害就是護甲前的傷害）；
// 主角的物理一定打中，怪物打不中
public class NextHitTests
{
    private static BattleRatings Ratings(int hit, int evasion) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Fighter(int physical, int hit = 100, int evasion = 0) =>
        new(100_000, 100_000, 100, 100, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit, evasion) };

    private static readonly CombatantState Harmless = Fighter(0, hit: 0);

    private static readonly NextHitEffect Thirty = new(30, AlwaysCritical: false);

    private static SkillCondition[] ChanceAlways => [new SkillCondition(SkillConditionKind.Chance, 100)];

    // 機率 100、冷卻 40 的怪物輔助技能
    private static EquippedSkill MonsterSupport(SkillEffect effect) =>
        new(new SkillDefinition("monster-support", "monster-support", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 40, ChanceAlways, [], [effect])])
            { Role = SkillRole.Support }, 1, 1);

    // 機率 100、冷卻 40 的攻擊技能：一筆物理 100%
    private static EquippedSkill AttackOf(int hits) =>
        new(new SkillDefinition("slash", "slash", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], []) { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null)] }])
            { Role = SkillRole.Attack }, 1, 2);

    // 普通攻擊命中後追加出手的常駐輔助技能：一筆來源普通攻擊 20%
    private static EquippedSkill Echo() =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }])
            { Role = SkillRole.Support }, 1, 3);

    private static List<(int Round, int Damage)> PlayerHits(BattleOutcome outcome)
    {
        var round = 0;
        var hits = new List<(int, int)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is AttackEvent { Attacker: CombatSide.Player, Stunned: false } attack)
            {
                hits.Add((round, attack.Damage));
            }
        }

        return hits;
    }

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    // 機率 100 的輔助技能，冷卻 cooldown
    private static EquippedSkill Boosting(NextHitEffect effect, int cooldown = 40, string id = "drain", int slot = 1) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect])]) { Role = SkillRole.Support }, 1, slot);

    private static List<int> HitsOf(BattleOutcome outcome, CombatSide side) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == side && !attack.Stunned).Select(attack => attack.Damage)];

    // 50 × 1.15 用浮點相乘是 57.4999…；照規格的倍率應是 57.5，四捨五入成 58。三條出手路徑各釘一條
    [Fact]
    public void A_normal_attack_takes_the_exact_percent() =>
        Assert.Equal(58, HitsOf(WogBattle.Run(Fighter(50), Harmless, [Initiative, Boosting(new NextHitEffect(15, AlwaysCritical: false))], new ScriptedRandom(0.5)), CombatSide.Player)[0]);

    [Fact]
    public void A_skill_strike_takes_the_exact_percent() =>
        Assert.Equal(58, HitsOf(WogBattle.Run(Fighter(50), Harmless, [Initiative, Boosting(new NextHitEffect(15, AlwaysCritical: false)), AttackOf(hits: 1)], new ScriptedRandom(0.5)), CombatSide.Player)[0]);

    // 機率 100、冷卻 40 的攻擊技能：一筆來源普通攻擊 100%
    [Fact]
    public void A_strike_from_the_normal_attack_takes_the_exact_percent()
    {
        var followingTheNormalAttack = new EquippedSkill(new SkillDefinition("follow", "follow", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 100, 1, DamageType: null, JudgedAs: null)] }])
            { Role = SkillRole.Attack }, 1, 2);

        var outcome = WogBattle.Run(Fighter(50), Harmless, [Initiative, Boosting(new NextHitEffect(15, AlwaysCritical: false)), followingTheNormalAttack], new ScriptedRandom(0.5));

        Assert.Equal(58, HitsOf(outcome, CombatSide.Player)[0]);
    }

    [Fact]
    public void Only_the_next_hit_is_stronger()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(new NextHitEffect(30, AlwaysCritical: false))], new ScriptedRandom(0.5));

        Assert.Equal([130, 100], HitsOf(outcome, CombatSide.Player).Take(2));
    }

    [Fact]
    public void Both_parts_of_a_two_sided_hit_take_it()
    {
        var holder = Fighter(100) with { MagicDamage = Damage.Fixed(80), NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Both };

        var outcome = WogBattle.Run(holder, Harmless, [Initiative, Boosting(Thirty)], new ScriptedRandom(0.5));

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal([130, 104], hit.Parts.Select(part => part.Damage));
    }

    // 規格的例表「What uses the effect up」：效果在第 1 回合輔助階段發動，列出主角前兩回合（含）丟出的每一下
    [Fact]
    public void A_normal_attack_that_lands_uses_it_up() =>
        Assert.Equal([(1, 130), (2, 100)], PlayerHits(WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty)], new ScriptedRandom(0.5))).Take(2));

    // 怪物第 1 回合把自己的迴避值加到打不中 → 主角第 1 回合落空、效果用掉，第 2 回合 100
    [Fact]
    public void A_normal_attack_that_misses_uses_it_up()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterSupport(new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, Percent: null, Amount: 1_000_000, Scaling: null, Rounds: 1))]);

        Assert.Equal([(1, 0), (2, 100)], PlayerHits(outcome).Take(2));
    }

    [Fact]
    public void Every_hit_of_an_attack_skill_takes_it() =>
        Assert.Equal([(1, 130), (1, 130), (1, 130), (2, 100)],
            PlayerHits(WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty), AttackOf(hits: 3)], new ScriptedRandom(0.5))).Take(4));

    [Fact]
    public void Every_hit_of_a_normal_attack_with_several_hits_takes_it() =>
        Assert.Equal([(1, 130), (1, 130), (2, 100), (2, 100)],
            PlayerHits(WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty), AlwaysOn("double", 4, new MultiHitEffect(SkillAttackKind.Physical, 2, 0))],
                new ScriptedRandom(0.5))).Take(4));

    // 怪物在第 1 回合（主角發動之後）暈眩主角一回合：被暈眩的那一次沒丟出任何一下，效果留到第 2 回合
    [Fact]
    public void A_stunned_action_leaves_it_in_force()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterSupport(new StunEffect(100, Rounds: 1))]);

        Assert.True(outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Stunned);
        Assert.Equal([(2, 130), (3, 100)], PlayerHits(outcome).Take(2));
    }

    // 怪物在第 1 回合（主角發動之後）封鎖主角：沉默中丟出的普通攻擊照樣吃到、用掉
    [Fact]
    public void A_silenced_holder_still_uses_it()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterSupport(new SilenceEffect(100, Rounds: 3))]);

        Assert.Contains(outcome.Events.OfType<SkillEvent>(), skill => skill is { Caster: CombatSide.Monster, SkillId: "monster-support" });
        Assert.Equal([(1, 130), (2, 100)], PlayerHits(outcome).Take(2));
    }

    // 規格的例表「Other damage does not take it」：追加出手 20 不乘、普通攻擊吃掉之後第 2 回合 100
    [Fact]
    public void A_follow_up_strike_does_not_take_it()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty), Echo()], new ScriptedRandom(0.5));

        Assert.Equal([(1, 130), (1, 20), (2, 100), (2, 20)], PlayerHits(outcome).Take(4));
    }

    // 下一擊在普通攻擊命中後的輔助技能（欄位 1）發動，同一回合接著的迴響（欄位 3）20 不乘、也不用掉；
    // 第 2 回合的普通攻擊才吃到 130
    [Fact]
    public void A_follow_up_strike_after_the_activation_leaves_it_in_force()
    {
        var afterHit = new EquippedSkill(new SkillDefinition("focus", "focus", SkillType.Active, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], [Thirty])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, afterHit, Echo()], new ScriptedRandom(0.5));

        Assert.Equal([(1, 100), (1, 20), (2, 130), (2, 20)], PlayerHits(outcome).Take(4));
    }

    // 怪物先攻：主角反射 30% 的 30 不乘；之後主角自己的一下照樣 130
    [Fact]
    public void Reflected_damage_does_not_take_it()
    {
        var outcome = WogBattle.Run(Fighter(100, evasion: 0), Fighter(100) with { }, [Boosting(Thirty), AlwaysOn("thorns", 5, new ReflectEffect(30, Rounds: 0))], null,
            new ScriptedRandom(0.5), null, monsterSkills: [AlwaysOn("monster-initiative", 8, new ActsFirstEffect())]);

        var reflected = outcome.Events.OfType<SkillEvent>().First(skill => skill.TriggerKind == SkillTriggerKind.Reflected);
        Assert.Equal(30, reflected.Damage);
        Assert.Equal((1, 130), PlayerHits(outcome)[0]);
    }

    // 持續傷害的每一跳和沒有下一擊時相同；主角第 1 回合被暈眩，效果留到第 2 回合（第 2 回合開頭先跳持續傷害）
    [Fact]
    public void A_tick_of_damage_over_time_does_not_take_it()
    {
        var poison = new EquippedSkill(new SkillDefinition("poison", "poison", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3)])]) { Role = SkillRole.Support }, 1, 2);
        var stunned = new[] { MonsterSupport(new StunEffect(100, Rounds: 1)) };

        var boosted = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty), poison], null, new ScriptedRandom(0.5), null, monsterSkills: stunned);
        var plain = WogBattle.Run(Fighter(100), Harmless, [Initiative, poison], null, new ScriptedRandom(0.5), null, monsterSkills: stunned);

        Assert.Equal(Ticks(plain), Ticks(boosted));
        Assert.NotEmpty(Ticks(boosted));
        Assert.Equal((2, 130), PlayerHits(boosted)[0]);

        static List<int> Ticks(BattleOutcome outcome) => [.. outcome.Events.OfType<SkillEvent>().Where(skill => skill is { SkillId: "poison", Lasting: true }).Select(tick => tick.Damage)];
    }

    // 寵物在主角之後出手：主角的一下吃到，寵物的一下不吃
    [Fact]
    public void A_hit_of_the_holders_pet_does_not_take_it()
    {
        var pet = new BattlePet("小白", Fighter(50), [], EntryPercent: 100);

        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty)], null, new ScriptedRandom(0.5), pet);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>().Where(attack => attack.Attacker != CombatSide.Monster);
        Assert.Equal([(CombatSide.Player, 130), (CombatSide.Pet, 50)], firstRound.Select(attack => (attack.Attacker, attack.Damage)));
    }

    // 同上，下一擊改在主角打中之後才發動：寵物接著的一下不吃也不用掉，主角第 2 回合的一下才吃到
    [Fact]
    public void A_hit_of_the_holders_pet_does_not_stop_it()
    {
        var pet = new BattlePet("小白", Fighter(50), [], EntryPercent: 100);
        var afterHit = new EquippedSkill(new SkillDefinition("drain", "drain", SkillType.Active, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], [Thirty])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, afterHit], null, new ScriptedRandom(0.5), pet);

        var ours = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker != CombatSide.Monster).Take(4).Select(attack => (attack.Attacker, attack.Damage));
        Assert.Equal([(CombatSide.Player, 100), (CombatSide.Pet, 50), (CombatSide.Player, 130), (CombatSide.Pet, 50)], ours);
    }

    // 規格的例表「The boost multiplies with the strike's own adjustments」：物理 100～100、不暴擊（命中、不暴擊、傷害）
    public static TheoryData<string, int> AdjustedHits => new()
    {
        { "normal attack", 130 },
        { "normal attack with bonus damage 20", 150 },
        { "damage multiplier 150", 195 },
        { "2 percent per skill point after 10", 156 },
        { "normal attack source at 50", 65 },
    };

    [Theory]
    [MemberData(nameof(AdjustedHits))]
    public void The_boost_multiplies_with_the_strikes_own_adjustments(string hit, int beforeArmor)
    {
        var attacker = Fighter(100);
        var defender = Fighter(0);
        var boost = new NextHitBoost(30, AlwaysCritical: false);
        var random = new ScriptedRandom(0.5, 0.0, 0.99, 0.0);
        var physical = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null);
        var result = hit switch
        {
            "normal attack" => RoundResolver.Strike(attacker, defender, [AttackKind.Physical], random, nextHit: boost),
            "normal attack with bonus damage 20" => RoundResolver.Strike(attacker, defender, [AttackKind.Physical], random, new BattleModifiers { BonusDamage = 20 }, nextHit: boost),
            "damage multiplier 150" => RoundResolver.SkillHit(attacker, defender,
                physical with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamageMultiplier, 150, null, null)] }, random, nextHit: boost),
            "2 percent per skill point after 10" => RoundResolver.SkillHit(attacker, defender,
                physical with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamagePerSkillPointSpent, 2, null, null)] }, random, skillPointsSpent: 10, nextHit: boost),
            _ => RoundResolver.SkillHit(attacker, defender, new SkillStrike(StrikeSource.NormalAttack, 50, 1, DamageType: null, JudgedAs: null), random,
                normalAttackKinds: [AttackKind.Physical], nextHit: boost),
        };

        Assert.Equal(beforeArmor, result.Damage);
    }

    // 物理暴擊傷害 150、對手的暴擊抵抗讓主角永遠不會暴擊：100 × 1.3 × 1.5 = 195
    [Fact]
    public void A_guaranteed_critical()
    {
        var outcome = WogBattle.Run(Fighter(100) with { PhysicalCriticalDamage = 150 }, Harmless, [Initiative, Boosting(new NextHitEffect(30, AlwaysCritical: true))], new ScriptedRandom(0.5));

        var part = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Parts.Single();
        Assert.Equal((true, 195), (part.Critical, part.Damage));
    }

    // 規格「Every hit of a skill is a critical」：5 下的攻擊技能每一下都暴擊，下一回合的普通攻擊不暴擊
    [Fact]
    public void Every_hit_of_a_skill_is_a_critical()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(new NextHitEffect(null, AlwaysCritical: true)), AttackOf(hits: 5)], new ScriptedRandom(0.5));

        var criticals = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).Take(6).Select(attack => attack.Critical);
        Assert.Equal([true, true, true, true, true, false], criticals);
    }

    // 下一擊在出手中途（第一下打中後）才發動：這次出手剩下的不吃，留給下一次出手
    [Fact]
    public void An_effect_started_during_the_action_waits_for_the_next_one()
    {
        var afterHit = new EquippedSkill(new SkillDefinition("focus", "focus", SkillType.Active, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], [Thirty])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, afterHit, AttackOf(hits: 3)], new ScriptedRandom(0.5));

        Assert.Equal([(1, 100), (1, 100), (1, 100), (2, 130), (3, 100)], PlayerHits(outcome).Take(5));
    }

    // 規格「The events name the action that took it」：3 下的攻擊技能都標下一擊，之後的普通攻擊、追加出手與怪物的都不標
    [Fact]
    public void The_events_name_the_action_that_took_it()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty), AttackOf(hits: 3), Echo()], new ScriptedRandom(0.5));

        var attacks = outcome.Events.OfType<AttackEvent>().ToList();
        Assert.Equal([true, true, true, false, false], attacks.Where(attack => attack.Attacker == CombatSide.Player).Take(5).Select(attack => attack.NextHit));
        Assert.All(attacks.Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.False(attack.NextHit));
    }

    // 必定暴擊的一下打兩面：物理 100 × 1.3 × 150% = 195、魔法 80 × 1.3 × 200% = 208
    [Fact]
    public void A_guaranteed_critical_uses_the_critical_damage_of_each_part()
    {
        var holder = Fighter(100) with
        {
            MagicDamage = Damage.Fixed(80), NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Both, PhysicalCriticalDamage = 150, MagicCriticalDamage = 200,
        };

        var outcome = WogBattle.Run(holder, Harmless, [Initiative, Boosting(new NextHitEffect(30, AlwaysCritical: true))], new ScriptedRandom(0.5));

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal([(true, 195), (true, 208)], hit.Parts.Select(part => (part.Critical, part.Damage)));
    }

    // 主角被暈眩兩回合，冷卻 0 的技能兩回合都發動：第 3 回合的一下只 +30%
    [Fact]
    public void Activating_again_does_not_stack()
    {
        var outcome = WogBattle.Run(Fighter(100), Harmless, [Initiative, Boosting(Thirty, cooldown: 0)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterSupport(new StunEffect(100, Rounds: 2))]);

        Assert.Equal((3, 130), PlayerHits(outcome)[0]);
    }

    // 常駐的合奏 50%：只有下一擊的輔助技能不算持續中的招數。另一招持續中的物理傷害 +20% 照 1 招放大成 +30% →
    // 130 × 1.3 = 169（下一擊那招也算的話是 2 招、+40% → 182）
    [Theory]
    [InlineData(false, 130)]
    [InlineData(true, 169)]
    public void Amplifying_buffs_leaves_it_alone(bool withAnotherBuff, int hit)
    {
        var buff = new EquippedSkill(new SkillDefinition("rally", "rally", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, ChanceAlways, [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 3)])]) { Role = SkillRole.Support }, 1, 2);
        EquippedSkill[] skills = [Initiative, Boosting(Thirty), AlwaysOn("ensemble", 3, new BuffAmplifyEffect(50)), .. withAnotherBuff ? new[] { buff } : []];

        var outcome = WogBattle.Run(Fighter(100), Harmless, skills, new ScriptedRandom(0.5));

        Assert.Equal((1, hit), PlayerHits(outcome)[0]);
    }

    // 兩招的下一擊同時生效：傷害百分比相加（30＋20）、套在同一下，一起用掉
    [Fact]
    public void Next_hits_of_two_skills_add_up_and_stop_together()
    {
        EquippedSkill[] skills = [Initiative, Boosting(Thirty), Boosting(new NextHitEffect(20, AlwaysCritical: false), id: "focus", slot: 2)];

        var outcome = WogBattle.Run(Fighter(100), Harmless, skills, new ScriptedRandom(0.5));

        Assert.Equal([(1, 150), (2, 100)], PlayerHits(outcome).Take(2));
    }
}
