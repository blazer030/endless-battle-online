using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 battle-turn-flow「Battle events report the player's skill cooldowns」。
// 雙方命中值與迴避值都是 1000（命中率 70%）、暴擊值 0；亂數一律 0.5：雙方都打中、都不暴擊、主角先攻；雙方 HP 很多，每場都打滿
public class SkillCooldownEventTests
{
    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Fighter(int critical = 0) =>
        new(1_000_000, 1_000_000, 100, MaxManaPoints: 100, Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = Ratings with { PhysicalCritical = critical },
        };

    // 機率 100、沒有消耗的輔助技能
    private static EquippedSkill Support(string id, int slot, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static SkillEffect Boost(int rounds = 1) => new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, rounds);

    // 出手暴擊後把自己的冷卻縮短 percent% 的攻擊技能
    private static EquippedSkill Meteor(int slot, int cooldown, double percent) =>
        new(new SkillDefinition("meteor", "meteor", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ShortenCooldownEffect(percent) { When = SkillEffectWhen.AnyStrikeCritical }])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)] }])
            { Role = SkillRole.Attack }, 1, slot);

    private static EquippedSkill AlwaysOn(string id, int slot, SkillTiming timing, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, timing, "", [new SkillLevel(1, 0, 0, [], [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static BattleOutcome Run(params EquippedSkill[] skills) => WogBattle.Run(Fighter(), Fighter(), skills, new ScriptedRandom(0.5));

    private static IReadOnlyList<SkillCooldown> CooldownsIn(BattleOutcome outcome, int round) =>
        outcome.Events.OfType<RoundEvent>().Single(start => start.Round == round).SkillCooldowns;

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 例子「what each round event carries」與「The entry names the skill」：欄位 2、冷卻 3，第 1 回合發動 → 第 2～4 回合剩 3、2、1，第 5 回合又能發動。
    // 回合事件的時間不變：開場 1 秒，第 1 回合三個動作、之後每回合兩個動作，各 0.5 秒
    [Fact]
    public void A_cooldown_counts_down_over_the_rounds()
    {
        var outcome = Run(Support("roar", 2, cooldown: 3, Boost()));

        SkillCooldown[][] expected = [[], [new(2, "roar", 3, 3)], [new(2, "roar", 2, 3)], [new(2, "roar", 1, 3)], []];
        Assert.Equal(expected, Enumerable.Range(1, 5).Select(round => CooldownsIn(outcome, round).ToArray()));
        Assert.Equal([true, false, false, false, true], Enumerable.Range(1, 5).Select(round => Round(outcome, round).OfType<SkillEvent>().Any()));
        Assert.Equal([1, 2.5, 3.5, 4.5, 5.5], outcome.Events.OfType<RoundEvent>().Take(5).Select(start => start.AtSeconds));
    }

    // 規格「Several skills on cooldown」：欄位 3 冷卻 5、欄位 1 冷卻 3 都在第 1 回合發動，欄位 2 沒有冷卻。
    // 第 3 回合欄位 1 剩 2、欄位 3 剩 4；裝備的順序不影響欄位順序
    [Fact]
    public void Several_skills_on_cooldown()
    {
        var outcome = Run(Support("third", 3, cooldown: 5, Boost()), Support("second", 2, cooldown: 0, Boost()), Support("first", 1, cooldown: 3, Boost()));

        Assert.Equal([new SkillCooldown(1, "first", 2, 3), new SkillCooldown(3, "third", 4, 5)], CooldownsIn(outcome, 3));
    }

    // 規格「A shortened cooldown shows in the next round」：冷卻 6、縮短 50%；主角暴擊值 100 對上暴擊抵抗 0 一定暴擊
    [Fact]
    public void A_shortened_cooldown_shows_in_the_next_round()
    {
        var outcome = WogBattle.Run(Fighter(critical: 100), Fighter(), [Meteor(1, cooldown: 6, percent: 50)], new ScriptedRandom(0.5));

        var cast = Round(outcome, 1).OfType<SkillEvent>().Single(skill => !skill.Triggered);
        Assert.Equal((1, 6), (cast.Slot, cast.CooldownRounds));
        Assert.Equal([new SkillCooldown(1, "meteor", 3, 6)], CooldownsIn(outcome, 2));
    }

    // 這一回合倒數之前就分出勝負（毒在第 3 步之前打倒主角）時，照沒有變動的倒數寫
    [Fact]
    public void A_round_that_ends_before_the_countdown_carries_the_cooldowns_too()
    {
        var poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 100_000)], 3);

        var outcome = WogBattle.Run(Fighter(), Fighter(), [Support("roar", 2, cooldown: 3, Boost())], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Support("venom", 1, cooldown: 9, poison)]);

        Assert.Equal((2, CombatSide.Player), (outcome.Events.OfType<RoundEvent>().Last().Round, outcome.Events.OfType<DefeatEvent>().Single().Loser));
        Assert.Equal([new SkillCooldown(2, "roar", 3, 3)], CooldownsIn(outcome, 2));
    }

    // 怪物的冷卻不記
    [Fact]
    public void The_monsters_cooldowns_are_not_reported()
    {
        var outcome = WogBattle.Run(Fighter(), Fighter(), [], null, new ScriptedRandom(0.5), null, monsterSkills: [Support("roar", 1, cooldown: 3, Boost())]);

        Assert.All(outcome.Events.OfType<RoundEvent>(), start => Assert.Empty(start.SkillCooldowns));
    }

    // 規格第二段：這一級沒有冷卻時 CooldownRounds 是 0
    [Fact]
    public void A_new_activation_carries_its_slot_and_cooldown()
    {
        var casts = Round(Run(Support("roar", 2, cooldown: 3, Boost()), Support("shout", 3, cooldown: 0, Boost())), 1).OfType<SkillEvent>();

        Assert.Equal([(2, 3), (3, 0)], casts.Select(cast => (cast.Slot, cast.CooldownRounds)));
    }

    // 規格「Events that are not a new activation by the player」：怪物發動、寵物發動、主角技能的持續傷害結算與打中後觸發的回復都是 null
    [Fact]
    public void Events_that_are_not_a_new_activation_by_the_player()
    {
        var pet = new BattlePet("小白", Fighter(), [Support("howl", 1, cooldown: 3, Boost())], EntryPercent: 100);
        var poison = Support("venom", 1, cooldown: 9, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], 3));
        var drain = AlwaysOn("drain", 4, SkillTiming.AfterHit, new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfDamage = 10 });

        var outcome = WogBattle.Run(Fighter() with { HealthPoints = 500_000 }, Fighter(), [poison, drain], null, new ScriptedRandom(0.5), pet, monsterSkills: [Support("roar", 1, cooldown: 3, Boost())]);

        var others = outcome.Events.OfType<SkillEvent>().Where(cast => cast.Caster != CombatSide.Player || cast.Lasting || cast.Triggered).ToList();
        Assert.Contains(others, cast => cast.Caster == CombatSide.Monster);
        Assert.Contains(others, cast => cast.Caster == CombatSide.Pet);
        Assert.Contains(others, cast => cast is { Caster: CombatSide.Player, Lasting: true });
        Assert.Contains(others, cast => cast is { Caster: CombatSide.Player, Triggered: true });
        Assert.All(others, cast => Assert.Equal((null, null), (cast.Slot, cast.CooldownRounds)));
    }

    // 規格「A reduction is reported when it happens」：第 1 回合發動欄位 1 的攻擊技能（冷卻 3）與欄位 2 的輔助技能，欄位 3 的攻擊技能打不出來（機率 0）；
    // 第 2 回合普通攻擊打中 → 欄位 1 從 3 減 1，下一回合倒數後剩 1
    [Fact]
    public void A_reduction_is_reported_when_it_happens()
    {
        var never = new EquippedSkill(new SkillDefinition("ready", "ready", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 5, [new SkillCondition(SkillConditionKind.Chance, 0)], [], []) { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)] }])
            { Role = SkillRole.Attack }, 1, 3);
        var outcome = Run(Meteor(1, cooldown: 3, percent: 50), Support("roar", 2, cooldown: 9, Boost()), never, Intent(1));

        var triggered = Assert.Single(Round(outcome, 2).OfType<SkillEvent>(), skill => skill.SkillId == "intent");
        Assert.True(triggered.Triggered);
        Assert.Equal([new CooldownReduction(1, "meteor", 1)], triggered.CooldownReductions);
        Assert.Equal(1, CooldownsIn(outcome, 3).Single(cooldown => cooldown.Slot == 1).RemainingRounds);
    }

    // 減的量多於剩下的冷卻：只回報實際減掉的；多招照欄位順序，同一招的兩個減冷卻效果合成一筆
    [Fact]
    public void A_reduction_reports_only_what_it_took_off()
    {
        var caster = new SkillCaster(Fighter(), [Meteor(3, cooldown: 2, percent: 50), Meteor(1, cooldown: 9, percent: 50), Intent(1, 4)]);
        caster.CastAttack(100, 100, new ScriptedRandom(0.0));
        caster.CastAttack(100, 100, new ScriptedRandom(0.0));

        var cast = Assert.Single(caster.NormalAttackLanded(100, 100));

        Assert.Equal([(1, 5), (3, 2)], cast.CooldownReductions.Select(reduction => (reduction.Slot, reduction.Rounds)));
    }

    // 剛發動的那一回合連續觸發：回報的總和等於印章上的冷卻（3），減完之後的觸發不再回報
    [Fact]
    public void Repeated_reductions_report_no_more_than_the_cooldown()
    {
        var flurry = Flurry(1, cooldown: 3, hits: 5);

        var outcome = Run(flurry, Intent(1));

        var triggered = Round(outcome, 1).OfType<SkillEvent>().Where(skill => skill.SkillId == "intent").ToList();
        Assert.Equal([1, 1, 1, 0, 0], triggered.Select(skill => skill.CooldownReductions.Sum(reduction => reduction.Rounds)));
        Assert.Empty(CooldownsIn(outcome, 2));
    }

    // 同上，只看施放者：冷卻 1 的一招剛發動，第一次減掉 1，第二次沒有東西可減
    [Fact]
    public void A_cooldown_already_taken_off_is_not_reported_again()
    {
        var caster = new SkillCaster(Fighter(), [Meteor(1, cooldown: 1, percent: 50), Intent(1)]);
        caster.CastAttack(100, 100, new ScriptedRandom(0.0));

        Assert.Equal([1], Reported(caster));
        Assert.Empty(Reported(caster));
    }

    // 規格「slots 1 to 5」：武器給的技能照樣減冷卻，但不回報
    [Fact]
    public void A_weapon_skills_reduction_is_not_reported()
    {
        var outcome = Run(Flurry(SkillLoadout.WeaponSlot, cooldown: 3, hits: 1), Intent(1));

        Assert.All(outcome.Events.OfType<SkillEvent>(), skill => Assert.Empty(skill.CooldownReductions));
        // 冷卻 3、當回合與之後的普通攻擊各減 1：第 3 回合又發動，不必等到第 5 回合
        Assert.Contains(Round(outcome, 3).OfType<SkillEvent>(), skill => skill is { SkillId: "flurry", Triggered: false });
    }

    [Fact]
    public void A_weapon_skills_cooldown_still_goes_down()
    {
        var caster = new SkillCaster(Fighter(), [Flurry(SkillLoadout.WeaponSlot, cooldown: 3, hits: 1), Intent(2)]);
        caster.CastAttack(100, 100, new ScriptedRandom(0.0));

        Assert.Empty(Reported(caster));
        caster.ExpireAtRoundStart();
        Assert.Empty(caster.CastAttack(100, 100, new ScriptedRandom(0.0)));
        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastAttack(100, 100, new ScriptedRandom(0.0)));
    }

    // 規格「slot (1 to 5)」：回合事件只列主角欄位上的技能，武器給的不列；它的冷卻照舊（冷卻 3，第 1、5 回合發動）
    [Fact]
    public void A_weapon_skills_cooldown_is_not_in_the_round_events()
    {
        var outcome = Run(Flurry(SkillLoadout.WeaponSlot, cooldown: 3, hits: 1), Support("roar", 2, cooldown: 3, Boost()));

        Assert.Equal([new SkillCooldown(2, "roar", 3, 3)], CooldownsIn(outcome, 2));
        Assert.Equal([1, 5], Enumerable.Range(1, 5).Where(round => Round(outcome, round).OfType<SkillEvent>().Any(skill => skill.SkillId == "flurry")));
    }

    [Fact]
    public void The_cooldowns_leave_out_the_weapon_skill()
    {
        var caster = new SkillCaster(Fighter(), [Flurry(SkillLoadout.WeaponSlot, cooldown: 3, hits: 1)]);
        caster.CastAttack(100, 100, new ScriptedRandom(0.0));

        Assert.Empty(caster.CooldownsAfter(countdowns: 1));
    }

    private static List<int> Reported(SkillCaster caster) =>
        [.. Assert.Single(caster.NormalAttackLanded(100, 100)).CooldownReductions.Select(reduction => reduction.Rounds)];

    // 每一下都算普通攻擊的攻擊技能
    private static EquippedSkill Flurry(int slot, int cooldown, int hits) =>
        new(new SkillDefinition("flurry", "flurry", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null) { CountsAsNormalAttack = true }] }])
            { Role = SkillRole.Attack }, 1, slot);

    // 規格「Other skill events report none」：主角發動、持續傷害結算、怪物發動與怪物自己的減冷卻都是空清單
    [Fact]
    public void Other_skill_events_report_none()
    {
        var poison = Support("poison", 1, cooldown: 9, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));

        var outcome = WogBattle.Run(Fighter(), Fighter(), [poison], null, new ScriptedRandom(0.5), null, monsterSkills: [Meteor(1, cooldown: 3, percent: 50), Intent(1)]);

        var events = outcome.Events.OfType<SkillEvent>().ToList();
        Assert.Contains(events, skill => skill is { SkillId: "poison", Lasting: false });
        Assert.Contains(events, skill => skill is { SkillId: "poison", Lasting: true });
        Assert.Contains(events, skill => skill is { Caster: CombatSide.Monster, SkillId: "meteor" });
        Assert.Contains(events, skill => skill is { Caster: CombatSide.Monster, SkillId: "intent" });
        Assert.All(events, skill => Assert.Empty(skill.CooldownReductions));
    }

    // 普通攻擊打中時減攻擊技能冷卻的常駐技能，每個數字一個效果
    private static EquippedSkill Intent(params int[] amounts) =>
        AlwaysOn("intent", 5, SkillTiming.BeforeAttack, [.. amounts.Select(amount => new ReduceCooldownEffect(SkillRole.Attack, amount) { Trigger = SkillEffectTrigger.NormalAttackHit })]);
}
