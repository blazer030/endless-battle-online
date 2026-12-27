using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Restoring over rounds」的常駐一級與 percentOfMaximum。擲 0.5：怪物先攻、雙方都打中、不暴擊；
// 怪物沒有傷害時不打掉 HP
public class AlwaysOnRestoreOverTimeTests
{
    private static CombatantState Player(int sp = 300, int hp = 1000) =>
        new(hp, 1000, sp, MaxManaPoints: 500, Damage.Fixed(1), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 100, Element: 0, Strength: 1, Intelligence: 10);

    private static CombatantState Monster(int at = 0) =>
        new(100_000, 100_000, 100, MaxManaPoints: 100, Damage.Part(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10);

    private static RestoreOverTimeEffect ShareOfMaximum(SkillResource resource, double percent, int rounds = 0) =>
        new(resource, Scaling: null, rounds) { PercentOfMaximum = percent };

    private static EquippedSkill AlwaysOn(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static List<SkillEvent> Restores(IEnumerable<BattleEvent> events, CombatSide caster) =>
        [.. events.OfType<SkillEvent>().Where(cast => cast.Caster == caster && cast.Lasting && (cast.Heal > 0 || cast.ManaPointsGain > 0))];

    // 規格「An always-on restore gives a share of the maximum every round」：最大 SP 500、常駐 2%
    [Theory]
    [InlineData(300, 10)]
    [InlineData(495, 5)]
    [InlineData(500, 0)]
    public void RestoreOverTime_AlwaysOn_RestoresShareOfMaximumEveryRound(int skillPoints, int restored)
    {
        var outcome = WogBattle.Run(Player(sp: skillPoints), Monster(), [AlwaysOn("meditation", ShareOfMaximum(SkillResource.SkillPoints, 2))], new ScriptedRandom(0.5));

        Assert.Equal(restored == 0 ? [] : [restored], Restores(Round(outcome, 1), CombatSide.Player).Select(cast => cast.ManaPointsGain));
    }

    // 機率 100、冷卻 10 的出手前輔助技能
    private static EquippedSkill Support(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, 1);

    // 規格「An always-on restore takes no battle time」：第 3 回合，回復前沒有別的結算時記在回合事件的時間；
    // 前面有一跳怪物的持續傷害（第 1 回合施放、持續 10 回合）時記在那一跳之後。下一筆事件與它同時，整場事件的時間不倒退
    [Theory]
    [InlineData(false, 0)]
    [InlineData(true, BattleTiming.ActionSeconds)]
    public void RestoreOverTime_AlwaysOn_IsRecordedAtTheCurrentTimeWithoutAdvancingIt(bool poisoned, double after)
    {
        var poison = Support("poison", new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.1)], Rounds: 10));

        var outcome = WogBattle.Run(Player().WithoutStatusResistance(), Monster(), [AlwaysOn("meditation", ShareOfMaximum(SkillResource.SkillPoints, 2))], null, new ScriptedRandom(0.5), null,
            monsterSkills: poisoned ? [poison] : []);

        var start = outcome.Events.OfType<RoundEvent>().Single(round => round.Round == 3);
        var round = Round(outcome, 3);
        var restore = Restores(round, CombatSide.Player).Single();
        var next = round[round.IndexOf(restore) + 1];
        Assert.Equal(poisoned, round.OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Monster && cast.Lasting));
        Assert.Equal((start.AtSeconds + after, start.AtSeconds + after), (restore.AtSeconds, next.AtSeconds));
        Assert.All(outcome.Events.Zip(outcome.Events.Skip(1)), pair => Assert.True(pair.Second.AtSeconds >= pair.First.AtSeconds));
    }

    // 規格「A silenced holder is still restored」：第 1 回合怪物封鎖 2 回合（主角精神 1 對怪物 1000，抵抗率幾乎是 0），第 2 回合照樣回 10 SP
    [Fact]
    public void A_silenced_holder_is_still_restored()
    {
        var silence = Support("silence", new SilenceEffect(100, Rounds: 2));

        var outcome = WogBattle.Run(Player() with { Spirit = 1 }, Monster() with { Spirit = 1000 }, [AlwaysOn("meditation", ShareOfMaximum(SkillResource.SkillPoints, 2))], null,
            new ScriptedRandom(0.5), null, monsterSkills: [silence]);

        Assert.Contains(Round(outcome, 1).OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Monster && cast.SilenceRounds == 2);
        Assert.Equal([10], Restores(Round(outcome, 2), CombatSide.Player).Select(cast => cast.ManaPointsGain));
    }

    // 規格「A pet is restored only while it is on the field」：寵物最大 HP 1000、常駐回復 5%；主角與怪物各有常駐的 SP 回復（SP 都不滿）。
    // 寵物登場率 100：第 1 回合回復那一步還沒登場；第 1 回合寵物有動、怪物打牠 monsterDamage（500 剩 500，1000 倒下）
    [Theory]
    [InlineData(500, new[] { CombatSide.Player, CombatSide.Pet, CombatSide.Monster })]
    [InlineData(1000, new[] { CombatSide.Player, CombatSide.Monster })]
    public void A_pet_is_restored_only_while_it_is_on_the_field(int monsterDamage, CombatSide[] secondRound)
    {
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, 0, MaxManaPoints: 0, Damage.Fixed(1), MagicDamage: null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 1, Intelligence: 10),
            [AlwaysOn("regeneration", ShareOfMaximum(SkillResource.HitPoints, 5))], EntryPercent: 100);

        var outcome = WogBattle.Run(Player(), Monster(at: monsterDamage) with { ManaPoints = 50 }, [AlwaysOn("meditation", ShareOfMaximum(SkillResource.SkillPoints, 2))], null,
            new ScriptedRandom(0.5), pet, monsterSkills: [AlwaysOn("focus", ShareOfMaximum(SkillResource.SkillPoints, 2))]);

        List<SkillEvent> RestoresIn(int round) => [.. Round(outcome, round).OfType<SkillEvent>().Where(cast => cast.Lasting && (cast.Heal > 0 || cast.ManaPointsGain > 0))];
        Assert.Equal([CombatSide.Player, CombatSide.Monster], RestoresIn(1).Select(cast => cast.Caster));
        Assert.Equal(secondRound, RestoresIn(2).Select(cast => cast.Caster));
        Assert.All(RestoresIn(2).Where(cast => cast.Caster == CombatSide.Pet), cast => Assert.Equal(50, cast.Heal));
    }

    // 規格「An activated restore can use a share of the maximum」：HP 500／1000、5%、持續 2 回合，第 1 回合發動 →
    // 第 2、3 回合各回 50，各佔一個動作；第 4 回合沒有
    [Fact]
    public void An_activated_restore_can_use_a_share_of_the_maximum()
    {
        var outcome = WogBattle.Run(Player(hp: 500), Monster(), [Support("prayer", ShareOfMaximum(SkillResource.HitPoints, 5, rounds: 2))], new ScriptedRandom(0.5));

        foreach (var round in new[] { 2, 3 })
        {
            var events = Round(outcome, round);
            var restore = Restores(events, CombatSide.Player).Single();
            Assert.Equal(50, restore.Heal);
            Assert.Equal(restore.AtSeconds + BattleTiming.ActionSeconds, events[events.IndexOf(restore) + 1].AtSeconds);
        }

        Assert.Empty(Restores(Round(outcome, 4), CombatSide.Player));
    }

    // 合奏不放大常駐的回復：同時有發動中的合奏 +50% 時仍回 10
    [Fact]
    public void Buff_amplify_does_not_change_an_always_on_restore()
    {
        var amplify = new EquippedSkill(Support("chorus", new BuffAmplifyEffect(50, Rounds: 10)).Skill with { Role = SkillRole.Support }, 1, 2);

        var outcome = WogBattle.Run(Player(), Monster(), [AlwaysOn("meditation", ShareOfMaximum(SkillResource.SkillPoints, 2)), amplify], new ScriptedRandom(0.5));

        Assert.Equal([10], Restores(Round(outcome, 2), CombatSide.Player).Select(cast => cast.ManaPointsGain));
    }
}
