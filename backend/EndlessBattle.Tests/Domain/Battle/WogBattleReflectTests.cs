using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Reflecting damage back」。擲骰換算同 WogBattleSkillTests：擲 0.5 時怪物先攻、雙方都打中、不暴擊；
// 擲 0.99 時物理都落空。雙方護甲 0 時傷害不減
public class WogBattleReflectTests
{
    private static CombatantState Player(int hp = 1000, int physicalArmor = 0) =>
        new(hp, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int hp = 1000, int at = 0, int mat = 0, int physicalArmor = 0) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), Damage.Part(mat), physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 機率 100、冷卻 40 的輔助技能：第 1 回合發動，反射整場持續
    private static EquippedSkill Reflector(double percent, double? restore = null, string id = "reflect", int slot = 1) =>
        new(new SkillDefinition(id, "反擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new ReflectEffect(percent, Rounds: 40) { RestorePercentOfMaximumHitPoints = restore }])]), 1, slot);

    // 怪物的攻擊技能：一筆 strike，機率 100、冷卻 10
    private static EquippedSkill MonsterAttack(SkillStrike strike) =>
        new(new SkillDefinition("monster-attack", "連擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = [strike] }]) { Role = SkillRole.Attack }, 1, 1);

    private static SkillStrike PhysicalHits(int hits) => new(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null);

    private static EquippedSkill Unyielding(int slot = 2) =>
        new(new SkillDefinition("unyielding", "不屈", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new EndureEffect(1)])]), 1, slot);

    private static List<BattleEvent> FirstRound(BattleOutcome outcome) =>
        outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();

    private static List<SkillEvent> Reflections(IEnumerable<BattleEvent> events) =>
        events.OfType<SkillEvent>().Where(skill => skill.TriggerKind == SkillTriggerKind.Reflected).ToList();

    // 規格「A share of the damage before armor comes back」：護甲把 200 減半（物理護甲 200），角色掉 100；
    // 攻擊事件後接一筆反射 60 的技能事件，怪物剩 940
    [Fact]
    public void A_share_of_the_damage_before_armor_comes_back()
    {
        var outcome = WogBattle.Run(Player(physicalArmor: 200), Monster(at: 200), [Reflector(30)], new ScriptedRandom(0.5));

        var events = outcome.Events.ToList();
        var hitIndex = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        var hit = (AttackEvent)events[hitIndex];
        Assert.Equal(900, hit.TargetHealthPointsAfter);
        var reflected = Assert.IsType<SkillEvent>(events[hitIndex + 1]);
        Assert.Equal((CombatSide.Player, "reflect", true, (SkillTriggerKind?)SkillTriggerKind.Reflected, 60, (int?)940, false, 0, hit.AtSeconds),
            (reflected.Caster, reflected.SkillId, reflected.Triggered, reflected.TriggerKind, reflected.Damage, reflected.OpponentHealthPointsAfter, reflected.TrueDamage, reflected.Heal, reflected.AtSeconds));
    }

    // 規格「A reflection of nothing is not recorded」：護甲前 1 的物理一下，反射 30% 的那一份 0.3 四捨五入成 0 →
    // 不記反射事件、也不回復（HP 900 的角色每下只掉 1，中間沒有回復）
    [Fact]
    public void A_reflection_of_nothing_is_not_recorded()
    {
        var outcome = WogBattle.Run(Player(hp: 900), Monster(at: 1), [Reflector(30, restore: 3)], new ScriptedRandom(0.5));

        Assert.Empty(Reflections(outcome.Events));
        var monsterHits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(2).ToList();
        Assert.Equal([899, 898], monsterHits.Select(attack => attack.TargetHealthPointsAfter));
    }

    // 規格「The attacker's armor reduces it」：怪物的物理護甲 20 把 60 減成 45
    [Fact]
    public void The_attackers_armor_reduces_it()
    {
        var outcome = WogBattle.Run(Player(physicalArmor: 200), Monster(at: 200, physicalArmor: 20), [Reflector(30)], new ScriptedRandom(0.5));

        Assert.Equal(45, Reflections(FirstRound(outcome))[0].Damage);
    }

    // 規格「What is not reflected」：技能打 3 下，三下都反射
    [Fact]
    public void Each_landing_hit_of_a_skill_is_reflected()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(PhysicalHits(3))]);

        Assert.Equal([30, 30, 30], Reflections(FirstRound(outcome)).Select(skill => skill.Damage));
    }

    // 規格「What is not reflected」：普通攻擊命中後的追加出手（普通攻擊 20%）也反射
    [Fact]
    public void A_follow_up_strike_is_reflected()
    {
        var echo = new EquippedSkill(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }]), 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.5), null, monsterSkills: [echo]);

        Assert.Equal([30, 6], Reflections(FirstRound(outcome)).Select(skill => skill.Damage));
    }

    // 缺陷：同一下普攻帶出兩招追加出手，第二招用第一招結算前的 HP，把第一招被反射扣掉的血蓋回去。
    // 怪物普攻 100 反射 30（剩 99970），迴響、餘響各 20 反射 6：第二招之後怪物是 99958，主角那一下打完剩 99858
    [Fact]
    public void Second_follow_up_keeps_the_reflection_from_the_first()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Echo("echo", slot: 1), Echo("echo-again", slot: 2)]);

        var round = FirstRound(outcome);
        Assert.Equal([(int?)99970, 99964, 99958], Reflections(round).Select(skill => skill.OpponentHealthPointsAfter));
        Assert.Equal(99858, round.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).TargetHealthPointsAfter);
    }

    // 普通攻擊命中後的追加出手：普通攻擊 20% 打一下
    private static EquippedSkill Echo(string id, int slot) =>
        new(new SkillDefinition(id, "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }]), 1, slot);

    // 規格「What is not reflected」：沒打中的一下、持續傷害的每一跳都不反射（擲 0.99 出手都落空，只剩怪物的毒）
    [Fact]
    public void Misses_and_damage_over_time_are_not_reflected()
    {
        var poison = new EquippedSkill(new SkillDefinition("monster-poison", "毒霧", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3)])]), 1, 1);

        var outcome = WogBattle.Run(Player().WithoutStatusResistance(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.99), null, monsterSkills: [poison]);

        Assert.Contains(outcome.Events.OfType<SkillEvent>(), skill => skill is { Lasting: true, Caster: CombatSide.Monster, Damage: > 0 });
        Assert.Empty(Reflections(outcome.Events));
    }

    // 規格「What is not reflected」：打在持有者的寵物身上的一下不反射
    [Fact]
    public void A_hit_aimed_at_the_holders_pet_is_not_reflected()
    {
        var pet = new BattlePet("小狗", Player(), [], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.5), pet);

        var round = FirstRound(outcome);
        Assert.Contains(round, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster, Target: CombatSide.Pet } attack && attack.Parts.Any(part => part.Hit));
        Assert.DoesNotContain(Reflections(round), skill => skill.Caster == CombatSide.Player);
    }

    // 規格「Reflecting damage back」：寵物打出的一下反射回寵物——怪物有反射時，寵物打中的那一下後面接著反射的事件，對象是寵物
    [Fact]
    public void A_hit_thrown_by_a_pet_is_reflected_onto_the_pet()
    {
        var pet = new BattlePet("小狗", Player() with { PhysicalDamage = Damage.Fixed(100) }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [], null, new ScriptedRandom(0.5), monsterSkills: [Reflector(30)], pet: pet);

        var events = outcome.Events.ToList();
        var petHits = events.Select((battleEvent, index) => (battleEvent, index))
            .Where(entry => entry.battleEvent is AttackEvent { Attacker: CombatSide.Pet } attack && attack.Parts.Any(part => part.Hit)).ToList();
        Assert.NotEmpty(petHits);
        Assert.All(petHits, entry =>
        {
            var reflected = Assert.IsType<SkillEvent>(events[entry.index + 1]);
            Assert.Equal((SkillTriggerKind.Reflected, CombatSide.Pet), (reflected.TriggerKind, reflected.Opponent));
        });
    }

    // 規格「What is not reflected」：雙方都有反射時，反射回來的傷害不再被反射
    [Fact]
    public void A_reflection_is_not_reflected_again()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Reflector(30, id: "monster-reflect")]);

        var round = FirstRound(outcome);
        Assert.Equal([CombatSide.Player, CombatSide.Monster], Reflections(round).Select(skill => skill.Caster));
        Assert.DoesNotContain(round.Zip(round.Skip(1)), pair =>
            pair.First is SkillEvent { TriggerKind: SkillTriggerKind.Reflected } && pair.Second is SkillEvent { TriggerKind: SkillTriggerKind.Reflected });
    }

    // 規格「What is not reflected」：把持有者打到 0 HP 的一下不反射
    [Fact]
    public void A_hit_that_brings_the_holder_to_zero_is_not_reflected()
    {
        var outcome = WogBattle.Run(Player(hp: 50), Monster(at: 300), [Reflector(30)], new ScriptedRandom(0.5));

        Assert.Equal(CombatSide.Monster, outcome.Winner);
        Assert.Empty(Reflections(outcome.Events));
    }

    // 規格「Reflecting damage back」：靠不屈以 1 HP 撐住時照樣反射，反射接在撐住的事件之後
    [Fact]
    public void A_hit_survived_by_endure_is_reflected_after_the_endured_event()
    {
        var outcome = WogBattle.Run(Player(hp: 50), Monster(hp: 100_000, at: 300), [Reflector(30), Unyielding()], new ScriptedRandom(0.5));

        var events = outcome.Events.ToList();
        var hitIndex = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        Assert.Equal(1, ((AttackEvent)events[hitIndex]).TargetHealthPointsAfter);
        Assert.Equal(SkillTriggerKind.Endured, Assert.IsType<SkillEvent>(events[hitIndex + 1]).TriggerKind);
        var reflected = Assert.IsType<SkillEvent>(events[hitIndex + 2]);
        Assert.Equal((SkillTriggerKind?)SkillTriggerKind.Reflected, reflected.TriggerKind);
        Assert.Equal(90, reflected.Damage);
    }

    // 規格「Both parts of a hit」：物理 100、魔法 60 的一下，反射 50% 合成一筆 80
    [Fact]
    public void Both_parts_of_a_hit_come_back_as_one_amount()
    {
        var twoSided = new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100 };

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100, mat: 60), [Reflector(50)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(twoSided)]);

        Assert.Equal(80, Assert.Single(Reflections(FirstRound(outcome))).Damage);
    }

    // 規格「A reflection can end the fight」：30 HP 的怪物第一下就被反射 50 打倒，後面兩下不打
    [Fact]
    public void A_reflection_can_end_the_fight()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 30, at: 100), [Reflector(50)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(PhysicalHits(3))]);

        Assert.Single(outcome.Events.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal((int?)0, Assert.Single(Reflections(outcome.Events)).OpponentHealthPointsAfter);
        Assert.Equal(CombatSide.Monster, Assert.IsType<DefeatEvent>(outcome.Events[^1]).Loser);
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    // 規格「Reflecting damage back」：好幾個反射照生效的順序各自反射；攻擊方已經倒下時後面的不反射
    [Fact]
    public void Several_reflects_come_back_in_order_until_the_attacker_falls()
    {
        var both = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30, id: "first", slot: 1), Reflector(20, id: "second", slot: 2)], new ScriptedRandom(0.5));
        var fallen = WogBattle.Run(Player(), Monster(hp: 30, at: 100), [Reflector(30, id: "first", slot: 1), Reflector(20, id: "second", slot: 2)], new ScriptedRandom(0.5));

        Assert.Equal([("first", 30), ("second", 20)], Reflections(FirstRound(both)).Select(skill => (skill.SkillId, skill.Damage)));
        Assert.Equal(["first"], Reflections(fallen.Events).Select(skill => skill.SkillId));
    }

    // 規格「Reflecting damage back」：反射算攻擊方受到的任何傷害，攻擊方的不屈會撐住，撐住的事件接在反射之後
    [Fact]
    public void The_attackers_endure_holds_a_reflection()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 30, at: 100), [Reflector(50)], null, new ScriptedRandom(0.5), null, monsterSkills: [Unyielding(slot: 1)]);

        var events = outcome.Events.ToList();
        var index = events.FindIndex(battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Reflected });
        Assert.Equal((int?)1, ((SkillEvent)events[index]).OpponentHealthPointsAfter);
        Assert.Equal((CombatSide.Monster, (SkillTriggerKind?)SkillTriggerKind.Endured), (((SkillEvent)events[index + 1]).Caster, ((SkillEvent)events[index + 1]).TriggerKind));
    }

    // 規格「Reflecting damage back」：真實傷害的一份不過護甲（怪物物理護甲 20 也不減），事件標記真實傷害
    [Fact]
    public void A_true_damage_share_skips_the_attackers_armor()
    {
        var trueHit = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.True, JudgedAs: AttackKind.Physical);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100, physicalArmor: 20), [Reflector(30)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(trueHit)]);

        var reflected = Assert.Single(Reflections(FirstRound(outcome)));
        Assert.Equal((30, true), (reflected.Damage, reflected.TrueDamage));
    }

    // 規格「Reflecting damage back」：攻擊方的減傷照那一份的類型減少反射（減 50%：30 → 15）
    [Fact]
    public void The_attackers_damage_reduction_lowers_it()
    {
        var guard = new EquippedSkill(new SkillDefinition("guard", "鐵壁", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new DamageReductionEffect(SkillAttackKind.Any, 50, Rounds: 40)])]), 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [Reflector(30)], null, new ScriptedRandom(0.5), null, monsterSkills: [guard]);

        Assert.Equal(15, Reflections(FirstRound(outcome))[0].Damage);
    }

    // 持有者自己的減傷不影響反射：200 的一下減傷 50% 只掉 100，反射 30% 仍照 200 算 60
    [Fact]
    public void The_share_is_taken_before_the_holders_own_reduction()
    {
        var guard = new EquippedSkill(new SkillDefinition("guard", "鐵壁", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new DamageReductionEffect(SkillAttackKind.Any, 50, Rounds: 40)])]), 1, 2);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 200), [Reflector(30), guard], new ScriptedRandom(0.5));

        var round = FirstRound(outcome);
        Assert.Equal(100, round.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster).Damage);
        Assert.Equal(60, Reflections(round)[0].Damage);
    }

    // 規格 skill-effects「A monster reflects」：怪物反射 30%，角色 200 的一下（護甲 0）被打回 60
    [Fact]
    public void A_monster_reflects()
    {
        var player = Player() with { PhysicalDamage = Damage.Fixed(200) };

        var outcome = WogBattle.Run(player, Monster(hp: 100_000), [], null, new ScriptedRandom(0.5), null, monsterSkills: [Reflector(30)]);

        var events = outcome.Events.ToList();
        var hitIndex = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        var reflected = Assert.IsType<SkillEvent>(events[hitIndex + 1]);
        Assert.Equal((CombatSide.Monster, (SkillTriggerKind?)SkillTriggerKind.Reflected, 60), (reflected.Caster, reflected.TriggerKind, reflected.Damage));
        // 沒有攻擊力的怪物先攻時仍打中 1 點，角色掉的 60 從那之後算
        var before = events.Take(hitIndex).OfType<AttackEvent>().Last(attack => attack.Attacker == CombatSide.Monster).TargetHealthPointsAfter;
        Assert.Equal((int?)(before - 60), reflected.OpponentHealthPointsAfter);
    }

    // 規格「Restoring on each reflection」：最大 HP 1000、挨打後 500，回復 3% → 530，事件的 heal 30；下一回合怪物那一下從 530 扣
    [Fact]
    public void Each_reflection_restores_a_share_of_maximum_health_points()
    {
        var outcome = WogBattle.Run(Player(hp: 600), Monster(hp: 100_000, at: 100), [Reflector(30, restore: 3)], new ScriptedRandom(0.5));

        Assert.Equal(30, Reflections(FirstRound(outcome))[0].Heal);
        var monsterHits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([500, 430], monsterHits.Take(2).Select(attack => attack.TargetHealthPointsAfter));
    }
}
