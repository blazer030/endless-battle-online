using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The mage parts beside the priest and bard parts」：魔導師的零件照祈禱師、吟遊詩人零件既有的定義相處。
// 三方命中值與迴避值 1000（命中率 70%）、其他戰鬥值 0（不暴擊、魔法不被抵抗）；擲 0.5 時條件機率 100 都過、雙方都打中、怪物先攻
public class MagePartsBesidePriestAndBardTests
{
    private const double Roll = 0.5;

    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Holder(int healthPoints = 1000, int skillPoints = 500, int physical = 1) =>
        new(healthPoints, 1000, skillPoints, MaxManaPoints: 500, Damage.Fixed(physical), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static CombatantState Monster(int physical = 10, int? magic = null, int magicArmor = 0) =>
        new(100_000, 100_000, 0, MaxManaPoints: 0, magic is null ? Damage.Fixed(physical) : null, magic is null ? null : Damage.Fixed(magic.Value), PhysicalArmor: 0, magicArmor,
            Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    // 機率 100、冷卻 10 的輔助技能
    private static EquippedSkill Support(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)])
            { Role = SkillRole.Support }, 1, slot);

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static ArmorSubstitutionEffect PhysicalOnMagicArmor() => new(DamageType.Physical, SkillArmor.MagicArmor, 4);

    private static StatChangeEffect LowerOwnMagicArmor() => new(SkillTarget.Caster, SkillStat.MagicArmor, -30, null, null, 4);

    private static DamageToSkillPointsEffect ShareWithSkillPoints() => new(50, 4);

    private static DamageReductionEffect MagicReduction() => new(SkillAttackKind.Magic, 10, Rounds: 4);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 規格「Which levels of a shield make the holder buffed」：持有者 HP 500／1000，常駐和聲每回合回復最大 HP 1.5%（15），限有增益時；
    // 那一級在第 1 回合發動，第 2 回合的回復步驟回不回復照例表
    [Theory]
    [InlineData("ArmorSubstitution and a StatChange on its own MagicArmor of -30 percent", 0)]
    [InlineData("the same with a DamageReduction of Magic 10 percent", 15)]
    [InlineData("ArmorSubstitution and DamageToSkillPoints 50", 0)]
    public void Which_levels_of_a_shield_make_the_holder_buffed(string row, int restored)
    {
        SkillEffect[] effects = row switch
        {
            "ArmorSubstitution and a StatChange on its own MagicArmor of -30 percent" => [PhysicalOnMagicArmor(), LowerOwnMagicArmor()],
            "the same with a DamageReduction of Magic 10 percent" => [PhysicalOnMagicArmor(), LowerOwnMagicArmor(), MagicReduction()],
            _ => [PhysicalOnMagicArmor(), ShareWithSkillPoints()],
        };
        var harmony = AlwaysOn("harmony", 9, new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: 0) { PercentOfMaximum = 1.5, WhileBuffed = true });

        var outcome = WogBattle.Run(Holder(healthPoints: 500), Monster(), [Support("mana-shield", 1, effects), harmony], new ScriptedRandom(Roll));

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { SkillId: "mana-shield", Triggered: false });
        Assert.Equal(restored, Round(outcome, 2).OfType<SkillEvent>().Where(cast => cast.SkillId == "harmony").Sum(cast => cast.Heal));
    }

    // 規格「An amplified cast leaves the SP share alone」：安可機率 100、+100%，那一級改用魔法護甲、魔法減傷 10%、改扣 SP 50%，都 4 回合；
    // 怪物護甲後 400 的魔法一下 → 減傷變成 20%（320），HP −160、SP −160
    [Fact]
    public void An_amplified_cast_leaves_the_skill_point_share_alone()
    {
        var encore = AlwaysOn("encore", 8, new CastAmplifyEffect(100, 100));
        var shield = Support("mana-shield", 1, PhysicalOnMagicArmor(), MagicReduction(), ShareWithSkillPoints());

        var outcome = WogBattle.Run(Holder(healthPoints: 1000, skillPoints: 500), Monster(magic: 400), [shield, encore], new ScriptedRandom(Roll));

        var casts = outcome.Events.OfType<SkillEvent>().Take(2).ToList();
        Assert.Equal(("mana-shield", (SkillTriggerKind?)null), (casts[0].SkillId, casts[0].TriggerKind));
        Assert.Equal(("encore", SkillTriggerKind.Amplified), (casts[1].SkillId, casts[1].TriggerKind));
        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal((AttackKind.Magic, 160, 160, 840), (hit.Parts.Single().Kind, hit.Damage, hit.TargetManaPointsLoss, hit.TargetHealthPointsAfter));
    }

    // 規格「A cast with nothing to amplify is not rolled for」：只有改用魔法護甲與自己的魔法護甲 −30% 的一級，安可不擲、沒有 Amplified；
    // 有沒有擲看耗用的亂數比沒有安可時多不多
    [Fact]
    public void A_cast_with_nothing_to_amplify_is_not_rolled_for()
    {
        var shield = Support("mana-shield", 1, PhysicalOnMagicArmor(), LowerOwnMagicArmor());

        int Consumed(params EquippedSkill[] more)
        {
            var caster = new SkillCaster(Holder(), [shield, .. more]);
            var random = new ScriptedRandom(Roll);
            var cast = Assert.Single(caster.CastBeforeAttack(1000, 500, random));
            Assert.Empty(cast.AmplifiedBy);
            return random.Consumed;
        }

        Assert.Equal(Consumed(), Consumed(AlwaysOn("encore", 8, new CastAmplifyEffect(100, 100))));
    }

    // 規格「A rescue reads the HP left after the split」：持有者 HP 400／1000、SP 500，改扣 SP 50% 生效中，常駐低血回復（低於 25%、一次、回復 40%）
    [Theory]
    [InlineData(200, 300, false)]
    [InlineData(400, 200, true)]
    public void A_rescue_reads_the_health_points_left_after_the_split(int damage, int healthPointsAfter, bool rescued)
    {
        var grace = AlwaysOn("grace", 2, new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1));

        var outcome = WogBattle.Run(Holder(healthPoints: 400, skillPoints: 500), Monster(physical: damage), [Support("mana-shield", 1, ShareWithSkillPoints()), grace],
            new ScriptedRandom(Roll));

        var first = Round(outcome, 1);
        var hitIndex = first.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        var hit = (AttackEvent)first[hitIndex];
        Assert.Equal((healthPointsAfter, damage / 2), (hit.TargetHealthPointsAfter, hit.TargetManaPointsLoss));
        Assert.Equal(rescued, first[hitIndex + 1] is SkillEvent { SkillId: "grace", TriggerKind: SkillTriggerKind.Rescued });
    }

    // 規格「A cleanse leaves the opponent's shield and pending strikes alone」：怪物第 1 回合讓自己物理改用魔法護甲（200，4 回合），並發動延後 2 回合的出手；
    // 主角的解除減益（2 個）在 HP 不滿時發動，第 2 回合發動。之後主角護甲前 200 的物理一下仍照怪物的魔法護甲減半成 100，第 3 回合怪物的出手照常落下
    [Fact]
    public void A_cleanse_leaves_the_opponents_shield_and_pending_strikes_alone()
    {
        var cleanse = new EquippedSkill(new SkillDefinition("cleanse", "治癒術", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 100)], [], [new CleanseEffect(2)])]) { Role = SkillRole.Support }, 1, 1);
        var meteor = new EquippedSkill(new SkillDefinition("monster-meteor", "隕星", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Magic, JudgedAs: null)], StrikeDelayRounds = 2 }])
            { Role = SkillRole.Attack }, 1, 2);
        var monster = Monster(physical: 10, magicArmor: 200) with { MagicDamage = Damage.Fixed(100) };

        var outcome = WogBattle.Run(Holder(healthPoints: 10_000, physical: 200) with { MaxHealthPoints = 10_000 }, monster, [cleanse], potions: null, new ScriptedRandom(Roll),
            pet: null, monsterSkills: [Support("monster-shield", 1, PhysicalOnMagicArmor()), meteor]);

        var second = Round(outcome, 2);
        var cleanseIndex = second.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "cleanse" });
        Assert.True(cleanseIndex >= 0);
        Assert.All(second.Skip(cleanseIndex).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player), attack => Assert.Equal(100, attack.Damage));
        var third = Round(outcome, 3);
        var landing = third.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "monster-meteor", TriggerKind: SkillTriggerKind.Delayed });
        Assert.Equal(CombatSide.Player, Assert.IsType<AttackEvent>(third[landing + 1]).Target);
    }

    // design「和祈禱師、吟遊詩人零件的關係」：合奏（每招 +50%）放大另一招的魔法減傷 10%，魔力盾（改用魔法護甲、改扣 SP 50%）也算一招，N = 2 → 20%；
    // 改扣 SP 的 50% 不放大。怪物護甲後 400 的魔法一下 → 320，HP −160、SP −160
    [Fact]
    public void A_buff_amplify_counts_the_shield_and_leaves_its_skill_point_share_alone()
    {
        var ensemble = AlwaysOn("ensemble", 8, new BuffAmplifyEffect(50));
        var shield = Support("mana-shield", 1, PhysicalOnMagicArmor(), ShareWithSkillPoints());

        var outcome = WogBattle.Run(Holder(), Monster(magic: 400), [shield, Support("guard", 2, MagicReduction()), ensemble], new ScriptedRandom(Roll));

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal((160, 160), (hit.Damage, hit.TargetManaPointsLoss));
    }

    // design 同上：解除減益解不掉施放者自己身上的改扣 SP 與降自己的魔法護甲。持有者魔法護甲 100、魔力盾降 30%；
    // 第 2 回合 HP 不滿時解除減益發動，之後怪物的魔法一下和第 1 回合一樣
    [Fact]
    public void A_cleanse_leaves_the_holders_own_shield_alone()
    {
        var cleanse = new EquippedSkill(new SkillDefinition("cleanse", "治癒術", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 100)], [], [new CleanseEffect(2)])]) { Role = SkillRole.Support }, 1, 2);
        var shield = Support("mana-shield", 1, LowerOwnMagicArmor(), ShareWithSkillPoints());

        var outcome = WogBattle.Run(Holder() with { MagicArmor = 100 }, Monster(magic: 400), [shield, cleanse], new ScriptedRandom(Roll));

        AttackEvent MonsterHit(int round) => Round(outcome, round).OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "cleanse" });
        Assert.True(MonsterHit(1).TargetManaPointsLoss > 0);
        Assert.Equal((MonsterHit(1).Damage, MonsterHit(1).TargetManaPointsLoss), (MonsterHit(2).Damage, MonsterHit(2).TargetManaPointsLoss));
    }
}
