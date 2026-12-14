using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Executing a weakened opponent on a critical hit」。擲 0.5 時怪物先攻、雙方都打中、不暴擊；雙方護甲 0 時傷害不減。
// 必定暴擊的 100% 物理一下：暴擊傷害 160 時是 160、150 時是 150
public class WogBattleExecuteTests
{
    private static CombatantState Player(int criticalDamage = 160, int hp = 1000) =>
        new(hp, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20)
        {
            PhysicalCriticalDamage = criticalDamage,
        };

    private static CombatantState Monster(int hp, int at = 1) =>
        new(hp, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 玩家的物理一下都打不中的怪物（迴避極高），敏捷與精神 0 讓寵物必定暴擊
    private static CombatantState Elusive(int hp) =>
        Monster(hp) with { Agility = 0, Spirit = 0, EntryRatings = new BattleRatings(20, 100_000, 20, 10, 20, 10, 10, StatusResistance: 0) };

    private static EquippedSkill Execution(double threshold = 15, int slot = 2, string id = "assassinate") =>
        new(new SkillDefinition(id, "致命暗殺", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ExecuteEffect(threshold) { Trigger = SkillEffectTrigger.CriticalHit }])]), 1, slot);

    private static SkillStrike Physical(double percent, int hits = 1, bool critical = true) =>
        new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null)
        {
            Modifiers = critical ? [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] : [],
        };

    // 機率 100、冷卻 10 的攻擊技能
    private static EquippedSkill Attack(params SkillStrike[] strikes) =>
        new(new SkillDefinition("snipe", "要害狙擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = strikes }]) { Role = SkillRole.Attack }, 1, 1);

    private static EquippedSkill AlwaysOn(SkillEffect effect, string id) =>
        new(new SkillDefinition(id, "常駐", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, 3);

    private static List<SkillEvent> Executions(BattleOutcome outcome) =>
        [.. outcome.Events.OfType<SkillEvent>().Where(skill => skill.TriggerKind == SkillTriggerKind.Executed)];

    private static AttackEvent FirstAttackBy(BattleOutcome outcome, CombatSide attacker) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == attacker);

    // 規格「The threshold is read after the critical's damage」：最大 HP 1000、剩 300
    [Theory]
    [InlineData(160, true, 100, 140, 0)]
    [InlineData(150, true, 100, 150, 150)]
    [InlineData(160, false, 200, 100, 100)]
    public void The_threshold_is_read_after_the_criticals_damage(int criticalDamage, bool critical, double percent, int afterHit, int afterExecution)
    {
        var outcome = WogBattle.Run(Player(criticalDamage), Monster(300), [Attack(Physical(percent, critical: critical)), Execution()], new ScriptedRandom(0.5));

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal(afterHit, hit.TargetHealthPointsAfter);
        var executions = Executions(outcome);
        if (afterExecution == 0)
        {
            var executed = Assert.Single(executions);
            Assert.Equal((CombatSide.Player, "assassinate", true, 140, (int?)0, hit.AtSeconds),
                (executed.Caster, executed.SkillId, executed.Triggered, executed.Damage, executed.OpponentHealthPointsAfter, executed.AtSeconds));
            Assert.Equal(CombatSide.Monster, outcome.Events.OfType<DefeatEvent>().Single().Loser);
        }
        else
        {
            Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Executed } executed && executed.AtSeconds <= hit.AtSeconds);
        }
    }

    // 需求文字：兩面的一下只要有一份暴擊就算。物理暴擊值 0 → 物理那份不暴擊；魔法暴擊抵抗 0 的怪物 → 魔法那份必定暴擊
    [Fact]
    public void A_two_sided_hit_counts_when_either_part_is_critical()
    {
        var player = Player() with
        {
            MagicDamage = Damage.Fixed(100),
            EntryRatings = new BattleRatings(1000, 20, PhysicalCritical: 0, MagicCritical: 20, 20, 10, 10, StatusResistance: 0),
        };
        var monster = Monster(240) with { EntryRatings = new BattleRatings(20, 20, 20, 10, 20, MagicCriticalResistance: 0, MagicResistance: 0, StatusResistance: 0) };
        var twoSided = new SkillStrike(StrikeSource.BothDamage, null, 1, null, null) { PhysicalPercent = 40, MagicPercent = 40 };

        var outcome = WogBattle.Run(player, monster, [Attack(twoSided), Execution()], new ScriptedRandom(0.5));

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal([false, true], hit.Parts.Select(part => part.Critical));
        Assert.InRange(hit.TargetHealthPointsAfter, 1, 149);
        Assert.Equal(hit.TargetHealthPointsAfter, Assert.Single(Executions(outcome)).Damage);
    }

    // 規格「Enduring holds against the execution」：暴擊 160 → 剩 140，斬殺時以 1 HP 撐住（記 139），接著第二筆暴擊的一下打倒。
    // 第二筆 0.4%：上限四捨五入成 0、暴擊後仍是 0，護甲後至少 1
    [Fact]
    public void Enduring_holds_against_the_execution()
    {
        var endure = AlwaysOn(new EndureEffect(1), "monster-endure");

        var outcome = WogBattle.Run(Player(), Monster(300), [Attack(Physical(100), Physical(0.4)), Execution()], null, new ScriptedRandom(0.5), null,
            monsterSkills: [endure]);

        var events = outcome.Events.ToList();
        var executedIndex = events.FindIndex(battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Executed });
        var executed = (SkillEvent)events[executedIndex];
        Assert.Equal((139, (int?)1), (executed.Damage, executed.OpponentHealthPointsAfter));
        Assert.Equal(SkillTriggerKind.Endured, Assert.IsType<SkillEvent>(events[executedIndex + 1]).TriggerKind);
        var second = Assert.IsType<AttackEvent>(events[executedIndex + 2]);
        Assert.Equal((1, 0), (second.Damage, second.TargetHealthPointsAfter));
        Assert.Single(Executions(outcome));
    }

    // 規格「A lethal critical that is endured does not execute」：暴擊 200（傷害 100 × 200%），剩 100 → 不屈撐住剩 1 HP，同一下不斬殺
    [Fact]
    public void A_lethal_critical_that_is_endured_does_not_execute()
    {
        var outcome = WogBattle.Run(Player(criticalDamage: 200), Monster(100), [Attack(Physical(100)), Execution()], null, new ScriptedRandom(0.5), null,
            monsterSkills: [AlwaysOn(new EndureEffect(1), "monster-endure")]);

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((200, 1), (hit.Damage, hit.TargetHealthPointsAfter));
        Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Endured && skill.AtSeconds == hit.AtSeconds);
        Assert.DoesNotContain(Executions(outcome), skill => skill.AtSeconds == hit.AtSeconds);
    }

    // 怪物同樣成立：怪物必定暴擊的一下打穿角色的 100 HP，角色以不屈撐住，同一下不斬殺
    [Fact]
    public void A_lethal_monster_critical_that_is_endured_does_not_execute()
    {
        var monsterAttack = Attack(Physical(200)) with { Skill = Attack(Physical(200)).Skill with { Id = "monster-snipe" } };

        var outcome = WogBattle.Run(Player(hp: 100), Monster(100_000, at: 100) with { MaxHealthPoints = 100_000 }, [AlwaysOn(new EndureEffect(1), "endure")], null,
            new ScriptedRandom(0.5), null, monsterSkills: [monsterAttack, Execution(id: "monster-assassinate")]);

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal(1, hit.TargetHealthPointsAfter);
        Assert.Contains(outcome.Events.OfType<SkillEvent>(), skill => skill.Caster == CombatSide.Player && skill.TriggerKind == SkillTriggerKind.Endured && skill.AtSeconds == hit.AtSeconds);
        Assert.DoesNotContain(Executions(outcome), skill => skill.AtSeconds == hit.AtSeconds);
    }

    // 規格「A damage cap limits the hit, not the execution」：上限 10% = 100
    [Theory]
    [InlineData(300, 200, false)]
    [InlineData(240, 140, true)]
    public void A_damage_cap_limits_the_hit_not_the_execution(int before, int afterHit, bool executed)
    {
        var outcome = WogBattle.Run(Player(), Monster(before), [Attack(Physical(100)), Execution()], null, new ScriptedRandom(0.5), null,
            monsterSkills: [AlwaysOn(new DamageCapEffect(10), "monster-cap")]);

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((100, afterHit), (hit.Damage, hit.TargetHealthPointsAfter));
        var execution = Executions(outcome).FirstOrDefault(skill => skill.AtSeconds == hit.AtSeconds);
        Assert.Equal(executed ? (140, (int?)0) : (0, (int?)null), (execution?.Damage ?? 0, execution?.OpponentHealthPointsAfter));
    }

    // 規格「An executed defender does not reflect」：怪物第 1 回合發動 100% 反射（發動骰 0.5 → 51 ≤ 100）
    [Fact]
    public void An_executed_defender_does_not_reflect()
    {
        var reflect = new EquippedSkill(new SkillDefinition("monster-reflect", "反擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ReflectEffect(100, Rounds: 40)])]), 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(300), [Attack(Physical(100)), Execution()], null, new ScriptedRandom(0.5), null, monsterSkills: [reflect]);

        Assert.Equal(0, outcome.Monster.HealthPoints);
        Assert.Single(Executions(outcome));
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Reflected });
    }

    // 規格「What does not execute」：持有者的寵物暴擊（寵物物理 40、暴擊 60，怪物 160 → 100）。寵物命中與暴擊戰鬥值極高，擲 0.5 打中又暴擊
    [Fact]
    public void The_holders_pets_critical_does_not_execute()
    {
        var pet = new BattlePet("小狗",
            new CombatantState(1000, 1000, 0, 0, Damage.Fixed(40), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 40, Intelligence: 0)
            {
                EntryRatings = new BattleRatings(1_000_000, 0, 1_000_000, 0, 0, 0, 0, 0),
            },
            [], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(), Elusive(160), [Execution()], null, new ScriptedRandom(0.5), pet: null, battlePet: pet);

        var petHit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Pet);
        Assert.Equal((true, 100), (petHit.Parts.Single().Critical, petHit.TargetHealthPointsAfter));
        Assert.Empty(Executions(outcome));
    }

    // 規格「What does not execute」：持有者的暴擊被守方的寵物代擋（怪物帶斬殺、角色 100／1000）
    [Fact]
    public void A_critical_the_defenders_pet_takes_does_not_execute()
    {
        var pet = new PetCombatant("小狗", Attack: 10, Magic: 10, Guard: 100_000, Activation: 100);
        var monsterAttack = Attack(Physical(100)) with { Skill = Attack(Physical(100)).Skill with { Id = "monster-snipe" } };

        var outcome = WogBattle.Run(Player(hp: 100), Monster(100_000, at: 100) with { MaxHealthPoints = 100_000 }, [], null, new ScriptedRandom(0.5), pet,
            monsterSkills: [monsterAttack, Execution(slot: 2, id: "monster-assassinate")]);

        Assert.True(outcome.Events.OfType<PetGuardEvent>().Any());
        Assert.DoesNotContain(Executions(outcome), skill => skill.Caster == CombatSide.Monster);
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster } attack && attack.Parts.Any(part => part.Hit));
    }

    // 規格「What does not execute」：持續傷害的一跳（力量 100 × 0.5 = 50，怪物 150 → 100）
    [Fact]
    public void Damage_over_time_does_not_execute()
    {
        var poison = new EquippedSkill(new SkillDefinition("poison", "施毒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.5)], Rounds: 3)])]), 1, 1);

        var outcome = WogBattle.Run(Player(), Elusive(150), [poison, Execution()], new ScriptedRandom(0.5));

        var tick = outcome.Events.OfType<SkillEvent>().First(skill => skill.Lasting);
        Assert.Equal((50, (int?)100), (tick.Damage, tick.OpponentHealthPointsAfter));
        Assert.Empty(Executions(outcome));
    }

    // 規格「What does not execute」：被沉默的持有者。怪物第 1 回合沉默角色（抵抗 0 → 必中），角色的普通攻擊必定暴擊
    //（物理暴擊抵抗 0 的怪物）160，怪物 260 → 100
    [Fact]
    public void A_silenced_holder_does_not_execute()
    {
        var silence = new EquippedSkill(new SkillDefinition("monster-silence", "封口", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new SilenceEffect(100, Rounds: 3)])]), 1, 1);
        var player = Player() with { EntryRatings = new BattleRatings(1000, 20, 20, 10, 20, 10, 10, StatusResistance: 0) };
        var monster = Monster(260) with { EntryRatings = new BattleRatings(20, 20, 20, 10, PhysicalCriticalResistance: 0, 10, 10, StatusResistance: 0) };

        var outcome = WogBattle.Run(player, monster, [Execution()], null, new ScriptedRandom(0.5), null, monsterSkills: [silence]);

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((true, 100), (hit.Parts.Single().Critical, hit.TargetHealthPointsAfter));
        Assert.Empty(Executions(outcome));
    }

    // 普通攻擊命中後追加、必定暴擊的一筆 100% 物理出手
    private static EquippedSkill CriticalFollowUp(string id = "echo") =>
        new(new SkillDefinition(id, "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [Physical(100)] }]) { Role = SkillRole.Support }, 1, 1);

    // 追加出手的暴擊也會斬殺：普通攻擊 100（400 → 300，不暴擊），追加的一下暴擊 160 → 140，低於 15% → 斬殺
    [Fact]
    public void A_critical_follow_up_executes()
    {
        var outcome = WogBattle.Run(Player(), Monster(400), [CriticalFollowUp(), Execution()], new ScriptedRandom(0.5));

        var followUp = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).ElementAt(1);
        Assert.Equal((true, 140), (followUp.Parts.Single().Critical, followUp.TargetHealthPointsAfter));
        var executed = Assert.Single(Executions(outcome));
        Assert.Equal((CombatSide.Player, 140, (int?)0, followUp.AtSeconds), (executed.Caster, executed.Damage, executed.OpponentHealthPointsAfter, executed.AtSeconds));
    }

    // 怪物同樣成立：怪物普通攻擊 100（角色 390 → 290），追加的一下暴擊後低於 150 → 斬殺
    [Fact]
    public void A_monsters_critical_follow_up_executes()
    {
        var outcome = WogBattle.Run(Player(hp: 390), Monster(1000, at: 100), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [CriticalFollowUp("monster-echo"), Execution(id: "monster-assassinate")]);

        var followUp = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ElementAt(1);
        Assert.True(followUp.Parts.Single().Critical);
        Assert.InRange(followUp.TargetHealthPointsAfter, 1, 149);
        var executed = Assert.Single(Executions(outcome));
        Assert.Equal((CombatSide.Monster, followUp.TargetHealthPointsAfter, (int?)0, followUp.AtSeconds),
            (executed.Caster, executed.Damage, executed.OpponentHealthPointsAfter, executed.AtSeconds));
        Assert.Equal(CombatSide.Player, outcome.Events.OfType<DefeatEvent>().Single().Loser);
    }

    // 以不屈撐住斬殺的一方沒有被斬殺，照常反射那一下：怪物第 1 回合發動 100% 反射（發動骰 0.5），
    // 角色的暴擊 160（300 → 140）→ 斬殺時以 1 HP 撐住 → 反射那一下
    [Fact]
    public void A_defender_that_endures_the_execution_still_reflects()
    {
        var reflect = new EquippedSkill(new SkillDefinition("monster-reflect", "反擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ReflectEffect(100, Rounds: 40)])]), 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(300), [Attack(Physical(100)), Execution()], null, new ScriptedRandom(0.5), null,
            monsterSkills: [reflect, AlwaysOn(new EndureEffect(1), "monster-endure")]);

        var events = outcome.Events.ToList();
        var executedIndex = events.FindIndex(battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Executed });
        Assert.True(executedIndex >= 0);
        Assert.Contains(events.Skip(executedIndex), battleEvent =>
            battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Reflected, Caster: CombatSide.Monster } reflected && reflected.AtSeconds == events[executedIndex].AtSeconds);
    }

    // 有好幾個斬殺時看門檻最高的那一個：暴擊 160（300 → 140），10% 的不夠、20% 的斬殺
    [Fact]
    public void The_highest_threshold_counts()
    {
        var outcome = WogBattle.Run(Player(), Monster(300), [Attack(Physical(100)), Execution(10, slot: 2, id: "low"), Execution(20, slot: 3, id: "high")],
            new ScriptedRandom(0.5));

        Assert.Equal("high", Assert.Single(Executions(outcome)).SkillId);
    }

    // 規格「The rest of the action is not thrown」：3 下的攻擊技能，第一下暴擊斬殺後，後兩下不打、戰鬥照致命一擊結束
    [Fact]
    public void The_rest_of_the_action_is_not_thrown()
    {
        var outcome = WogBattle.Run(Player(), Monster(300), [Attack(Physical(100, hits: 3)), Execution()], new ScriptedRandom(0.5));

        Assert.Single(outcome.Events.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Player);
        Assert.Equal(CombatSide.Monster, outcome.Events.OfType<DefeatEvent>().Single().Loser);
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }
}
