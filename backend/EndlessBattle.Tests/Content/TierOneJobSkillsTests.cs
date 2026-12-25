using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-one-job-skills：第一階職業的新技能（正式內容）
public class TierOneJobSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] LearningMoney = [1000, 5000, 20000, 60000, 150000];

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        DamageReductionEffect reduction => $"DamageReduction {reduction.AttackKind} {reduction.Percent}"
            + (reduction.WhileHitPointsBelow is { } threshold ? $" below {threshold}" : ""),
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent?.ToString() ?? $"+{change.Amount}"}"
            + (change.Trigger is { } trigger ? $" {trigger}" : ""),
        ResetCooldownEffect reset => $"ResetCooldown {reset.When}",
        RestoreOverTimeEffect overTime => $"RestoreOverTime {overTime.Resource} "
            + string.Join(" + ", overTime.Scaling!.Select(scaling => $"{scaling.Basis}×{scaling.Ratio}")) + $" {overTime.Rounds} rounds"
            + (overTime.Target is { } target ? $" to {target}" : ""),
        RestoreEffect restore => $"Restore {restore.Resource} {restore.PercentOfDamage}% of damage"
            + (restore.CriticalMultiplier is { } multiplier ? $" critical ×{multiplier}" : ""),
        EndureEffect endure => $"Endure {endure.Uses}",
        FreeSkillPointsEffect free => $"FreeSkillPoints {free.Rounds} rounds",
        BuffAmplifyEffect amplify => $"BuffAmplify {amplify.Percent}",
        _ => effect.GetType().Name,
    }));

    private static string Strikes(SkillLevel level) =>
        string.Join(", ", level.Strikes.Select(strike => $"{strike.Source} {strike.DamageType} {strike.Percent}% ×{strike.Hits}"
            + string.Concat(strike.Modifiers.Select(modifier => $" {modifier.Kind} {modifier.Percent}"))
            + string.Concat(strike.OnHit.Select(effect => effect is StunEffect stun ? $" onHit Stun {stun.Chance}% {stun.Rounds} round" : $" onHit {effect.GetType().Name}"))));

    // 規格「Tier-one jobs teach the new skills」：5 級、沒有前置、學習金額
    [Theory]
    [InlineData("skill-701", "重斬", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack)]
    [InlineData("skill-702", "鐵壁", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack)]
    [InlineData("skill-703", "魔力過載", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack)]
    [InlineData("skill-704", "魔力吸收", SkillType.Passive, SkillRole.Support, SkillTiming.AfterMagicHit)]
    [InlineData("skill-705", "連擊", SkillType.Active, SkillRole.Attack, SkillTiming.BeforeAttack)]
    [InlineData("skill-706", "急影", SkillType.Passive, SkillRole.Support, SkillTiming.BeforeAttack)]
    [InlineData("skill-707", "祝福之曲", SkillType.Active, SkillRole.Support, SkillTiming.BeforeAttack)]
    [InlineData("skill-708", "迴響", SkillType.Passive, SkillRole.Support, SkillTiming.AfterNormalAttackHit)]
    public void New_skills_have_five_levels_and_the_learning_money(string skillId, string name, SkillType type, SkillRole role, SkillTiming timing)
    {
        var skill = Content.GetSkill(skillId);

        Assert.Equal((name, type, role, timing, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Null(skill.Prerequisite);
        Assert.Equal(LearningMoney, skill.Levels.Select(level => level.Money));
    }

    // 規格「戰士 skills」「盜賊 skills」：主動技能機率 100、SP 消耗、冷卻與出手
    [Theory]
    [InlineData("skill-701", 1, 8, 5, "PhysicalDamage Physical 140% ×1", "")]
    [InlineData("skill-701", 2, 9, 5, "PhysicalDamage Physical 148% ×1", "")]
    [InlineData("skill-701", 3, 10, 5, "PhysicalDamage Physical 156% ×1", "")]
    [InlineData("skill-701", 4, 11, 5, "PhysicalDamage Physical 164% ×1", "")]
    [InlineData("skill-701", 5, 12, 4, "PhysicalDamage Physical 175% ×1", "")]
    [InlineData("skill-705", 1, 6, 4, "PhysicalDamage Physical 70% ×2", "")]
    [InlineData("skill-705", 2, 7, 4, "PhysicalDamage Physical 75% ×2", "")]
    [InlineData("skill-705", 3, 8, 4, "PhysicalDamage Physical 80% ×2", "")]
    [InlineData("skill-705", 4, 9, 4, "PhysicalDamage Physical 85% ×2", "")]
    [InlineData("skill-705", 5, 10, 4, "PhysicalDamage Physical 95% ×2", "ResetCooldown AnyStrikeCritical")]
    public void Attack_skill_levels_follow_the_tables(string skillId, int number, int skillPoints, int cooldown, string strikes, string effects)
    {
        var level = Content.GetSkill(skillId).LevelAt(number);

        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((cooldown, strikes, effects), (level.Cooldown, Strikes(level), Effects(level)));
    }

    // 規格「術士 skills」的「魔力過載 by level」：機率 100、消耗目前 SP 10%（有上限）、一下 100% 魔法傷害、每消耗 1 SP 加傷害、沒有效果
    [Theory]
    [InlineData(1, 50, 5, "MagicDamage Magic 100% ×1 DamagePerSkillPointSpent 1.4")]
    [InlineData(2, 55, 5, "MagicDamage Magic 100% ×1 DamagePerSkillPointSpent 1.6")]
    [InlineData(3, 60, 5, "MagicDamage Magic 100% ×1 DamagePerSkillPointSpent 1.8")]
    [InlineData(4, 65, 5, "MagicDamage Magic 100% ×1 DamagePerSkillPointSpent 2")]
    [InlineData(5, 75, 4, "MagicDamage Magic 100% ×1 DamagePerSkillPointSpent 2.4")]
    public void Mana_overload_levels_follow_the_table(int number, int maximum, int cooldown, string strikes)
    {
        var level = Content.GetSkill("skill-703").LevelAt(number);

        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, 0) { PercentOfCurrent = 10, Maximum = maximum }], level.Costs);
        Assert.Equal((cooldown, strikes, ""), (level.Cooldown, Strikes(level), Effects(level)));
    }

    // 規格「戰士 skills」「術士 skills」「盜賊 skills」：常駐，沒有條件、消耗與冷卻
    [Theory]
    [InlineData("skill-702", 1, "DamageReduction Physical 3")]
    [InlineData("skill-702", 2, "DamageReduction Physical 4")]
    [InlineData("skill-702", 3, "DamageReduction Physical 5")]
    [InlineData("skill-702", 4, "DamageReduction Physical 6")]
    [InlineData("skill-702", 5, "DamageReduction Physical 8, DamageReduction Physical 8 below 30")]
    [InlineData("skill-706", 1, "Caster EvasionRating 3, Caster HitRating 3")]
    [InlineData("skill-706", 2, "Caster EvasionRating 4, Caster HitRating 4")]
    [InlineData("skill-706", 3, "Caster EvasionRating 5, Caster HitRating 5")]
    [InlineData("skill-706", 4, "Caster EvasionRating 6, Caster HitRating 6")]
    [InlineData("skill-706", 5, "Caster EvasionRating 8, Caster HitRating 8, Caster HitRate +20 Evaded")]
    [InlineData("skill-704", 1, "Restore SkillPoints 1% of damage")]
    [InlineData("skill-704", 2, "Restore SkillPoints 1.25% of damage")]
    [InlineData("skill-704", 3, "Restore SkillPoints 1.5% of damage")]
    [InlineData("skill-704", 4, "Restore SkillPoints 1.75% of damage")]
    [InlineData("skill-704", 5, "Restore SkillPoints 2% of damage critical ×2")]
    public void Always_on_skill_levels_follow_the_tables(string skillId, int number, string effects)
    {
        var level = Content.GetSkill(skillId).LevelAt(number);

        Assert.Equal((0, 0, 0, 0), (level.Conditions.Count, level.Costs.Count, level.Cooldown, level.Strikes.Count));
        Assert.Equal(effects, Effects(level));
    }

    // 規格「Tier-one jobs teach the new skills」的例子表：每個第一階職業只教這兩招
    [Theory]
    [InlineData("job-6", "skill-701", "skill-702")]
    [InlineData("job-7", "skill-703", "skill-704")]
    [InlineData("job-8", "skill-705", "skill-706")]
    [InlineData("job-9", "skill-707", "skill-708")]
    public void Tier_one_jobs_teach_only_the_new_skills(string jobId, string first, string second) =>
        Assert.Equal([first, second], Content.SkillsOf(jobId).Select(skill => skill.Id).Order());

    private static CombatantState Fighter(int healthPoints = 1000, int skillPoints = 100) =>
        new(healthPoints, MaxHealthPoints: 1000, skillPoints, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    // 力量 20 等於施放者的敏捷：物理暴擊率 20%，擲 0.5 不暴擊
    private static CombatantState Dummy() =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(10), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 20, Intelligence: 0);

    private static EquippedSkill Equip(string skillId, int level) => new(Content.GetSkill(skillId), level, Slot: 1);

    // 玩家的技能在哪幾回合發動
    private static List<int> RoundsUsed(BattleOutcome outcome, string skillId)
    {
        var rounds = new List<int>();
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Triggered: false } skill && skill.SkillId == skillId)
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    // 規格「重斬 at level 1」：扣 8 SP、取代普通攻擊打一下 140（對手沒有護甲）、接下來 5 次出手不能再選。擲骰一律 0.5：命中、不暴擊
    [Fact]
    public void Heavy_strike_at_level_one()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-701", 1)], new ScriptedRandom(0.5));

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.Caster == CombatSide.Player);
        Assert.Equal(92, cast.ManaPointsAfter);
        Assert.Equal(140, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
        Assert.Equal([1, 7], RoundsUsed(outcome, "skill-701").Take(2));
    }

    // 規格「鐵壁 at level 5 with low HP」：最大 HP 1000、299 HP 時受到的物理傷害 -16%
    [Fact]
    public void Iron_wall_at_level_five_with_low_health_points()
    {
        var caster = new SkillCaster(Fighter(healthPoints: 299), [Equip("skill-702", 5)]);

        Assert.Equal(0.84, caster.Current.PhysicalTaken, 10);
    }

    // 規格「連擊 at level 5 with a critical hit」：第 1 回合玩家先攻（0.1）、技能機率 0.1，第一下命中不暴擊、第二下暴擊 → 第 2 回合可以再選；
    // 都沒暴擊時照冷卻 4 等到第 6 回合
    [Theory]
    [InlineData(new[] { 0.1, 0.1, 0.1, 0.5, 0.5, 0.1, 0.1 }, 2)]
    [InlineData(new[] { 0.1, 0.1 }, 6)]
    public void Flurry_at_level_five_with_a_critical_hit(double[] rolls, int nextRound)
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-705", 5)], new ScriptedRandom(0.5, rolls));

        Assert.Equal([1, nextRound], RoundsUsed(outcome, "skill-705").Take(2));
    }

    // 規格「急影 at level 5 after an evasion」：迴避後自己命中率 +20 到下一次出手結束
    [Fact]
    public void Swift_shadow_at_level_five_after_an_evasion()
    {
        var caster = new SkillCaster(Fighter(), [Equip("skill-706", 5)]);
        Assert.Equal(0, caster.Current.HitRate);

        caster.Evaded();
        Assert.Equal(20, caster.Current.HitRate);

        caster.EndAttack();
        Assert.Equal(0, caster.Current.HitRate);
    }

    // 魔法傷害 magic～magic 的術士，SP 上限 1000。智力 10 對木樁精神 10：魔法暴擊率 20%
    private static CombatantState Sorcerer(int skillPoints, int magic) =>
        new(1000, MaxHealthPoints: 1000, skillPoints, MaxManaPoints: 1000, PhysicalDamage: null, MagicDamage: Damage.Fixed(magic), PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10);

    // 規格「魔力過載 at level 1 with 430 SP」：扣 43 SP，這一下 200 × (1 + 43 × 1.4 ÷ 100) = 320.4 → 320（對手沒有魔法護甲）
    [Fact]
    public void Mana_overload_at_level_one_with_430_skill_points()
    {
        var outcome = WogBattle.Run(Sorcerer(430, magic: 200), Dummy(), [Equip("skill-703", 1)], new ScriptedRandom(0.5));

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.Caster == CombatSide.Player);
        Assert.Equal((43, 387), (cast.ManaPointsCost, cast.ManaPointsAfter));
        Assert.Equal(320, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
    }

    // 規格「魔力吸收 at level 5 on a critical hit」：少 100 SP，魔法命中 400 且暴擊 → 回 16 SP。
    // 魔法 308 的必定暴擊（×1.3）打出 400；必定暴擊的一下來自測試自己的攻擊技能
    [Fact]
    public void Mana_absorption_at_level_five_on_a_critical_hit()
    {
        var bolt = new EquippedSkill(new SkillDefinition("bolt", "魔彈", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Magic, null)
                {
                    Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)],
                }],
            }]) { Role = SkillRole.Attack }, 1, Slot: 1);

        var outcome = WogBattle.Run(Sorcerer(900, magic: 308), Dummy(), [bolt, new EquippedSkill(Content.GetSkill("skill-704"), 5, Slot: 2)], new ScriptedRandom(0.5));

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        var absorb = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "skill-704");
        Assert.Equal((400, true, 16), (hit.Damage, hit.Parts[0].Critical, absorb.ManaPointsGain));
    }

    // 規格「樂手 skills」祝福之曲的表：HP 低於 80% 才發動、SP 消耗、冷卻 7、每回合回復 HP 精神 × 倍率
    [Theory]
    [InlineData(1, 15, "RestoreOverTime HitPoints Spirit×1.5 3 rounds to Ally")]
    [InlineData(2, 17, "RestoreOverTime HitPoints Spirit×1.75 3 rounds to Ally")]
    [InlineData(3, 19, "RestoreOverTime HitPoints Spirit×2 3 rounds to Ally")]
    [InlineData(4, 21, "RestoreOverTime HitPoints Spirit×2.25 3 rounds to Ally")]
    [InlineData(5, 24, "RestoreOverTime HitPoints Spirit×2.5 4 rounds to Ally")]
    public void Blessing_levels_follow_the_table(int number, int skillPoints, string effects)
    {
        var level = Content.GetSkill("skill-707").LevelAt(number);

        Assert.Equal([new SkillCondition(SkillConditionKind.AllyHitPointsBelow, 80)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((7, 0), (level.Cooldown, level.Strikes.Count));
        Assert.Equal(effects, Effects(level));
    }

    // 規格「樂手 skills」迴響的表：沒有條件、消耗與效果，一筆普通攻擊來源的出手；Lv 5 命中後暈眩
    [Theory]
    [InlineData(1, "NormalAttack  20% ×1")]
    [InlineData(2, "NormalAttack  22% ×1")]
    [InlineData(3, "NormalAttack  24% ×1")]
    [InlineData(4, "NormalAttack  26% ×1")]
    [InlineData(5, "NormalAttack  30% ×1 onHit Stun 50% 1 round")]
    public void Echo_levels_follow_the_table(int number, string strikes)
    {
        var level = Content.GetSkill("skill-708").LevelAt(number);

        Assert.Equal((0, 0, 0, 0), (level.Conditions.Count, level.Costs.Count, level.Effects.Count, level.Cooldown));
        Assert.Equal(strikes, Strikes(level));
    }

    // 精神 100、SP 100 的樂手（物理傷害 100）
    private static CombatantState Musician(int healthPoints) =>
        new(healthPoints, MaxHealthPoints: 1000, ManaPoints: 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 100, Element: 0, Strength: 100, Intelligence: 0);

    // 玩家每回合開頭的持續回復：(回合, 回復量)
    private static List<(int Round, int Heal)> LastingHeals(BattleOutcome outcome, string skillId)
    {
        var heals = new List<(int, int)>();
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Lasting: true } skill && skill.SkillId == skillId)
            {
                heals.Add((round, skill.Heal));
            }
        }

        return heals;
    }

    // 規格「祝福之曲 at level 1」：精神 100、1000 HP 的樂手第 1 回合被打掉 350（850 → 500）、第 2 回合發動，
    // 第 3、4、5 回合開頭各回 150，第 6 回合沒有。擲骰：第 1 回合怪物先攻、打中不暴擊，之後一律 0.99（雙方都落空）
    [Fact]
    public void Blessing_at_level_one()
    {
        var hitter = Dummy() with { PhysicalDamage = Damage.Fixed(350) };

        var outcome = WogBattle.Run(Musician(850), hitter, [Equip("skill-707", 1)], new ScriptedRandom(0.99, 0.99, 0.5, 0.5));

        Assert.Equal([2], RoundsUsed(outcome, "skill-707").Take(1));
        Assert.Equal([(3, 150), (4, 150), (5, 150)], LastingHeals(outcome, "skill-707").Where(heal => heal.Round <= 6));
    }

    // 規格「祝福之曲 restores the pet when the pet is lower」：寵物每場滿血開打，第 1 回合登場、有動，怪物打牠 300 → 700／1000；
    // 第 2 回合（寵物 70%、樂手 1000／1000）發動，第 3、4、5 回合開頭各回寵物 150，樂手沒被回復。擲骰一律 0.5：都打中、不暴擊，寵物 70% 以下照擲
    [Fact]
    public void Blessing_restores_the_pet_when_the_pet_is_lower()
    {
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, 100, 100, Damage.Fixed(1), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 0),
            [], EntryPercent: 100);
        var hitter = Dummy() with { PhysicalDamage = Damage.Fixed(300) };

        var outcome = WogBattle.Run(Musician(1000), hitter, [Equip("skill-707", 1)], null, new ScriptedRandom(0.5), pet);

        Assert.Equal([2], RoundsUsed(outcome, "skill-707").Take(1));
        Assert.Empty(LastingHeals(outcome, "skill-707"));
        var petTicks = new List<(int Round, int Heal)>();
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Pet, Lasting: true, SkillId: "skill-707" } tick)
            {
                petTicks.Add((round, tick.Heal));
            }
        }

        Assert.Equal([(3, 150), (4, 150), (5, 150)], petTicks.Where(tick => tick.Round <= 6));
    }

    // 規格「祝福之曲 is not used at high HP」：HP 80% 以上不發動、不扣 SP（擲骰一律 0.99：雙方都落空，HP 不變）
    [Theory]
    [InlineData(800)]
    [InlineData(1000)]
    public void Blessing_is_not_used_at_high_health_points(int healthPoints)
    {
        var outcome = WogBattle.Run(Musician(healthPoints), Dummy(), [Equip("skill-707", 1)], new ScriptedRandom(0.99));

        Assert.Empty(RoundsUsed(outcome, "skill-707"));
        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), skill => skill.Caster == CombatSide.Player && skill.ManaPointsCost > 0);
    }

    // 規格「迴響 at level 1」：普通攻擊打中 100 後，記一筆 FollowUp 技能事件，再以普通攻擊的 20% 打一下 20。擲骰一律 0.5
    [Fact]
    public void Echo_at_level_one()
    {
        var outcome = WogBattle.Run(Musician(1000), Dummy(), [Equip("skill-708", 1)], new ScriptedRandom(0.5));

        var action = outcome.Events.SkipWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Player }).Take(3).ToList();
        Assert.Equal(100, Assert.IsType<AttackEvent>(action[0]).Damage);
        var echo = Assert.IsType<SkillEvent>(action[1]);
        Assert.Equal(("skill-708", (SkillTriggerKind?)SkillTriggerKind.FollowUp), (echo.SkillId, echo.TriggerKind));
        Assert.Equal((CombatSide.Player, 20), (Assert.IsType<AttackEvent>(action[2]).Attacker, ((AttackEvent)action[2]).Damage));
    }

    // 只有一階四個職業與二階的劍士、騎士、魔導師、祈禱師、刺客、格鬥家、吟遊詩人、馴獸師、元素劍士、咒術師有關聯
    [Fact]
    public void Only_these_jobs_teach_skills() =>
        Assert.Equal(
            ["job-10", "job-11", "job-12", "job-13", "job-14", "job-15", "job-16", "job-17", "job-18", "job-19", "job-6", "job-7", "job-8", "job-9"],
            Content.AllJobs.Where(job => Content.SkillsOf(job.Id).Count > 0).Select(job => job.Id).Order());

    // 規格「Skills of the original game stay usable」：一階四個職業原本教的 16 招還在，名稱與等級數不變
    [Theory]
    [InlineData("skill-1", "爆氣", 10)]
    [InlineData("skill-61", "防禦心得", 5)]
    [InlineData("skill-71", "破滅一擊", 6)]
    [InlineData("skill-77", "嗜血", 5)]
    [InlineData("skill-11", "魔力增幅", 10)]
    [InlineData("skill-66", "魔力盾", 5)]
    [InlineData("skill-82", "治癒術", 6)]
    [InlineData("skill-21", "連擊", 10)]
    [InlineData("skill-31", "急影", 10)]
    [InlineData("skill-88", "要害狙擊", 7)]
    [InlineData("skill-95", "煙遁", 5)]
    [InlineData("skill-41", "硬甲之樂", 10)]
    [InlineData("skill-51", "魔甲之樂", 10)]
    [InlineData("skill-100", "靡靡之音", 7)]
    [InlineData("skill-107", "暗月之曲", 6)]
    [InlineData("skill-113", "祝福之曲", 6)]
    public void Skills_of_the_original_game_stay(string skillId, string name, int maxLevel)
    {
        var skill = Content.GetSkill(skillId);

        Assert.Equal((name, maxLevel), (skill.Name, skill.MaxLevel));
        Assert.Equal(maxLevel, skill.Levels.Count);
    }

    // 規格「A learned skill of the original game still works」：學過 skill-21 連擊 Lv 3 的盜賊裝上後照 Lv 3 發動（擲骰一律 0：機率成立）
    [Fact]
    public void A_learned_skill_of_the_original_game_still_works()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-21", 3)], new ScriptedRandom(0.0));

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.Caster == CombatSide.Player && skill.SkillId == "skill-21");
        Assert.Equal(3, cast.Level);
    }

    // 規格「Mastery skills of the tier-one jobs」：四招奧義各 1 級、學習金額 0，舊效果全部拿掉
    [Theory]
    [InlineData("skill-601", "不屈", SkillType.Passive, "", "", 0, "Endure 1")]
    [InlineData("skill-602", "魔力奔流", SkillType.Active, "Chance 100", "", 10, "FreeSkillPoints 3 rounds")]
    [InlineData("skill-603", "先機", SkillType.Passive, "", "", 0, "ActsFirstEffect")]
    [InlineData("skill-604", "合奏", SkillType.Passive, "", "", 0, "BuffAmplify 10")]
    public void Mastery_skills_follow_the_spec(string skillId, string name, SkillType type, string conditions, string costs, int cooldown, string effects)
    {
        var skill = Content.GetSkill(skillId);
        var level = Assert.Single(skill.Levels);

        Assert.Equal((name, type, SkillRole.Support, SkillTiming.BeforeAttack), (skill.Name, skill.Type, skill.Role, skill.Timing));
        Assert.Equal((1, 0L, cooldown), (level.Level, level.Money, level.Cooldown));
        Assert.Equal(conditions, string.Join(", ", level.Conditions.Select(condition => $"{condition.Kind} {condition.Percent}")));
        Assert.Equal(costs, string.Join(", ", level.Costs.Select(cost => cost.Kind.ToString())));
        Assert.Equal(effects, Effects(level));
        Assert.Empty(level.Strikes);
    }

    // 規格「不屈 saves the 戰士 once」：50 HP 的角色被打 300 → 剩 1，同一場再被打 300 → 0。
    // 擲骰一律 0.5：怪物先攻、打中不暴擊
    [Fact]
    public void Unyielding_saves_the_warrior_once()
    {
        var hitter = Dummy() with { PhysicalDamage = Damage.Fixed(300) };

        var outcome = WogBattle.Run(Fighter(healthPoints: 50), hitter, [Equip("skill-601", 1)], new ScriptedRandom(0.5));

        Assert.Equal([1, 0], outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Select(attack => attack.TargetHealthPointsAfter));
    }

    // 規格「魔力奔流 makes skills free」：第 1 回合魔力奔流發動，怪物先攻把角色打暈、這回合不出手；
    // 第 2 回合重斬發動、花 0 SP。擲骰一律 0.5：怪物先攻、打中不暴擊
    [Fact]
    public void Mana_flow_makes_skills_free()
    {
        var stun = new EquippedSkill(new SkillDefinition("stun", "暈擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(100, Rounds: 0)])]), 1, 1);

        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-701", 1), new EquippedSkill(Content.GetSkill("skill-602"), 1, Slot: 2)], null,
            new ScriptedRandom(0.5), null, monsterSkills: [stun]);

        Assert.Equal([1], RoundsUsed(outcome, "skill-602").Take(1));
        Assert.Equal([2], RoundsUsed(outcome, "skill-701").Take(1));
        Assert.Equal(0, outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "skill-701").ManaPointsCost);
    }

    // 規格「先機 acts first」：敏捷 20 對 500、怪物沒有必定先手，每回合都是角色先攻（擲骰一律 0.99：雙方都落空，打滿 40 回合）
    [Fact]
    public void Initiative_acts_first()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy() with { Agility = 500 }, [Equip("skill-603", 1)], new ScriptedRandom(0.99));

        var firstAttackers = outcome.Events.OfType<RoundEvent>()
            .Select(round => outcome.Events.SkipWhile(battleEvent => battleEvent != round).OfType<AttackEvent>().First().Attacker)
            .ToList();
        Assert.Equal(WogBattle.MaxRounds, firstAttackers.Count);
        Assert.All(firstAttackers, side => Assert.Equal(CombatSide.Player, side));
    }

    // 規格「合奏 strengthens 祝福之曲」：同「祝福之曲 at level 1」的戰鬥再裝上合奏，每回合回 165（150 × 1.1）
    [Fact]
    public void Ensemble_strengthens_the_blessing()
    {
        var hitter = Dummy() with { PhysicalDamage = Damage.Fixed(350) };

        var outcome = WogBattle.Run(Musician(850), hitter, [Equip("skill-707", 1), new EquippedSkill(Content.GetSkill("skill-604"), 1, Slot: 2)],
            new ScriptedRandom(0.99, 0.99, 0.5, 0.5));

        Assert.Equal([(3, 165), (4, 165), (5, 165)], LastingHeals(outcome, "skill-707").Where(heal => heal.Round <= 6));
    }

    // 缺陷：常駐的迴響追加出手後不算發動中的輔助技能，合奏只放大祝福之曲一招（150 × 1.1 = 165，不是 150 × 1.2 = 180）。
    // 擲骰一律 0.5：雙方每回合都打中，樂手第 1 回合普通攻擊打中就觸發迴響，之後祝福之曲每回合開頭的回復仍是 165
    [Fact]
    public void Ensemble_does_not_count_the_always_on_echo()
    {
        var hitter = Dummy() with { PhysicalDamage = Damage.Fixed(150) };
        EquippedSkill[] skills =
        [
            Equip("skill-707", 1),
            new EquippedSkill(Content.GetSkill("skill-708"), 1, Slot: 4),
            new EquippedSkill(Content.GetSkill("skill-604"), 1, Slot: 5),
        ];

        var outcome = WogBattle.Run(Musician(850), hitter, skills, new ScriptedRandom(0.5));

        var heals = LastingHeals(outcome, "skill-707");
        Assert.NotEmpty(heals);
        var firstHeal = outcome.Events.First(battleEvent => battleEvent is SkillEvent { Lasting: true, SkillId: "skill-707" });
        Assert.Contains(outcome.Events.TakeWhile(battleEvent => battleEvent != firstHeal),
            battleEvent => battleEvent is SkillEvent { SkillId: "skill-708", TriggerKind: SkillTriggerKind.FollowUp });
        Assert.All(heals, heal => Assert.Equal(165, heal.Heal));
    }
}
