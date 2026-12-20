using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The elemental swordsman parts beside the priest, bard, mage and fighter parts」。
// 雙方暴擊值 0、命中 100、迴避 0；主角先攻（常駐必定先手）、亂數 0.5
public class ElementalSwordsmanPartsBesideOthersTests
{
    private static BattleRatings Ratings(int hit = 100, int evasion = 0) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Fighter(int physical = 100, int hp = 100_000, int maxHp = 100_000, int skillPoints = 100, int element = 0,
        int physicalArmor = 0, int magicArmor = 0) =>
        new(hp, maxHp, skillPoints, 100, Damage.Fixed(physical), null, PhysicalArmor: physicalArmor, MagicArmor: magicArmor, Agility: 20, Spirit: 10,
            Element: element, Strength: 20, Intelligence: 20) { EntryRatings = Ratings() };

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    private static readonly SkillCondition[] ChanceAlways = [new SkillCondition(SkillConditionKind.Chance, 100)];

    private static readonly NextHitEffect Thirty = new(30, AlwaysCritical: false);

    private static SkillStrike Physical(double percent, int hits = 1) => new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null);

    private static EquippedSkill Support(string id, int slot, SkillTiming timing, SkillCondition[] conditions, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, timing, "", [new SkillLevel(1, 0, 40, conditions, [], effects)]) { Role = SkillRole.Support }, 1, slot);

    // 機率 100、冷卻 10 的攻擊技能；delay 有值時出手延後
    private static EquippedSkill Attack(IReadOnlyList<SkillStrike> strikes, int? delay = null, int slot = 3) =>
        new(new SkillDefinition("strike", "strike", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, ChanceAlways, [], []) { Strikes = strikes, StrikeDelayRounds = delay }]) { Role = SkillRole.Attack }, 1, slot);

    // 第 round 回合的事件
    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent value || value.Round != round).TakeWhile((battleEvent, index) => index == 0 || battleEvent is not RoundEvent)];

    private static List<AttackEvent> PlayerHits(IEnumerable<BattleEvent> events) =>
        [.. events.OfType<AttackEvent>().Where(attack => attack is { Attacker: CombatSide.Player, Stunned: false })];

    // 延遲出手的那一下在第 2 回合第 2 步落下（100，不吃也不用掉）；下一擊是第 1 回合主角打中後才發動的，所以第 2 回合開頭已經生效，
    // 留給第 2 回合自己的普通攻擊（130）
    [Fact]
    public void A_delayed_landing_leaves_the_next_hit_alone()
    {
        EquippedSkill[] skills = [Initiative, Support("focus", 1, SkillTiming.AfterHit, ChanceAlways, Thirty), Attack([Physical(100)], delay: 1)];

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0), skills, new ScriptedRandom(0.5));

        Assert.Equal([100], PlayerHits(Round(outcome, 1)).Select(attack => attack.Damage));
        Assert.Equal([100, 130], PlayerHits(Round(outcome, 2)).Select(attack => attack.Damage));
    }

    // 下一擊在第 1 回合的輔助階段發動，同一回合發動延後 2 回合的攻擊技能：這次出手的一下 130；兩回合後落下的一下 100
    [Fact]
    public void The_attack_of_the_action_that_starts_a_delayed_skill_takes_it()
    {
        EquippedSkill[] skills = [Initiative, Support("focus", 1, SkillTiming.BeforeAttack, ChanceAlways, Thirty), Attack([Physical(100)], delay: 2)];

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0), skills, new ScriptedRandom(0.5));

        Assert.Equal([130], PlayerHits(Round(outcome, 1)).Select(attack => attack.Damage));
        Assert.Equal([100, 100], PlayerHits(Round(outcome, 3)).Select(attack => attack.Damage));
    }

    // 怪物屬性 2（水）；主角常駐的隨機攻擊屬性三回合擲 4、1、3。延遲出手在第 3 回合第 2 步落下、還沒擲第 3 回合 → 用第 2 回合的地（1.2）；
    // 第 3 回合自己出手的一下用剛擲的火（0.8）
    [Fact]
    public void A_delayed_hit_uses_the_elements_of_the_round_before()
    {
        var random = new ElementRolls(0.5, 4, 1, 3);
        EquippedSkill[] skills = [Initiative, AlwaysOn("blade", 1, new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0)), Attack([Physical(100)], delay: 2)];

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, element: 2), skills, null, random);

        Assert.Equal([1.2, 0.8], PlayerHits(Round(outcome, 3)).Select(attack => attack.ElementMultiplier));
    }

    // 下一擊生效中，攻擊技能一筆 2 下、視為普通攻擊；普通攻擊命中後追加 20%：第一下 130、追加 20、第二下 100、追加 20
    [Fact]
    public void A_flagged_entry_and_its_follow_ups()
    {
        var echo = new EquippedSkill(new SkillDefinition("echo", "echo", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }]) { Role = SkillRole.Support }, 1, 2);
        EquippedSkill[] skills = [Initiative, Support("focus", 1, SkillTiming.BeforeAttack, ChanceAlways, Thirty), echo, Attack([Physical(100, hits: 2) with { CountsAsNormalAttack = true }])];

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0), skills, new ScriptedRandom(0.5));

        Assert.Equal([130, 20, 100, 20], PlayerHits(Round(outcome, 1)).Select(attack => attack.Damage));
    }

    // 例表：常駐累加 +5%（最多 10 層、落空歸零）。前兩回合打中疊到 2 層（100、105）；SP 100 時每回合排在後面的技能耗 30 SP，
    // 第 3 回合 SP 40 低於 50，下一擊才發動。打中：100 × 1.10 × 1.3 = 143、之後 3 層、下一擊用掉 → 第 4 回合 115；
    // 落空（怪物 HP 低於 80% 時自己迴避 +1,000,000 一回合）：歸零、下一擊用掉 → 第 4 回合 100
    [Theory]
    [InlineData(true, 143, 115)]
    [InlineData(false, 0, 100)]
    public void The_boosted_hit_and_the_layers(bool lands, int third, int fourth)
    {
        var stacked = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 5, Amount: null, Scaling: null, Rounds: 0)
            { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) { ResetOnMiss = true } };
        var drain = new EquippedSkill(new SkillDefinition("drain", "drain", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, ChanceAlways, [new SkillCost(SkillCostKind.SkillPoints, 30)], [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRating, 1, null, null, 1)])])
            { Role = SkillRole.Support }, 1, 2);
        EquippedSkill[] skills =
        [
            Initiative, AlwaysOn("momentum", 9, stacked),
            Support("focus", 1, SkillTiming.BeforeAttack, [new SkillCondition(SkillConditionKind.SkillPointsBelow, 50)], Thirty), drain,
        ];
        EquippedSkill[] monsterSkills = lands ? [] :
        [
            Support("monster-dodge", 1, SkillTiming.BeforeAttack, [new SkillCondition(SkillConditionKind.HitPointsBelow, 80)],
                new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, Percent: null, Amount: 1_000_000, Scaling: null, Rounds: 1)),
        ];

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, hp: 1000, maxHp: 1000), skills, null, new ScriptedRandom(0.5), null, monsterSkills: monsterSkills);

        Assert.Equal([100, 105, third, fourth], PlayerHits(outcome.Events).Take(4).Select(attack => attack.Damage));
    }

    // 主角 HP 一半、SP 40：常駐的回復要等增益（whileBuffed）、常駐隨機攻擊屬性、常駐施放放大（機率 100、+50%）、
    // SP 低於 50 的輔助（回復最大 SP 10%＋下一擊 +30%）。輔助發動時不為施放放大擲骰（擲骰數和沒有施放放大時相同）、沒有 Amplified 事件，
    // 那一下 130，下一回合的回復不回
    [Fact]
    public void Neither_part_makes_the_holder_buffed_or_is_amplified()
    {
        BattleOutcome Run(bool withCastAmplify, ElementRolls random)
        {
            List<EquippedSkill> skills =
            [
                Initiative,
                AlwaysOn("mend", 2, new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: 0) { PercentOfMaximum = 10, WhileBuffed = true }),
                AlwaysOn("blade", 3, new AttackElementEffect(new RandomElement(ExcludeDisadvantaged: false), 0)),
                Support("focus", 1, SkillTiming.BeforeAttack, [new SkillCondition(SkillConditionKind.SkillPointsBelow, 50)],
                    new RestoreEffect(SkillResource.SkillPoints, null, null, 0) { PercentOfMaximum = 10 }, Thirty),
            ];
            if (withCastAmplify)
            {
                skills.Add(AlwaysOn("resonance", 4, new CastAmplifyEffect(100, 50)));
            }

            return WogBattle.Run(Fighter(hp: 50_000, skillPoints: 40), Fighter(physical: 0), skills, null, random);
        }

        var withAmplify = new ElementRolls(0.5);
        var without = new ElementRolls(0.5);
        var outcome = Run(withCastAmplify: true, withAmplify);
        Run(withCastAmplify: false, without);

        Assert.Equal(without.Log.Take(20), withAmplify.Log.Take(20));
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Amplified });
        Assert.Equal(130, PlayerHits(Round(outcome, 1))[0].Damage);
        Assert.DoesNotContain(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "mend" });
    }

    // 例表：200 物理傷害（主角 100 的 200%）、30% 轉為真實傷害；怪物物理護甲 140（140 減成 70）、魔法護甲 56（140 減成 100）
    [Theory]
    [InlineData("nothing", 130, 0)]
    [InlineData("DamageToSkillPoints", 65, 65)]
    [InlineData("ArmorSubstitution", 160, 0)]
    public void A_true_share_beside_the_mages_defenses(string defense, int hitPointsLost, int skillPointsLost)
    {
        EquippedSkill[] monsterSkills = defense switch
        {
            "DamageToSkillPoints" => [AlwaysOn("monster-ward", 1, new DamageToSkillPointsEffect(50, 0))],
            "ArmorSubstitution" => [AlwaysOn("monster-ward", 1, new ArmorSubstitutionEffect(DamageType.Physical, SkillArmor.MagicArmor, 0))],
            _ => [],
        };
        var monster = Fighter(physical: 0, physicalArmor: 140, magicArmor: 56) with { ManaPoints = 1000, MaxManaPoints = 1000 };

        var outcome = WogBattle.Run(Fighter(), monster, [Initiative, Attack([TrueShare(Physical(200))])], null, new ScriptedRandom(0.5), null, monsterSkills: monsterSkills);

        var hit = PlayerHits(outcome.Events)[0];
        Assert.Equal((hitPointsLost, skillPointsLost), (100_000 - hit.TargetHealthPointsAfter, hit.TargetManaPointsLoss));
    }

    private static SkillStrike TrueShare(SkillStrike strike) => strike with { Modifiers = [new StrikeModifier(StrikeModifierKind.TrueDamageShare, 30, null, null)] };

    // 三條結算路徑都要拆：延遲出手落下的一下（200 → 60 真實＋140 減成 70）；普通攻擊 100 被護甲 140 減成 42
    [Fact]
    public void A_delayed_hit_splits_its_true_share()
    {
        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, physicalArmor: 140), [Initiative, Attack([TrueShare(Physical(200))], delay: 1)], new ScriptedRandom(0.5));

        Assert.Equal([42, 130, 42], PlayerHits(outcome.Events).Take(3).Select(attack => attack.Damage));
    }

    // 追加出手（普通攻擊的 200%）：普通攻擊 100 減成 42；追加的一下 200 → 60 真實＋140 減成 70
    [Fact]
    public void A_follow_up_strike_splits_its_true_share()
    {
        var echo = new EquippedSkill(new SkillDefinition("echo", "echo", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [TrueShare(new SkillStrike(StrikeSource.NormalAttack, 200, 1, DamageType: null, JudgedAs: null))] }]) { Role = SkillRole.Support }, 1, 2);

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0, physicalArmor: 140), [Initiative, echo], new ScriptedRandom(0.5));

        Assert.Equal([42, 130], PlayerHits(outcome.Events).Take(2).Select(attack => attack.Damage));
    }
}
