using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Restores and cleanses can go to an ally」的 RestoreOverTime：發動時選一次對象，之後每跳都回那一個；跳在寵物身上時記施放者是寵物、
// lasting 的事件；寵物倒下（含當場回場）就結束。主角精神 100（每跳精神 × 0.3 = 30），寵物最大 HP 1000、每場滿血開打；
// 怪物只在寵物有動的回合打寵物，第 1 回合（寵物登場）打牠，第 2 回合開頭的輔助階段才發動。條件 PetAbsentOrHitPointsBelow 100、冷卻 0
public class AllyRestoreOverTimeTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static readonly SkillCondition PetHurt = new(SkillConditionKind.PetAbsentOrHitPointsBelow, 100);

    private static readonly SkillCondition AnyAllyHurt = new(SkillConditionKind.AllyHitPointsBelow, 100);

    private static CombatantState Hero(int healthPoints = 1000, int maxHealthPoints = 1000) =>
        new(healthPoints, maxHealthPoints, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 1000, Spirit: 100, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings };

    private static CombatantState Monster(int at) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings };

    private static BattlePet Pet(int manaPoints = 100) =>
        new("小白", new CombatantState(1000, 1000, manaPoints, manaPoints, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: 100);

    private static EquippedSkill Costly(int cooldown, SkillCondition condition, int healthPointsCost, params SkillEffect[] effects) =>
        new(new SkillDefinition("bless", "祝福", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [condition], healthPointsCost > 0 ? [new SkillCost(SkillCostKind.HitPoints, healthPointsCost)] : [], effects)])
            { Role = SkillRole.Support }, 1, 1);

    private static RestoreOverTimeEffect Soothe(AllyTarget? target = AllyTarget.Ally) =>
        new(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], 3) { Target = target };

    private static EquippedSkill Bless(SkillCondition condition, params SkillEffect[] effects) => Bless(0, condition, effects);

    private static EquippedSkill Bless(int cooldown, SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition("bless", "祝福", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, cooldown, [condition], [], effects)])
            { Role = SkillRole.Support }, 1, 1);

    // 施放者自己的物理傷害 +10%，1 回合
    private static readonly StatChangeEffect Focus = new(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 1);

    private static readonly EquippedSkill StayBeside =
        new(new SkillDefinition("stay", "不離不棄", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new PetReviveEffect(1, 30)])]), 1, 4);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 「A restore over rounds stays with the ally picked at the cast」：擲 0.5。第 1 回合寵物被打到 700，第 2 回合發動時寵物比例較低、選寵物，
    // 寵物這回合有動又被打到 400；之後活力不過、怪物改打主角（700、400、100）。第 3、4、5 回合每跳都回寵物 30——第 5 回合主角 40% 已比寵物 46% 低也一樣；
    // 主角沒被這招回復；持續中（到第 5 回合開頭的最後一跳）不再發動
    [Fact]
    public void A_restore_over_rounds_stays_with_the_ally_picked_at_the_cast()
    {
        var outcome = WogBattle.Run(Hero(), Monster(300), [Bless(PetHurt, Soothe())], null, new ScriptedRandom(0.5), Pet());

        Assert.All([3, 4, 5], round =>
        {
            var tick = Assert.Single(Round(outcome, round).OfType<SkillEvent>(), skill => skill is { SkillId: "bless", Lasting: true });
            Assert.Equal((CombatSide.Pet, "祝福", 1, 30, 100), (tick.Caster, tick.SkillName, tick.Level, tick.Heal, tick.ManaPointsAfter));
        });
        var monsterInRound4 = Round(outcome, 4).OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal((CombatSide.Player, 400), (monsterInRound4.Target, monsterInRound4.TargetHealthPointsAfter));
        Assert.All([3, 4, 5], round => Assert.DoesNotContain(Round(outcome, round), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "bless", Lasting: true }));
        Assert.Equal([2], Enumerable.Range(1, 4).Where(round => Round(outcome, round).Any(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "bless", Lasting: false })));
    }

    // 寵物的一跳和主角自己的一跳同一個時間：同樣的戰鬥，選到主角時那一跳在第 3 回合裡的時間和選到寵物時相同
    [Fact]
    public void The_pets_tick_takes_the_time_of_the_heros_tick()
    {
        var onPet = WogBattle.Run(Hero(), Monster(300), [Bless(PetHurt, Soothe())], null, new ScriptedRandom(0.5), Pet());
        var onHero = WogBattle.Run(Hero(500), Monster(300), [Bless(PetHurt, Soothe())], null, new ScriptedRandom(0.5), Pet());

        double TickSeconds(BattleOutcome outcome) => Round(outcome, 3).OfType<SkillEvent>().Single(skill => skill is { SkillId: "bless", Lasting: true }).AtSeconds;
        double RoundSeconds(BattleOutcome outcome) => outcome.Events.OfType<RoundEvent>().Single(start => start.Round == 3).AtSeconds;
        Assert.Equal(TickSeconds(onHero) - RoundSeconds(onHero), TickSeconds(onPet) - RoundSeconds(onPet));
    }

    // 「The restore over rounds ends when the pet falls」：擲 0.3（活力 40% 也過）。第 1 回合寵物被打到 400，第 2 回合發動選寵物、寵物有動被打 600 倒下、
    // 不離不棄當場以 300 回場；第 3 回合開頭沒有這招的一跳（寵物、主角都沒有），而且這招已不在持續中，冷卻 0 所以第 3 回合又發動
    [Fact]
    public void The_restore_over_rounds_ends_when_the_pet_falls()
    {
        var outcome = WogBattle.Run(Hero(5000, 5000), Monster(600), [Bless(PetHurt, Soothe()), StayBeside], null, new ScriptedRandom(0.3), Pet());

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is PetDefeatEvent);
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
        var third = Round(outcome, 3);
        Assert.DoesNotContain(third, battleEvent => battleEvent is SkillEvent { SkillId: "bless", Lasting: true });
        Assert.Contains(third, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "bless", Lasting: false });
    }

    // 寵物倒下結束持續回復時，同一級還有較短的效果：那個效果結束後這招就不再算持續中。條件我方任一個低於 100%、冷卻 0、消耗 1 HP；
    // 擲 0.3，第 1 回合兩個都滿血不發動，第 2 回合發動選寵物（另帶自己的 1 回合增益）、寵物同回合倒下、沒有回場；
    // 第 3 回合（增益已結束，主角付過 1 HP 不滿血）再發動
    [Fact]
    public void A_skill_ends_once_its_other_effects_end_after_the_pet_falls()
    {
        var bless = new EquippedSkill(new SkillDefinition("bless", "祝福", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [AnyAllyHurt], [new SkillCost(SkillCostKind.HitPoints, 1)], [Soothe(), Focus])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(5000, 5000), Monster(600), [bless], null, new ScriptedRandom(0.3), Pet());

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal([2, 3], Enumerable.Range(1, 3).Where(round => Round(outcome, round).Any(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "bless", Lasting: false })));
    }

    // 同上，只看施放者（主角 999／1000）：選到寵物發動、寵物倒下後，過了一回合（增益結束）就能再發動
    [Fact]
    public void After_the_pet_falls_the_skill_can_be_cast_once_its_other_effects_end()
    {
        var pet = new PetStatus(OnField: true, Fallen: false, HealthPoints: 400, MaxHealthPoints: 1000, EntryChance: 100);
        var caster = new SkillCaster(Hero(), [Bless(AnyAllyHurt, Soothe(), Focus)]) { PetStatus = () => pet };
        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastBeforeAttack(healthPoints: 999, manaPoints: 100, new ScriptedRandom(0.5)));

        pet = pet with { OnField = false, Fallen = true, HealthPoints = 0 };
        caster.EndRestoresOnPet();
        caster.ExpireAtRoundStart();

        Assert.Single(caster.CastBeforeAttack(healthPoints: 999, manaPoints: 100, new ScriptedRandom(0.5)));
    }

    // percentOfMaximum 是對象的最大 HP：主角 5000／5000、寵物被打到 400／1000，每跳回最大 HP 的 10% 是寵物的 100
    [Fact]
    public void A_share_of_the_maximum_is_of_the_allys_maximum()
    {
        var share = new RestoreOverTimeEffect(SkillResource.HitPoints, null, 3) { PercentOfMaximum = 10, Target = AllyTarget.Ally };

        var outcome = WogBattle.Run(Hero(5000, 5000), Monster(600), [Bless(PetHurt, share)], null, new ScriptedRandom(0.5), Pet());

        Assert.Equal(100, Round(outcome, 3).OfType<SkillEvent>().Single(skill => skill is { SkillId: "bless", Lasting: true }).Heal);
    }

    // 選到主角時事件和沒寫 target 的相同：沒帶寵物的整場，同一顆種子
    [Fact]
    public void On_the_hero_the_ticks_are_as_without_target()
    {
        EquippedSkill With(AllyTarget? target) => Bless(new SkillCondition(SkillConditionKind.HitPointsBelow, 80), Soothe(target));
        var monster = Monster(150) with { HealthPoints = 5000, MaxHealthPoints = 5000 };

        var ally = WogBattle.Run(Hero(), monster, [With(AllyTarget.Ally)], null, new SeededRandom(3));
        var self = WogBattle.Run(Hero(), monster, [With(null)], null, new SeededRandom(3));

        Assert.Contains(self.Events, battleEvent => battleEvent is SkillEvent { SkillId: "bless", Lasting: true });
        Assert.Equal(self.Events, ally.Events);
    }

    // 寵物的一跳帶寵物的 SP（寵物每場滿 SP 開打、最大 70；主角 100）
    [Fact]
    public void The_pets_ticks_carry_its_skill_points()
    {
        var outcome = WogBattle.Run(Hero(), Monster(300), [Bless(PetHurt, Soothe())], null, new ScriptedRandom(0.5), Pet(manaPoints: 70));

        var tick = Round(outcome, 3).OfType<SkillEvent>().Single(skill => skill is { SkillId: "bless", Lasting: true });
        Assert.Equal((CombatSide.Pet, 70), (tick.Caster, tick.ManaPointsAfter));
    }

    // 比例相等時給主角：主角 600／1000、寵物被打到 600／1000
    [Fact]
    public void Equal_shares_give_the_ticks_to_the_hero()
    {
        var outcome = WogBattle.Run(Hero(600), Monster(400), [Bless(PetHurt, Soothe())], null, new ScriptedRandom(0.5), Pet());

        Assert.Equal(CombatSide.Player, Round(outcome, 3).OfType<SkillEvent>().Single(skill => skill is { SkillId: "bless", Lasting: true }).Caster);
    }

    // 付完消耗才選對象：主角 700／1000（70%）、寵物被打到 600／1000（60%）。不扣 HP 時每跳回寵物；扣 200 HP 後主角 500（50%）較低，回主角
    [Theory]
    [InlineData(0, CombatSide.Pet)]
    [InlineData(200, CombatSide.Player)]
    public void The_ally_of_the_ticks_is_picked_after_the_costs_are_paid(int healthPointsCost, CombatSide receives)
    {
        var outcome = WogBattle.Run(Hero(700), Monster(400), [Costly(0, PetHurt, healthPointsCost, Soothe())], null, new ScriptedRandom(0.5), Pet());

        Assert.Equal(receives, Round(outcome, 3).OfType<SkillEvent>().Single(skill => skill is { SkillId: "bless", Lasting: true }).Caster);
    }

    // 寵物倒下、沒有回場：持續回復結束，冷卻 1 照算、冷卻完才再發動（還算持續中的話要到第 5 回合），再發動時重新選對象。
    // 條件我方任一個低於 100%、消耗 1 HP；擲 0.3，第 2 回合發動選寵物、寵物同回合倒下；第 3 回合沒有一跳、還在冷卻；
    // 第 4 回合再發動選主角（寵物已倒下），第 5～7 回合每跳回主角（第 7 回合持續結束後又能發動，不在這裡看）
    [Fact]
    public void After_the_pet_falls_the_skill_is_cast_again_by_its_cooldown_on_the_hero()
    {
        var outcome = WogBattle.Run(Hero(5000, 5000), Monster(600), [Costly(1, AnyAllyHurt, 1, Soothe())], null, new ScriptedRandom(0.3), Pet());

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal([2, 4], Enumerable.Range(1, 6).Where(round => Round(outcome, round).Any(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "bless", Lasting: false })));
        Assert.All([3, 4], round => Assert.DoesNotContain(Round(outcome, round), battleEvent => battleEvent is SkillEvent { SkillId: "bless", Lasting: true }));
        Assert.All([5, 6, 7], round =>
        {
            var tick = Assert.Single(Round(outcome, round).OfType<SkillEvent>(), skill => skill is { SkillId: "bless", Lasting: true });
            Assert.Equal((CombatSide.Player, 30), (tick.Caster, tick.Heal));
        });
    }

    // 寵物比例不比主角低時選主角，之後每跳回主角（事件施放者是主角）：主角 500／1000、寵物被打到 700
    [Fact]
    public void A_hero_with_the_lower_share_gets_the_ticks()
    {
        var outcome = WogBattle.Run(Hero(500), Monster(300), [Bless(PetHurt, Soothe())], null, new ScriptedRandom(0.5), Pet());

        var tick = Round(outcome, 3).OfType<SkillEvent>().Single(skill => skill is { SkillId: "bless", Lasting: true });
        Assert.Equal((CombatSide.Player, 30), (tick.Caster, tick.Heal));
    }
}
