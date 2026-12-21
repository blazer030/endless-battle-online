using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The hexer parts beside the priest, bard, mage, fighter and elemental swordsman parts」。
// 雙方命中 100、迴避 0、暴擊值 0、暴擊抵抗 100（不暴擊）、異常狀態抵抗 0（抵抗率 0）；主角先攻（常駐必定先手）、亂數 0.5。
// 疊層的持續傷害一層＝力量 × 1（力量 20 → 一層 20）、4 回合
public class HexerPartsBesideOthersTests
{
    private static BattleRatings Ratings(int magicCritical = 0, int magicCriticalResistance = 100) => new(Hit: 100, Evasion: 0, PhysicalCritical: 0, MagicCritical: magicCritical,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: magicCriticalResistance, MagicResistance: 0, StatusResistance: 0);

    // 魔法暴擊值 100 對上魔法暴擊抵抗 0 → 持續傷害的暴擊一定擲中；抵抗 100 對上暴擊值 0 → 不暴擊
    private static CombatantState Fighter(int physical = 100, int strength = 20, int skillPoints = 100, int magicCritical = 0, int magicCriticalResistance = 100,
        int hp = 100_000) =>
        new(hp, hp, skillPoints, 100, Damage.Fixed(physical), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: strength, Intelligence: 20) { EntryRatings = Ratings(magicCritical, magicCriticalResistance), MagicCriticalDamage = 200 };

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static readonly EquippedSkill Initiative = AlwaysOn("initiative", 8, new ActsFirstEffect());

    private static readonly SkillCondition[] ChanceAlways = [new SkillCondition(SkillConditionKind.Chance, 100)];

    private static EquippedSkill Support(string id, int slot, SkillTiming timing, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, timing, "", [new SkillLevel(1, 0, cooldown, ChanceAlways, [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static DamageOverTimeEffect Layered(int perApplication, int maximum = 10) =>
        new([new SkillScaling(SkillScalingBasis.Strength, 1)], 4) { Layers = new DamageOverTimeLayers(perApplication, maximum) };

    // 照物理傷害 percent% 打一下、打中時疊層的攻擊技能；delay 有值時出手延後；adjustStrike 再調整那一筆出手
    private static EquippedSkill Poisoner(string id, int slot, int perApplication, int cooldown = 40, int? delay = null,
        SkillTiming timing = SkillTiming.BeforeAttack, double percent = 100, int skillPoints = 0, int maximum = 10, Func<SkillStrike, SkillStrike>? adjustStrike = null)
    {
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, percent, 1, DamageType.Physical, JudgedAs: null) { OnHit = [Layered(perApplication, maximum)] };
        return new(new SkillDefinition(id, id, SkillType.Active, timing, "",
            [new SkillLevel(1, 0, cooldown, ChanceAlways, skillPoints > 0 ? [new SkillCost(SkillCostKind.SkillPoints, skillPoints)] : [], [])
            {
                Strikes = [adjustStrike is null ? strike : adjustStrike(strike)],
                StrikeDelayRounds = delay,
            }]) { Role = SkillRole.Attack }, 1, slot);
    }

    // HP 低於 below% 時發動、冷卻 40 的解除減益
    private static EquippedSkill Cleanser(int slot, int below, int count = 1) =>
        new(new SkillDefinition("cleanse", "cleanse", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.HitPointsBelow, below)], [], [new CleanseEffect(count)])]) { Role = SkillRole.Support }, 1, slot);

    // 機率 chance、冷卻 0 的輔助技能：自己的物理傷害 +1%、1 回合
    private static EquippedSkill Rolled(string id, int slot, int chance = 100) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, chance)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 1, Amount: null, Scaling: null, Rounds: 1)])]) { Role = SkillRole.Support }, 1, slot);

    // 這個技能（不含持續效果的結算與觸發）在哪幾回合發動
    private static List<int> CastRounds(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        var rounds = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent start)
            {
                round = start.Round;
            }
            else if (battleEvent is SkillEvent { Lasting: false, Triggered: false } cast && cast.SkillId == skillId)
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    // 這個技能的持續傷害在哪幾回合跳
    private static List<int> TickRounds(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        var rounds = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent start)
            {
                round = start.Round;
            }
            else if (battleEvent is SkillEvent { Lasting: true } tick && tick.SkillId == skillId && tick.Damage > 0)
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    private static List<(int Round, CombatSide Caster, string SkillId, int Damage, int? Layers)> Ticks(BattleOutcome outcome)
    {
        var round = 0;
        var ticks = new List<(int, CombatSide, string, int, int?)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent start)
            {
                round = start.Round;
            }
            else if (battleEvent is SkillEvent { Lasting: true, TrueDamage: true } tick)
            {
                ticks.Add((round, tick.Caster, tick.SkillId, tick.Damage, tick.Layers));
            }
        }

        return ticks;
    }

    // 規格「A cleanse ends a layered poison whole」：怪物第 1 回合疊 3 層（每層 20）、冷卻 2、SP 20 每次 10（只在第 1、4 回合施放），每一下 100。
    // 主角 HP 2000，解除減益在 HP 低於 85% 時發動：第 1 回合後 1900、第 2 回合 1840（92%）→ 1740、第 3 回合開頭跳完 1680（84%）→ 發動。
    // 那時毒剩 2 回合（第 4、5 回合），解掉之後第 4 回合不跳；第 4 回合怪物再疊，從 0 層起算 → 3 層、第 5～8 回合（沒解掉的話是 6 層）
    [Fact]
    public void A_cleanse_ends_a_layered_poison_whole()
    {
        var cleanse = new EquippedSkill(new SkillDefinition("cleanse", "cleanse", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.HitPointsBelow, 85)], [], [new CleanseEffect(1)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Fighter(physical: 1, hp: 2000), Fighter() with { ManaPoints = 20, MaxManaPoints = 20 }, [Initiative, cleanse],
            null, new ScriptedRandom(0.5), null, monsterSkills: [Poisoner("monster-poison", 1, perApplication: 3, cooldown: 2, skillPoints: 10)]);

        Assert.Contains(outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 3 }).TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 4 }),
            battleEvent => battleEvent is SkillEvent { SkillId: "cleanse" });

        Assert.Equal([(2, 3), (3, 3), (5, 3), (6, 3), (7, 3), (8, 3)],
            Ticks(outcome).Where(tick => tick.Caster == CombatSide.Monster).Select(tick => (tick.Round, tick.Layers!.Value)));
    }

    // 規格「A delayed strike applies its layers at the landing」：第 1 回合發動、延後 2 回合，第 3 回合落下時才疊；第 2、3 回合不跳，第 4～7 回合各跳 20
    [Fact]
    public void A_delayed_strike_applies_its_layers_at_the_landing()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1), Fighter(physical: 0), [Initiative, Poisoner("poison", 1, perApplication: 1, delay: 2)], new ScriptedRandom(0.5));

        Assert.Equal([(4, 20), (5, 20), (6, 20), (7, 20)], Ticks(outcome).Select(tick => (tick.Round, tick.Damage)));
    }

    // 規格「A landing in the round of the last tick adds to the layers」：冷卻 3、延後 2 回合、每次 2 層、最多 5 層，第 1、5 回合發動、第 3、7 回合落下。
    // 第一次落下的最後一跳在第 7 回合開頭；第 7 回合的落下在最後一跳之後、倒數之前，加在原本的 2 層上並重新計算回合 → 第 8～11 回合各跳 4 層
    [Fact]
    public void A_landing_in_the_round_of_the_last_tick_adds_to_the_layers()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1), Fighter(physical: 0), [Initiative, Poisoner("poison", 1, perApplication: 2, cooldown: 3, delay: 2, maximum: 5)],
            new ScriptedRandom(0.5));

        var round = 0;
        var casts = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent start)
            {
                round = start.Round;
            }
            else if (battleEvent is SkillEvent { SkillId: "poison", Lasting: false, Triggered: false })
            {
                casts.Add(round);
            }
        }

        Assert.Equal([1, 5], casts.Where(castRound => castRound <= 8));
        Assert.Equal([(4, 2), (5, 2), (6, 2), (7, 2), (8, 4), (9, 4), (10, 4), (11, 4)],
            Ticks(outcome).Where(tick => tick.Round <= 11).Select(tick => (tick.Round, tick.Layers!.Value)));
    }

    // 規格「A follow-up strike applies layers」：普通攻擊打中後的攻擊技能（冷卻 0）每回合追加一下、各疊 1 層：第 2 回合 1 層、第 3 回合 2 層
    [Fact]
    public void A_follow_up_strike_applies_layers()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1), Fighter(physical: 0),
            [Initiative, Poisoner("follow-up", 1, perApplication: 1, cooldown: 0, timing: SkillTiming.AfterNormalAttackHit, percent: 50)], new ScriptedRandom(0.5));

        Assert.Equal([(2, 20, 1), (3, 40, 2)], Ticks(outcome).Take(2).Select(tick => (tick.Round, tick.Damage, tick.Layers!.Value)));
    }

    // 規格「A tick is split into skill points and keeps its critical」：怪物疊 2 層（40），強化持續傷害的暴擊（主角魔法暴擊抵抗 0 → 必暴、暴擊傷害 200%）→ 一跳 80；
    // 主角的受到傷害 50% 改扣 SP（10 回合）→ HP 掉 40、SP 掉 40，事件帶 critical 與層數
    [Fact]
    public void A_tick_is_split_into_skill_points_and_keeps_its_critical()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1, magicCriticalResistance: 0), Fighter(physical: 0, magicCritical: 100),
            [Initiative, Support("mana-shield", 1, SkillTiming.BeforeAttack, cooldown: 40, new DamageToSkillPointsEffect(50, Rounds: 10))], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Poisoner("monster-poison", 1, perApplication: 2), AlwaysOn("monster-boost", 2, new DamageOverTimeBoostEffect(null, Critical: true))]);

        var tick = outcome.Events.OfType<SkillEvent>().First(skillEvent => skillEvent is { Lasting: true, Caster: CombatSide.Monster });
        Assert.Equal((40, 40, true, (int?)2), (tick.Damage, tick.OpponentManaPointsLoss, tick.Critical, tick.Layers));
    }

    // 規格「The next hit and the hit triggers do not see a tick」：主角第 1 回合打中後才發動下一擊（必定暴擊），第 2 回合開頭自己的毒跳一下，
    // 再出手吃下一擊。暴擊擲在怪物的魔法暴擊抵抗上：0 時這一跳暴擊、100 時不暴擊（下一擊不讓它暴擊）。
    // 斬殺（暴擊後、門檻 100%）不看那一跳，是第 2 回合的出手暴擊之後才發生
    [Theory]
    [InlineData(0, true)]
    [InlineData(100, false)]
    public void The_next_hit_and_the_hit_triggers_do_not_see_a_tick(int monsterMagicCriticalResistance, bool tickCritical)
    {
        EquippedSkill[] skills =
        [
            Initiative, Poisoner("poison", 1, perApplication: 1),
            Support("focus", 2, SkillTiming.AfterHit, cooldown: 40, new NextHitEffect(null, AlwaysCritical: true)),
            AlwaysOn("boost", 3, new DamageOverTimeBoostEffect(null, Critical: true)),
            AlwaysOn("assassinate", 4, new ExecuteEffect(100) { Trigger = SkillEffectTrigger.CriticalHit }),
        ];

        var outcome = WogBattle.Run(Fighter(physical: 1, magicCritical: 100), Fighter(physical: 0, magicCriticalResistance: monsterMagicCriticalResistance), skills, new ScriptedRandom(0.5));

        var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var tick = secondRound.OfType<SkillEvent>().First(skillEvent => skillEvent.Lasting);
        var attack = secondRound.OfType<AttackEvent>().First(attackEvent => attackEvent.Attacker == CombatSide.Player);
        var executed = secondRound.OfType<SkillEvent>().First(skillEvent => skillEvent.TriggerKind == SkillTriggerKind.Executed);
        Assert.Equal(tickCritical, tick.Critical);
        Assert.True(attack.Parts.First().Critical);
        Assert.True(secondRound.IndexOf(executed) > secondRound.IndexOf(attack));
    }

    // 規格「Amplifying and the boost」的例表：增益放大 10% 旁邊，輔助技能給自己的發動機率 +20% 算增益、算成 +22%；常駐的強化持續傷害 15% 不算、仍是 15%
    [Theory]
    [InlineData("support raise", 1.22, 0)]
    [InlineData("always-on boost", 1, 15)]
    public void Amplifying_and_the_boost(string row, double activationChance, double damageOverTimePercent)
    {
        var effect = row == "support raise"
            ? Support("raise", 1, SkillTiming.BeforeAttack, cooldown: 40, new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 3))
            : AlwaysOn("boost", 1, new DamageOverTimeBoostEffect(15, Critical: false));
        var caster = new SkillCaster(Fighter(), [effect, AlwaysOn("amplify", 2, new BuffAmplifyEffect(10))]);
        caster.ExpireAtRoundStart();
        caster.CastBeforeAttack(100_000, 100, new ScriptedRandom(0.0));

        Assert.Equal((activationChance, damageOverTimePercent), (Math.Round(caster.Current.SkillActivationChance, 6), Math.Round(caster.Current.DamageOverTimePercent, 6)));
    }

    // 規格「Only the chance condition is scaled」的例表：自己 −50% 時，只有 SP 低於 50 的技能（SP 40%）不擲就發動；
    // 另有機率 100 的擲 50 發動、51 不發動
    [Theory]
    [InlineData(false, 51, true, 0)]
    [InlineData(true, 50, true, 1)]
    [InlineData(true, 51, false, 1)]
    public void Only_the_chance_condition_is_scaled(bool withChance, int roll, bool activates, int consumed)
    {
        SkillCondition[] conditions = withChance
            ? [new SkillCondition(SkillConditionKind.Chance, 100), new SkillCondition(SkillConditionKind.SkillPointsBelow, 50)]
            : [new SkillCondition(SkillConditionKind.SkillPointsBelow, 50)];
        var rolled = new EquippedSkill(new SkillDefinition("low", "low", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, conditions, [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, 1)])]) { Role = SkillRole.Support }, 1, 1);
        var caster = new SkillCaster(Fighter(skillPoints: 40), [rolled, AlwaysOn("lowered", 2, new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, -50, null, null, 0))]);
        caster.ExpireAtRoundStart();
        var random = new ScriptedRandom((roll - 0.5) / 100);

        var casts = caster.CastBeforeAttack(100_000, 40, random);

        Assert.Equal((activates, consumed), (casts.Any(cast => cast.Equipped.Skill.Id == "low"), random.Consumed));
    }

    // 層數是每招、每個對象各算：一次出手只放一招攻擊技能，第 1 回合放 one（1 層）、第 2 回合放 two（2 層），第 3 回合在同一個怪物身上各跳各的層數
    [Fact]
    public void Two_layered_poisons_on_one_target_keep_their_own_layers()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1), Fighter(physical: 0),
            [Initiative, Poisoner("one", 1, perApplication: 1), Poisoner("two", 2, perApplication: 2)], new ScriptedRandom(0.5));

        Assert.Equal([("one", 20, 1), ("two", 40, 2)], Ticks(outcome).Where(tick => tick.Round == 3).Select(tick => (tick.SkillId, tick.Damage, tick.Layers!.Value)));
    }

    // 安可（CastAmplify）放大輔助技能給自己的發動機率加成：+20% 擲中 10% → +22%
    [Fact]
    public void Cast_amplify_raises_the_casters_own_activation_chance()
    {
        var caster = new SkillCaster(Fighter(), [
            Support("raise", 1, SkillTiming.BeforeAttack, cooldown: 40, new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 3)),
            AlwaysOn("encore", 2, new CastAmplifyEffect(100, 10)),
        ]);
        caster.ExpireAtRoundStart();
        caster.CastBeforeAttack(100_000, 100, new ScriptedRandom(0.0));

        Assert.Equal(1.22, Math.Round(caster.Current.SkillActivationChance, 6));
    }

    // 規格「A cleanse ends a layered poison whole」的最後一句：對手的技能發動機率 −50 是減益，解得掉。
    // 怪物第 1 回合讓主角 −50（10 回合）；主角機率 100 的技能擲骰一律 55：第 1 回合還沒被降、發動，第 2 回合只剩 50、不發動；
    // 主角 HP 1000、每回合被打 100，第 3 回合（80%）低於 85% 時解除減益（欄位在前）先發動，同一回合稍後擲的技能回到 100、發動
    [Fact]
    public void A_cleansed_skill_chance_mark_stops_lowering_the_chance()
    {
        var mark = Support("mark", 1, SkillTiming.BeforeAttack, cooldown: 40, new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -50, null, null, 10));

        var outcome = WogBattle.Run(Fighter(physical: 1, hp: 1000), Fighter(), [Initiative, Cleanser(1, below: 85), Rolled("rolled", 2)], null, new ScriptedRandom(0.55), null,
            monsterSkills: [mark]);

        Assert.Equal([1], CastRounds(outcome, "mark"));
        Assert.Equal([3], CastRounds(outcome, "cleanse"));
        Assert.Equal([1, 3, 4, 5], CastRounds(outcome, "rolled").Where(round => round <= 5));
    }

    // 規格「Cleanse」的那一點：疊層的持續傷害是一個持續傷害，照剩下的回合排順序（同一種先解剩得多的）。
    // 怪物第 1 回合疊 1 層（4 回合，第 2 回合跳過後剩 3 回合），同時另一招放普通的持續傷害（plainRounds 回合，第 2 回合剩 plainRounds − 1）。
    // 主角第 2 回合（HP 不滿）解掉一個：剩得多的那個從第 3 回合起不再跳，另一個第 3 回合照跳
    [Theory]
    [InlineData(3, "monster-poison", "monster-plain")]
    [InlineData(5, "monster-plain", "monster-poison")]
    public void A_cleanse_orders_a_layered_poison_by_its_rounds_left(int plainRounds, string ended, string kept)
    {
        var plain = Support("monster-plain", 2, SkillTiming.BeforeAttack, cooldown: 40, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], plainRounds));

        var outcome = WogBattle.Run(Fighter(physical: 1, hp: 2000), Fighter(), [Initiative, Cleanser(1, below: 100)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Poisoner("monster-poison", 1, perApplication: 1), plain]);

        Assert.Equal([2], CastRounds(outcome, "cleanse"));
        Assert.Equal([2], TickRounds(outcome, ended));
        Assert.Contains(3, TickRounds(outcome, kept));
    }

    // 規格「Follow-up strikes and entries with countsAsNormalAttack」：視為普通攻擊的一筆打中時照樣疊層，第 2 回合跳 1 層 20
    [Fact]
    public void An_entry_counted_as_a_normal_attack_applies_layers()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1), Fighter(physical: 0),
            [Initiative, Poisoner("poison", 1, perApplication: 1, adjustStrike: strike => strike with { CountsAsNormalAttack = true })], new ScriptedRandom(0.5));

        Assert.Equal((2, 20, 1), Ticks(outcome).Select(tick => (tick.Round, tick.Damage, tick.Layers!.Value)).First());
    }

    // 規格「DamageToSkillPoints, DamageCap, Endure and Rescue」：怪物疊 2 層（40）、強化持續傷害的暴擊（必暴、200%）→ 第 2 回合開頭一跳 80。
    // 主角 HP 50、第 1 回合被打 1 剩 49：致命的那一跳以 1 HP 撐住，撐住的事件緊接在那一跳之後（沒暴擊的 40 不致命）
    [Fact]
    public void A_critical_layered_tick_is_endured()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1, hp: 50, magicCriticalResistance: 0), Fighter(physical: 1, magicCritical: 100),
            [Initiative, AlwaysOn("guts", 1, new EndureEffect(1))], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Poisoner("monster-poison", 1, perApplication: 2), AlwaysOn("monster-boost", 2, new DamageOverTimeBoostEffect(null, Critical: true))]);

        var events = outcome.Events.ToList();
        var index = events.FindIndex(battleEvent => battleEvent is SkillEvent { Lasting: true, Caster: CombatSide.Monster });
        var tick = (SkillEvent)events[index];
        Assert.Equal((80, true, (int?)2, (int?)1), (tick.Damage, tick.Critical, tick.Layers, tick.OpponentHealthPointsAfter));
        Assert.Equal(SkillTriggerKind.Endured, Assert.IsType<SkillEvent>(events[index + 1]).TriggerKind);
    }

    // 同上的一跳 80 落在 HP 300／1000 的主角身上（第 1 回合被打 1 剩 299）：跳到 219 低於 25%，緊接著回復最大 HP 的 40%（400）；沒暴擊的 40 剩 259、不回復
    [Fact]
    public void A_critical_layered_tick_triggers_a_rescue()
    {
        var outcome = WogBattle.Run(Fighter(physical: 1, hp: 1000, magicCriticalResistance: 0) with { HealthPoints = 300 }, Fighter(physical: 1, magicCritical: 100),
            [Initiative, AlwaysOn("prayer", 1, new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1))], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Poisoner("monster-poison", 1, perApplication: 2), AlwaysOn("monster-boost", 2, new DamageOverTimeBoostEffect(null, Critical: true))]);

        var events = outcome.Events.ToList();
        var index = events.FindIndex(battleEvent => battleEvent is SkillEvent { Lasting: true, Caster: CombatSide.Monster });
        var tick = (SkillEvent)events[index];
        Assert.Equal((80, true, (int?)219), (tick.Damage, tick.Critical, tick.OpponentHealthPointsAfter));
        var rescue = Assert.IsType<SkillEvent>(events[index + 1]);
        Assert.Equal(((SkillTriggerKind?)SkillTriggerKind.Rescued, 400), (rescue.TriggerKind, rescue.Heal));
    }

    // 規格「stacking」那一點：自己的毒跳一下不是一下攻擊打中，不加累加的層數。常駐每層物理傷害 +5%（打中加一層）；
    // 第 1 回合疊毒的一下 100 → 1 層，第 2、3 回合開頭各跳一下，再普通攻擊 105（1 層）、110（2 層）；一跳也加層的話會是 110、120
    [Fact]
    public void A_tick_does_not_add_a_layer_to_a_stacking()
    {
        var stacked = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 5, Amount: null, Scaling: null, Rounds: 0)
            { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) };

        var outcome = WogBattle.Run(Fighter(), Fighter(physical: 0), [Initiative, Poisoner("poison", 1, perApplication: 1), AlwaysOn("stacked", 2, stacked)], new ScriptedRandom(0.5));

        Assert.Equal([2, 3], Ticks(outcome).Select(tick => tick.Round).Where(round => round <= 3));
        Assert.Equal([100, 105, 110], outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).Take(3).Select(attack => attack.Damage));
    }

    // 規格「BuffAmplify and CastAmplify」：常駐的強化持續傷害不算進增益放大的招數。輔助技能的 +20% 旁邊放大 10%：
    // 只算那一招時是 +22%；強化也被算成一招的話會是 1 + 2 × 10% → +24%，強化本身也不放大、仍是 15%
    [Fact]
    public void A_damage_over_time_boost_is_not_counted_by_buff_amplify()
    {
        var caster = new SkillCaster(Fighter(), [
            Support("raise", 1, SkillTiming.BeforeAttack, cooldown: 40, new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 3)),
            AlwaysOn("boost", 2, new DamageOverTimeBoostEffect(15, Critical: true)),
            AlwaysOn("amplify", 3, new BuffAmplifyEffect(10)),
        ]);
        caster.ExpireAtRoundStart();
        caster.CastBeforeAttack(100_000, 100, new ScriptedRandom(0.0));

        Assert.Equal((1.22, 15), (Math.Round(caster.Current.SkillActivationChance, 6), Math.Round(caster.Current.DamageOverTimePercent, 6)));
    }

    // 規格「BuffAmplify and CastAmplify」：強化持續傷害不讓持有者算有增益。常駐的每回合回復（限有增益時）旁邊只有強化時不回復；
    // 對照列：再有一招持續中的輔助技能給自己發動機率 +20% 時就回復
    [Theory]
    [InlineData(false, false)]
    [InlineData(true, true)]
    public void A_damage_over_time_boost_does_not_make_its_holder_buffed(bool withRaise, bool restores)
    {
        List<EquippedSkill> skills =
        [
            AlwaysOn("boost", 1, new DamageOverTimeBoostEffect(15, Critical: true)),
            AlwaysOn("harmony", 2, new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: 0) { PercentOfMaximum = 1.5, WhileBuffed = true }),
        ];
        if (withRaise)
        {
            skills.Add(Support("raise", 3, SkillTiming.BeforeAttack, cooldown: 40, new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 3)));
        }

        var caster = new SkillCaster(Fighter(), skills);
        caster.ExpireAtRoundStart();
        caster.CastBeforeAttack(100_000, 100, new ScriptedRandom(0.0));

        Assert.Equal(restores, caster.RestoreOverTimeBySkill().Any(entry => entry.Skill.Skill.Id == "harmony"));
    }

    // 規格「BuffAmplify and CastAmplify」：效果只有對手能力增減（對手技能發動機率 −50）的輔助技能不擲施放時放大，有沒有安可擲骰數一樣；
    // 對照列：給自己 +20% 的輔助技能有安可時多擲一次
    [Theory]
    [InlineData("opponent mark", 0)]
    [InlineData("own raise", 1)]
    public void A_support_skill_with_only_opponent_changes_draws_no_cast_amplify_roll(string row, int extraRolls)
    {
        var effect = row == "opponent mark"
            ? new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -50, null, null, 10)
            : new StatChangeEffect(SkillTarget.Caster, SkillStat.SkillActivationChance, 20, null, null, 3);

        int Consumed(bool withEncore)
        {
            List<EquippedSkill> skills = [Support("support", 1, SkillTiming.BeforeAttack, cooldown: 40, effect)];
            if (withEncore)
            {
                skills.Add(AlwaysOn("encore", 2, new CastAmplifyEffect(100, 10)));
            }

            var caster = new SkillCaster(Fighter(), skills);
            caster.ExpireAtRoundStart();
            var random = new ScriptedRandom(0.0);
            Assert.Single(caster.CastBeforeAttack(100_000, 100, random), cast => cast.Equipped.Skill.Id == "support");
            return random.Consumed;
        }

        Assert.Equal(extraRolls, Consumed(withEncore: true) - Consumed(withEncore: false));
    }

    // 規格「TrueDamageShare and the element of a hit」：整下都是真實傷害（無視怪物的護甲 140，照樣 100）、或帶屬性（火打水）的一下，打中時照樣疊層，第 2 回合跳 1 層 20
    [Theory]
    [InlineData("true damage share")]
    [InlineData("element")]
    public void A_true_damage_share_or_an_element_still_starts_the_on_hit_layers(string row)
    {
        var trueShare = row == "true damage share";
        EquippedSkill[] skills = trueShare
            ? [Initiative, Poisoner("poison", 1, perApplication: 1, adjustStrike: strike => strike with { Modifiers = [new StrikeModifier(StrikeModifierKind.TrueDamageShare, 100, null, null)] })]
            : [Initiative, Poisoner("poison", 1, perApplication: 1), AlwaysOn("blade", 2, new AttackElementEffect(new FixedElement(3), 0))];
        var monster = trueShare ? Fighter(physical: 0) with { PhysicalArmor = 140 } : Fighter(physical: 0) with { Element = 2 };

        var outcome = WogBattle.Run(Fighter(), monster, skills, new ScriptedRandom(0.5));

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.True(trueShare ? hit.Damage == 100 : hit.ElementMultiplier != 1);
        Assert.Equal((2, 20, 1), Ticks(outcome).Select(tick => (tick.Round, tick.Damage, tick.Layers!.Value)).First());
    }
}
