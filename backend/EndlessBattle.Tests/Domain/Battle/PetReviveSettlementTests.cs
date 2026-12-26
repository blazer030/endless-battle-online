using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Returning a fallen pet」第二段：把寵物打倒的那件事後面還沒結算的部分，照寵物仍倒著結算。
// 設定同 PetReviveTests：三方戰鬥值相同、抵抗 0；擲 0.25 時都打中、不暴擊，擲 0.1 時打中且暴擊。怪物先攻；寵物最大 HP 1000、物理傷害 100，
// 登場率 100（第 1 回合寵物步驟就進場、這回合行動，是怪物的目標）。主角帶常駐的不離不棄：1 次、30%
public class PetReviveSettlementTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int armor = 0) =>
        new(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int strength = 10) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(params EquippedSkill[] skills) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill Passive(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static readonly EquippedSkill Revive = new(new SkillDefinition("stay", "不離不棄", SkillType.Passive, SkillTiming.BeforeAttack, "",
        [new SkillLevel(1, 0, 0, [], [], [new PetReviveEffect(1, 30)])]), 1, 9);

    private static EquippedSkill Support(string id, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, cooldown, [Always], [], effects)]) { Role = SkillRole.Support }, 1, 1);

    private static SkillStrike Physical(double percent, int hits) => new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null);

    // 只發動一次的攻擊技能；delay 是延後幾回合落下
    private static EquippedSkill Strikes(string id, SkillStrike strike, int slot = 1, int? delay = null, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [Always], [], effects)
        {
            Strikes = [strike],
            StrikeDelayRounds = delay,
        }]) { Role = SkillRole.Attack }, 1, slot);

    // 普通攻擊命中後追加出手的常駐技能：一筆來源普通攻擊 percent%
    private static EquippedSkill Echo(double percent) =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, percent, 1, DamageType: null, JudgedAs: null)] }])
            { Role = SkillRole.Support }, 1, 2);

    // 怪物第 1 回合的三下，每下 1000
    private static readonly EquippedSkill Smash = Strikes("smash", Physical(10_000, 3));

    private static readonly EquippedSkill Thorns = Passive("thorns", new ReflectEffect(50, 0));

    // 每回合 力量 100 × 10 = 1000 的毒（怪物力量 100 時）
    private static EquippedSkill Venom(string id) => Support(id, 200, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 10)], 5));

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static BattleOutcome Run(IReadOnlyList<EquippedSkill> heroSkills, BattlePet pet, IReadOnlyList<EquippedSkill> monsterSkills, double roll = 0.25,
        CombatantState? monster = null, CombatantState? hero = null) =>
        WogBattle.Run(hero ?? Hero(), monster ?? Monster(), heroSkills, null, new ScriptedRandom(roll), pet, monsterSkills: monsterSkills);

    // 怪物暴擊把寵物打倒、回場在 30%：斬殺門檻 50% 也不再試斬殺（不會再倒一次、多用一次回場）
    [Fact]
    public void The_felling_hit_goes_on_to_no_execute()
    {
        var execute = Passive("assassinate", new ExecuteEffect(50) { Trigger = SkillEffectTrigger.CriticalHit });

        var events = Round(Run([Revive], Pet(), [execute, Smash], roll: 0.1), 1);

        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Executed });
        Assert.Single(events.OfType<PetDefeatEvent>());
        Assert.Equal(300, events.OfType<PetEnterEvent>().Last().HealthPoints);
    }

    // 寵物身上的反射不反射把牠打倒的那一下
    [Fact]
    public void The_felling_hit_is_not_reflected_by_the_pet()
    {
        var events = Round(Run([Revive], Pet(Thorns), [Smash]), 1);

        Assert.Contains(events, battleEvent => battleEvent is PetDefeatEvent);
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Reflected });
    }

    // 寵物的低血回復（低於 50% 回 40%）不因把牠打倒的那一下發動：回場的 30% 照樣留著
    [Fact]
    public void The_felling_hit_starts_no_rescue_of_the_pet()
    {
        var rescue = Passive("second-wind", new RescueEffect(HitPointsBelow: 50, PercentOfMaximumHitPoints: 40, Uses: 1));

        var events = Round(Run([Revive], Pet(rescue), [Smash]), 1);

        Assert.Contains(events, battleEvent => battleEvent is PetDefeatEvent);
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Rescued });
    }

    // 怪物的普通攻擊 1000 把寵物打倒：追加出手照打寵物，整次行動完才倒下、回場
    [Fact]
    public void The_follow_up_of_the_felling_hit_lands_before_the_fall()
    {
        var events = Round(Run([Revive], Pet(), [Echo(20)], monster: Monster(at: 1000)), 1);

        var followUp = events.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, TriggerKind: SkillTriggerKind.FollowUp });
        Assert.Equal((CombatSide.Pet, 0), (Assert.IsType<AttackEvent>(events[followUp + 1]).Target, ((AttackEvent)events[followUp + 1]).TargetHealthPointsAfter));
        Assert.IsType<PetDefeatEvent>(events[followUp + 2]);
    }

    // 寵物的三下（每下 1%、視為普通攻擊）第一下引出追加出手 10000%，被怪物反射 5000 打倒又回場：剩下兩下不打、等出手打完的效果不生效
    [Fact]
    public void Felled_by_the_reflection_of_its_own_follow_up()
    {
        var focus = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 2) { When = SkillEffectWhen.AnyStrikeHit };
        var jab = Strikes("jab", Physical(1, 3) with { CountsAsNormalAttack = true }, effects: focus);

        var events = Round(Run([Revive], Pet(jab, Echo(10_000)), [Thorns]), 1);

        Assert.Single(events.OfType<PetDefeatEvent>());
        Assert.Equal(2, events.OfType<AttackEvent>().Count(attack => attack.Attacker == CombatSide.Pet));
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "jab", Triggered: true });
    }

    // 怪物兩招毒各 1000：第 2 回合開頭第一跳把寵物毒倒、回場，第二跳不落在牠身上
    [Fact]
    public void The_other_ticks_of_that_step_do_not_land_on_the_returned_pet()
    {
        var events = Round(Run([Revive], Pet(), [Venom("venom"), Venom("venom-2")], monster: Monster(strength: 100)), 2);

        Assert.Single(events.OfType<PetDefeatEvent>());
        Assert.Single(events.OfType<SkillEvent>(), skill => skill is { Lasting: true, Opponent: CombatSide.Pet });
        Assert.Equal(300, events.OfType<PetEnterEvent>().Single().HealthPoints);
    }

    // 寵物第 1 回合放延後 2 回合的一招、第 2 回合放延後 1 回合的一招，第 3 回合一起落下；第一份的一下 10000 被反射打倒又回場，第二份不落下
    [Fact]
    public void The_other_delayed_strikes_of_that_step_do_not_land()
    {
        var first = Strikes("late", Physical(10_000, 1), slot: 1, delay: 2);
        var second = Strikes("later", Physical(10_000, 1), slot: 2, delay: 1);

        var events = Round(Run([Revive], Pet(first, second), [Thorns]), 3);

        Assert.Single(events.OfType<PetDefeatEvent>());
        Assert.Single(events.OfType<SkillEvent>(), skill => skill is { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Delayed });
    }

    // 怪物第 1 回合封鎖寵物 2 回合、再用普通攻擊 1000 打倒牠；回場後第 2 回合寵物的輔助技能照常發動
    [Fact]
    public void The_monsters_silence_ends_with_the_fall()
    {
        var cheer = Support("cheer", 0, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 1));
        var silence = Support("silence", 200, new SilenceEffect(100, Rounds: 2));

        var events = Round(Run([Revive], Pet(cheer), [silence], monster: Monster(at: 1000)), 2);

        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "cheer", Triggered: false });
    }

    // 怪物第 1 回合毒寵物、放一招延後 1 回合打寵物的出手；第 2 回合開頭寵物被毒倒又回場，那一招落下時打主角
    [Fact]
    public void A_delayed_strike_aimed_at_the_pet_falls_on_the_hero()
    {
        var slow = Strikes("slow", Physical(100, 1), slot: 2, delay: 1);

        var events = Round(Run([Revive], Pet(), [Venom("venom"), slow], monster: Monster(strength: 100)), 2);

        var landing = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "slow", TriggerKind: SkillTriggerKind.Delayed });
        Assert.True(events.FindIndex(battleEvent => battleEvent is PetEnterEvent) < landing);
        Assert.Equal(CombatSide.Player, Assert.IsType<AttackEvent>(events[landing + 1]).Target);
    }

    // 寵物常駐給我方物理傷害 +100%：回場後馬上又算進去，同一回合主角接著的一下是沒有這一招時的兩倍
    [Fact]
    public void The_pets_always_on_effects_count_again_at_once()
    {
        var guard = Passive("guard", new StatChangeEffect(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 100, null, null, 0));

        var shared = Round(Run([Revive], Pet(guard), [Smash]), 1);
        var own = Round(Run([Revive], Pet(), [Smash]), 1);

        static int ByHero(List<BattleEvent> events) => events.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Damage;
        Assert.Single(shared.OfType<PetDefeatEvent>());
        Assert.Equal(ByHero(own) * 2, ByHero(shared));
    }
}
