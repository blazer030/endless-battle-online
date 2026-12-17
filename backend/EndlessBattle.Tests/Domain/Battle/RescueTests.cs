using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Restoring once when HP falls low」。擲 0.5：怪物先攻、雙方都打中、不暴擊；護甲 0 時傷害不減。
// 主角最大 HP 1000、物理傷害 1（怪物不會倒下）；常駐的低血回復：低於 25% 時回復最大 HP 的 40%、每場 1 次。
// 打中的一下至少 1 點：怪物沒有傷害（at 0）時打中仍扣 1
public class RescueTests
{
    private static CombatantState Player(int hp = 400, int at = 1) =>
        new(hp, 1000, 100, MaxManaPoints: 100, Damage.Fixed(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int at) =>
        new(100_000, 100_000, 100, MaxManaPoints: 100, Damage.Part(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static readonly RescueEffect Rescue = new(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1);

    private static EquippedSkill AlwaysOn(string id, params SkillEffect[] effects) => AlwaysOn(id, slot: 1, effects);

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    // 機率 100、冷卻 10 的出手前技能；costs 是消耗
    private static EquippedSkill Support(string id, IReadOnlyList<SkillCost> costs, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], costs, effects)]), 1, 1);

    private static EquippedSkill Support(string id, params SkillEffect[] effects) => Support(id, [], effects);

    private static BattleOutcome Run(CombatantState player, CombatantState monster, IReadOnlyList<EquippedSkill> playerSkills, IReadOnlyList<EquippedSkill>? monsterSkills = null,
        ScriptedRandom? random = null) =>
        WogBattle.Run(player, monster, playerSkills, null, random ?? new ScriptedRandom(0.5), null, monsterSkills: monsterSkills ?? []);

    private static List<AttackEvent> MonsterHits(IEnumerable<BattleEvent> events) =>
        [.. events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster)];

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static List<SkillEvent> Rescues(IEnumerable<BattleEvent> events) =>
        [.. events.OfType<SkillEvent>().Where(cast => cast.TriggerKind == SkillTriggerKind.Rescued)];

    // 規格「The threshold is read after the damage」：剩 400 被打 151 後 249，回 400 變 649
    [Fact]
    public void Rescue_RestoresOnceWhenDamageLeavesHolderBelowThreshold()
    {
        var outcome = WogBattle.Run(Player(), Monster(at: 151), [AlwaysOn("prayer", Rescue)], new ScriptedRandom(0.5));

        var round = Round(outcome, 1);
        var hit = round.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);
        var rescue = Assert.Single(Rescues(round));
        Assert.Equal(249, hit.TargetHealthPointsAfter);
        Assert.Equal((CombatSide.Player, "prayer", 400, true, hit.AtSeconds), (rescue.Caster, rescue.SkillId, rescue.Heal, rescue.Triggered, rescue.AtSeconds));
        Assert.Equal(round.IndexOf(hit) + 1, round.IndexOf(rescue));
    }

    // 規格「The threshold is read after the damage」：剩 400 被打一下。150 剩 250 不回復；151 剩 249 回 400（第 2 回合再被打 151 後是 498）；
    // 400 剩 0 倒下、不回復
    [Theory]
    [InlineData(150, 250, false)]
    [InlineData(151, 249, true)]
    [InlineData(400, 0, false)]
    public void The_threshold_is_read_after_the_damage(int damage, int after, bool restored)
    {
        var outcome = Run(Player(), Monster(at: damage), [AlwaysOn("prayer", Rescue)]);

        Assert.Equal(after, MonsterHits(Round(outcome, 1))[0].TargetHealthPointsAfter);
        Assert.Equal(restored ? [400] : [], Rescues(Round(outcome, 1)).Select(rescue => rescue.Heal));
        if (restored)
        {
            Assert.Equal(498, MonsterHits(Round(outcome, 2))[0].TargetHealthPointsAfter);
        }

        if (after == 0)
        {
            Assert.Equal(CombatSide.Monster, outcome.Winner);
            Assert.Empty(Rescues(outcome.Events));
        }
    }

    // 規格「Damage of 0 does not start it」：帶著 200 進戰鬥。怪物第一下（先攻擲 0.5、命中擲 0.99）落空時不回復、次數留著（第 2 回合打中 1 點剩 199 才回復）；
    // 打中 1 點時剩 199，回 400 變 599（第 2 回合再被打 1 點後是 598）
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Damage_of_0_does_not_start_it(bool misses)
    {
        var outcome = Run(Player(hp: 200), Monster(at: 1), [AlwaysOn("prayer", Rescue)], random: misses ? new ScriptedRandom(0.5, 0.5, 0.99) : null);

        Assert.Equal(!misses, MonsterHits(Round(outcome, 1))[0].Hit);
        Assert.Equal(misses ? [] : [400], Rescues(Round(outcome, 1)).Select(rescue => rescue.Heal));
        Assert.Equal(misses ? [400] : [], Rescues(Round(outcome, 2)).Select(rescue => rescue.Heal));
        Assert.Equal(misses ? 199 : 598, MonsterHits(Round(outcome, 2))[0].TargetHealthPointsAfter);
    }

    // 規格「The holder's own reflection heal is counted first」：第 1 回合輔助階段開反射 50%、附帶回復最大 HP 10%。
    // 被打 160：240 加回 100 是 340，不回復、次數留著（之後的回合才用到）；被打 300：100 加回 100 是 200，回 400 變 600，反射的事件在前
    //（第 2 回合再被打 300 後是 300）
    [Theory]
    [InlineData(160, false)]
    [InlineData(300, true)]
    public void The_holders_own_reflection_heal_is_counted_first(int damage, bool restored)
    {
        var reflect = Support("mirror", new ReflectEffect(50, Rounds: 10) { RestorePercentOfMaximumHitPoints = 10 });

        var outcome = Run(Player(), Monster(at: damage), [reflect, AlwaysOn("prayer", slot: 2, Rescue)]);

        var round = Round(outcome, 1);
        var reflected = round.OfType<SkillEvent>().Single(cast => cast.TriggerKind == SkillTriggerKind.Reflected);
        Assert.Equal(100, reflected.Heal);
        Assert.Equal(restored ? [400] : [], Rescues(round).Select(rescue => rescue.Heal));
        if (restored)
        {
            Assert.Equal(round.IndexOf(reflected) + 1, round.IndexOf(Rescues(round)[0]));
            Assert.Equal(300, MonsterHits(Round(outcome, 2))[0].TargetHealthPointsAfter);
        }
        else
        {
            Assert.NotEmpty(Rescues(outcome.Events));
        }
    }

    // 規格「A pet that falls is not restored」：寵物每場從滿 HP 開始，所以用怪物一下 1000 把滿 HP 的寵物打到 0（和 400 被打 400 一樣剛好歸零）。
    // 寵物登場率 100、第 1 回合有動，怪物打寵物；寵物倒下、沒有回復，主角這一回合沒被打
    [Fact]
    public void A_pet_that_falls_is_not_restored()
    {
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, 0, MaxManaPoints: 0, Damage.Fixed(1), MagicDamage: null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20),
            [AlwaysOn("prayer", Rescue)], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(hp: 1000), Monster(at: 1000), [], null, new ScriptedRandom(0.5), pet);

        var round = Round(outcome, 1);
        Assert.Equal([(CombatSide.Pet, 0)], MonsterHits(round).Select(hit => (hit.Target, hit.TargetHealthPointsAfter)));
        Assert.Contains(round, battleEvent => battleEvent is PetDefeatEvent);
        Assert.Empty(Rescues(outcome.Events));
    }

    // 規格「One use per battle」：每回合被打 151。第 1 回合 249 回到 649，之後 498、347、196 都不再回復；下一場又能用一次
    [Fact]
    public void One_use_per_battle()
    {
        IReadOnlyList<EquippedSkill> skills = [AlwaysOn("prayer", Rescue)];

        var first = Run(Player(), Monster(at: 151), skills);
        var second = Run(Player(), Monster(at: 151), skills);

        Assert.Equal([249, 498, 347, 196], Enumerable.Range(1, 4).Select(round => MonsterHits(Round(first, round))[0].TargetHealthPointsAfter));
        Assert.Single(Rescues(first.Events));
        Assert.Single(Rescues(second.Events));
    }

    // 規格「Other sources of damage count」第一列：300 HP 第 1 回合被怪物打中 1 點（299），第 2 回合開頭怪物的持續傷害
    //（力量 20 × 5 = 100，扣掉抵抗後 70）一跳打到 229，回 400；回復的事件緊接在那一跳之後、同一個時間
    [Fact]
    public void A_tick_of_damage_over_time_counts()
    {
        var poison = Support("poison", new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 5)], Rounds: 3));

        var outcome = Run(Player(hp: 300), Monster(at: 0), [AlwaysOn("prayer", Rescue)], [poison]);

        var round = Round(outcome, 2);
        var tick = round.OfType<SkillEvent>().Single(cast => cast.Caster == CombatSide.Monster && cast.Lasting);
        var rescue = Assert.Single(Rescues(round));
        Assert.Equal((229, 400, tick.AtSeconds), (tick.OpponentHealthPointsAfter, rescue.Heal, rescue.AtSeconds));
        Assert.Equal(round.IndexOf(tick) + 1, round.IndexOf(rescue));
    }

    // 第二列：怪物削減目前 HP 50% 的技能把 400 打到 200，回 400，事件緊接在那一招之後
    [Fact]
    public void A_skill_that_removes_a_share_of_current_hit_points_counts()
    {
        var outcome = Run(Player(), Monster(at: 0), [AlwaysOn("prayer", Rescue)], [Support("drain", new PercentDamageEffect(50, Rounds: 0))]);

        var round = Round(outcome, 1);
        var drain = round.OfType<SkillEvent>().Single(cast => cast.SkillId == "drain");
        var rescue = Assert.Single(Rescues(round));
        Assert.Equal((200, 400), (drain.OpponentHealthPointsAfter, rescue.Heal));
        Assert.Equal(round.IndexOf(drain) + 1, round.IndexOf(rescue));
    }

    // 第三列：260 HP 先被怪物打中 1 點（259），主角打帶反射 50% 的怪物 100，反射回來的傷害把主角打到 209，回 400
    [Fact]
    public void Damage_reflected_back_at_the_holder_counts()
    {
        var outcome = Run(Player(hp: 260, at: 100), Monster(at: 0), [AlwaysOn("prayer", Rescue)], [Support("mirror", new ReflectEffect(50, Rounds: 10))]);

        var round = Round(outcome, 1);
        var reflected = round.OfType<SkillEvent>().Single(cast => cast.TriggerKind == SkillTriggerKind.Reflected);
        var rescue = Assert.Single(Rescues(round));
        Assert.Equal((209, CombatSide.Player, 400), (reflected.OpponentHealthPointsAfter, rescue.Caster, rescue.Heal));
        Assert.Equal(round.IndexOf(reflected) + 1, round.IndexOf(rescue));
    }

    // 缺陷：怪物有兩個生效的反射時，低血回復等到反射全部結束才檢查。260 HP 先被打中 1 點（259），主角打 250；
    // 第一個反射 50%（125）把主角打到 134、低於門檻，應先回 400 到 534，第二個反射 100%（250）後剩 284——第 1 回合不會被第二個反射打倒
    // （之後的回合反射照樣打，次數用完後主角終究會倒下）
    [Fact]
    public void A_second_reflection_does_not_beat_the_rescue()
    {
        var outcome = Run(Player(hp: 260, at: 250), Monster(at: 0), [AlwaysOn("prayer", Rescue)],
            [Support("mirror", new ReflectEffect(50, Rounds: 10)), Support("glass", new ReflectEffect(100, Rounds: 10)) with { Slot = 2 }]);

        var round = Round(outcome, 1);
        var reflections = round.OfType<SkillEvent>().Where(cast => cast.TriggerKind == SkillTriggerKind.Reflected).ToList();
        Assert.Equal([134, 284], reflections.Select(reflection => reflection.OpponentHealthPointsAfter));
        Assert.DoesNotContain(round, battleEvent => battleEvent is DefeatEvent);
        Assert.NotEmpty(Round(outcome, 2));
    }

    // 同一個缺陷的最小重現：每一個反射的傷害之後就檢查攻方——事件順序是反射、低血回復、反射
    [Fact]
    public void The_attacker_is_rescued_right_after_the_reflection_that_dropped_it()
    {
        var outcome = Run(Player(hp: 260, at: 250), Monster(at: 0), [AlwaysOn("prayer", Rescue)],
            [Support("mirror", new ReflectEffect(50, Rounds: 10)), Support("glass", new ReflectEffect(100, Rounds: 10)) with { Slot = 2 }]);

        var round = Round(outcome, 1);
        var triggered = round.OfType<SkillEvent>().Where(cast => cast.TriggerKind is SkillTriggerKind.Reflected or SkillTriggerKind.Rescued).ToList();
        Assert.Equal([("mirror", SkillTriggerKind.Reflected), ("prayer", SkillTriggerKind.Rescued), ("glass", SkillTriggerKind.Reflected)],
            triggered.Select(cast => (cast.SkillId, cast.TriggerKind!.Value)));
    }

    // 回復量四捨五入成 0（最大 HP 1000 的 0.01% 是 0.1）時不扣次數、不記事件，比照每回合回復有量才記
    [Fact]
    public void A_rescue_that_restores_nothing_is_not_recorded()
    {
        var outcome = Run(Player(), Monster(at: 151), [AlwaysOn("prayer", new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 0.01, Uses: 1))]);

        Assert.Empty(Rescues(outcome.Events));
    }

    // 同一方第二招的低血回復照樣看輪到時的 HP：第一招回 0 不算數，第二招回 400
    [Fact]
    public void A_rescue_that_restores_nothing_leaves_the_next_one_to_act()
    {
        var outcome = Run(Player(), Monster(at: 151),
            [AlwaysOn("faint", new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 0.01, Uses: 1)), AlwaysOn("prayer", slot: 2, Rescue)]);

        var rescue = Assert.Single(Rescues(Round(outcome, 1)));
        Assert.Equal(("prayer", 400), (rescue.SkillId, rescue.Heal));
    }

    // 第四列：自己技能的 HP 消耗 200 把 400 扣到 200，不回復。擲 0.99：雙方都打不中，整場沒有傷害
    [Fact]
    public void The_hit_point_cost_of_the_holders_skill_does_not_count()
    {
        var sacrifice = Support("sacrifice", [new SkillCost(SkillCostKind.HitPoints, 200)], new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, Rounds: 1));

        var outcome = Run(Player(), Monster(at: 0), [sacrifice, AlwaysOn("prayer", slot: 2, Rescue)], random: new ScriptedRandom(0.99));

        Assert.Equal(200, outcome.Events.OfType<SkillEvent>().First(cast => cast.SkillId == "sacrifice").HealthPointsCost);
        Assert.Empty(Rescues(outcome.Events));
    }

    // 規格「Enduring comes first」：100 HP 被打 300，不屈撐在 1，接著回 400 變 401（第 2 回合再被打 300 後是 101）；
    // 攻擊事件之後依序是撐住、低血回復
    [Fact]
    public void Enduring_comes_first()
    {
        var outcome = Run(Player(hp: 100), Monster(at: 300), [AlwaysOn("guts", new EndureEffect(1)), AlwaysOn("prayer", slot: 2, Rescue)]);

        var round = Round(outcome, 1);
        var hit = MonsterHits(round)[0];
        var after = round.Skip(round.IndexOf(hit) + 1).Take(2).OfType<SkillEvent>().Select(cast => (cast.TriggerKind, cast.Heal));
        Assert.Equal([(SkillTriggerKind.Endured, 0), (SkillTriggerKind.Rescued, 400)], after);
        Assert.Equal(101, MonsterHits(Round(outcome, 2))[0].TargetHealthPointsAfter);
    }

    // 規格「An execution comes first」：守方 300／1000；怪物一定暴擊（暴擊值 1000 對抵抗 0）、常駐斬殺 15%，
    // 暴擊傷害 150% 加減常駐的固定值：+10 是 160（剩 140 被斬殺、倒下不回復），−50 是 100（剩 200 不斬殺，回 400 變 600；第 2 回合再被打 100 是 500）
    [Theory]
    [InlineData(10, 160, true)]
    [InlineData(-50, 100, false)]
    public void An_execution_comes_first(double criticalDamage, int damage, bool executed)
    {
        var player = Player(hp: 300) with { EntryRatings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 } };
        var monster = Monster(at: 100) with { EntryRatings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000, PhysicalCritical = 1000 } };
        var assassin = AlwaysOn("assassin", new ExecuteEffect(15) { Trigger = SkillEffectTrigger.CriticalHit },
            new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalCriticalDamage, null, criticalDamage, null, Rounds: 0));

        var outcome = Run(player, monster, [AlwaysOn("prayer", Rescue)], [assassin]);

        var round = Round(outcome, 1);
        Assert.Equal(damage, MonsterHits(round)[0].Damage);
        Assert.Equal(executed, round.OfType<SkillEvent>().Any(cast => cast.TriggerKind == SkillTriggerKind.Executed));
        Assert.Equal(executed ? [] : [400], Rescues(round).Select(rescue => rescue.Heal));
        if (executed)
        {
            Assert.Equal(CombatSide.Monster, outcome.Winner);
        }
        else
        {
            Assert.Equal(500, MonsterHits(Round(outcome, 2))[0].TargetHealthPointsAfter);
        }
    }

    // 規格「The next hit of the action lands on the restored HP」：怪物的攻擊技能一次打 2 下、每下 200。
    // 400 → 200（回 400 變 600）→ 400
    [Fact]
    public void The_next_hit_of_the_action_lands_on_the_restored_hit_points()
    {
        var twice = new EquippedSkill(new SkillDefinition("twice", "連擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null)] }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = Run(Player(), Monster(at: 200), [AlwaysOn("prayer", Rescue)], [twice]);

        var round = Round(outcome, 1);
        var hits = MonsterHits(round);
        Assert.Equal([200, 400], hits.Select(hit => hit.TargetHealthPointsAfter));
        var rescue = Assert.Single(Rescues(round));
        Assert.True(round.IndexOf(hits[0]) < round.IndexOf(rescue) && round.IndexOf(rescue) < round.IndexOf(hits[1]));
    }
}
