using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Restores and cleanses can go to an ally」的 Cleanse：主角身上有減益就解主角的，否則寵物身上有就解寵物的，都沒有就不做事。
// 減益用怪物的「物理傷害 −50%（5 回合）」：主角與寵物物理傷害都是 100，被削弱時打 50，同一回合兩邊的出手都看得到。
// 三方戰鬥值相同（命中 70、暴擊 20），擲 0.5 都打中、不暴擊。怪物的減益落在那一回合的目標身上：寵物有動的回合是寵物，否則是主角。
// 主角的淨化（機率 100、冷卻 1）第 1 回合發動（還沒有減益）、第 3 回合再發動；寵物登場率 60，第 1 回合擲 0.99 時不登場、第 2 回合登場
public class AllyCleanseTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int healthPoints = 2000) =>
        new(healthPoints, 2000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 1000, Spirit: 10, Element: 0, Strength: 10, Intelligence: 100)
            { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 1) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings };

    private static BattlePet Pet() =>
        new("小白", new CombatantState(1000, 1000, 100, 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: 60);

    private static EquippedSkill Support(string id, int slot, int cooldown, SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, cooldown, [condition], [], effects)])
            { Role = SkillRole.Support }, 1, slot);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill Purify(AllyTarget? target = AllyTarget.Ally) => Support("purify", 1, 1, Always, new CleanseEffect(1) { Target = target });

    private static StatChangeEffect Weaken() => new(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, 5);

    // 第 1 回合落在目標身上
    private static readonly EquippedSkill Curse = Support("curse", 1, 200, Always, Weaken());

    // 怪物 HP 不滿（第 1 回合被打過）才發動：第 2 回合落在目標身上
    private static readonly EquippedSkill Hex = Support("hex", 2, 200, new SkillCondition(SkillConditionKind.HitPointsBelow, 100), Weaken());

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static int DamageBy(BattleOutcome outcome, int round, CombatSide attacker) =>
        Round(outcome, round).OfType<AttackEvent>().First(attack => attack.Attacker == attacker).Damage;

    // 例表「who is cleansed」：第 3 回合淨化之後，主角與寵物各打多少
    [Theory]
    [InlineData("the pet only", 100, 100)]
    [InlineData("the hero only", 100, 100)]
    [InlineData("both", 100, 50)]
    [InlineData("neither", 100, 100)]
    public void The_cleanse_goes_to_the_ally_that_has_a_harmful_effect(string on, int heroDamage, int petDamage)
    {
        // 寵物第 1 回合登場時減益落在寵物；不登場時落在主角，「both」再由 Hex 在第 2 回合（寵物登場、有動）落在寵物
        var (monsterSkills, random) = on switch
        {
            "the pet only" => ((EquippedSkill[])[Curse], new ScriptedRandom(0.5)),
            "the hero only" => ([Curse], new ScriptedRandom(0.5, 0.99)),
            "both" => ([Curse, Hex], new ScriptedRandom(0.5, 0.99)),
            _ => ([], new ScriptedRandom(0.5)),
        };

        var outcome = WogBattle.Run(Hero(), Monster(), [Purify()], null, random, Pet(), monsterSkills: monsterSkills);

        var weakenedBefore = on switch
        {
            "the pet only" => DamageBy(outcome, 2, CombatSide.Pet),
            "the hero only" or "both" => DamageBy(outcome, 2, CombatSide.Player),
            _ => 50,
        };
        Assert.Equal(50, weakenedBefore);
        Assert.Contains(Round(outcome, 3), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "purify" });
        Assert.Equal((heroDamage, petDamage), (DamageBy(outcome, 3, CombatSide.Player), DamageBy(outcome, 3, CombatSide.Pet)));
    }

    // 「The heal and the cleanse of one cast go to different allies」：主角 1900／2000，第 1 回合寵物沒登場、怪物（一下 600）的減益落在主角、打主角到 1300；
    // 第 2 回合寵物登場、被打到 400。第 3 回合我方任一個低於 50%（寵物 40%）時發動：補血給比例較低的寵物、淨化給有減益的主角
    [Fact]
    public void The_heal_and_the_cleanse_of_one_cast_go_to_different_allies()
    {
        var both = Support("both", 1, 200, new SkillCondition(SkillConditionKind.AllyHitPointsBelow, 50),
            new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 3)], null, 0) { Target = AllyTarget.Ally },
            new CleanseEffect(1) { Target = AllyTarget.Ally });

        var outcome = WogBattle.Run(Hero(1900), Monster(600), [both], null, new ScriptedRandom(0.5, 0.99), Pet(), monsterSkills: [Curse]);

        Assert.Equal(50, DamageBy(outcome, 2, CombatSide.Player));
        var third = Round(outcome, 3);
        var cast = third.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "both" });
        Assert.Equal((CombatSide.Pet, 300), third[cast + 1] is SkillEvent { } healed ? (healed.Caster, healed.Heal) : default);
        Assert.Equal(100, DamageBy(outcome, 3, CombatSide.Player));
    }

    // 「Two cleanses of one cast stay on one ally」：一次發動經由我方只淨化一個對象。用「both」的安排（主角第 1 回合、寵物第 2 回合各中一個減益），
    // 第 3 回合淨化之後主角與寵物各打多少：兩筆我方各 1 → 只選一次、選到主角，數量用不完也不分給寵物；
    // 我方在前、沒寫 target（2 個）在後 → 沒寫 target 的先解施放者（主角），之後才選我方的對象，主角已經沒有減益所以解寵物
    [Theory]
    [InlineData("ally and ally", 100, 50)]
    [InlineData("ally and caster", 100, 100)]
    public void One_cast_cleanses_a_single_ally(string effects, int heroDamage, int petDamage)
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [Twice(effects)], null, new ScriptedRandom(0.5, 0.99), Pet(), monsterSkills: [Curse, Hex]);

        Assert.Equal((heroDamage, petDamage), (DamageBy(outcome, 3, CombatSide.Player), DamageBy(outcome, 3, CombatSide.Pet)));
    }

    // 同一級的淨化交給戰鬥時，我方的數量加總成一份、沒寫 target 的另一份
    [Theory]
    [InlineData("ally and ally", 0, 2)]
    [InlineData("ally and caster", 2, 1)]
    public void A_cast_sums_its_cleanses_by_target(string effects, int ownCleanses, int allyCleanses)
    {
        var caster = new SkillCaster(Hero(), [Twice(effects)]);
        caster.ExpireAtRoundStart();

        var cast = Assert.Single(caster.CastBeforeAttack(healthPoints: 2000, manaPoints: 100, new ScriptedRandom(0.5)));

        Assert.Equal((ownCleanses, allyCleanses), (cast.Cleanses, cast.AllyCleanses));
    }

    private static EquippedSkill Twice(string effects) =>
        Support("purify", 1, 1, Always, new CleanseEffect(1) { Target = AllyTarget.Ally },
            new CleanseEffect(effects == "ally and ally" ? 1 : 2) { Target = effects == "ally and ally" ? AllyTarget.Ally : null });

    // 沒有 target 的淨化仍只解施放者自己的（馴獸師那條）：寵物身上的減益第 3 回合還在
    [Fact]
    public void A_cleanse_without_target_leaves_the_pet_weakened()
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [Purify(null)], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [Curse]);

        Assert.Equal(50, DamageBy(outcome, 3, CombatSide.Pet));
    }

    // 規格「A silence is ended after a stun」：怪物第 1 回合在寵物身上放暈眩 5 回合、沉默 6 回合，主角第 3 回合淨化。
    // 寵物這回合在主角淨化之前就跳過了，看第 4 回合：解一個只解暈眩（出手、放不出技能），解兩個都解掉；只有沉默時也算身上有減益，選得到寵物
    [Theory]
    [InlineData(1, true, true, false)]
    [InlineData(2, true, true, true)]
    [InlineData(1, false, true, true)]
    public void A_silence_is_ended_after_a_stun(int count, bool withStun, bool strikes, bool casts)
    {
        SkillEffect[] ailments = withStun ? [new SilenceEffect(100, Rounds: 6), new StunEffect(100, Rounds: 5)] : [new SilenceEffect(100, Rounds: 6)];
        var howl = Support("howl", 1, 0, Always, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 1));
        var purify = Support("purify", 1, 1, Always, new CleanseEffect(count) { Target = AllyTarget.Ally });

        var outcome = WogBattle.Run(Hero(), Monster(), [purify], null, new ScriptedRandom(0.5), Pet() with { Skills = [howl] }, monsterSkills: [Support("roar", 1, 200, Always, ailments)]);

        bool PetCasts(int round) => Round(outcome, round).Any(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "howl" });
        Assert.False(PetCasts(2));
        Assert.Equal((strikes, casts), (Round(outcome, 4).Any(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet, Stunned: false }), PetCasts(4)));
    }

    // 規格「Removing harmful effects from the caster」：沒有條件的等級的效果不可被解除。怪物常駐的追加出手第 1 回合打中寵物、沉默 6 回合；
    // 主角每回合都淨化（在寵物施放之前），寵物第 2 回合仍放不出技能
    [Fact]
    public void A_silence_from_an_always_on_skill_stays()
    {
        var echo = new EquippedSkill(new SkillDefinition("echo", "echo", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null) { OnHit = [new SilenceEffect(100, Rounds: 6)] }] }]), 1, 1);
        var howl = Support("howl", 1, 0, Always, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 1));
        var purify = Support("purify", 1, 0, Always, new CleanseEffect(1) { Target = AllyTarget.Ally });

        var outcome = WogBattle.Run(Hero(), Monster(), [purify], null, new ScriptedRandom(0.5), Pet() with { Skills = [howl] }, monsterSkills: [echo]);

        Assert.Equal([true, false], Enumerable.Range(1, 2).Select(round =>
            Round(outcome, round).Any(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "howl" })));
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "purify" });
    }

    // 沒帶寵物：同一顆種子下，事件和沒寫 target 的淨化完全相同
    [Fact]
    public void Without_a_pet_it_cleanses_as_without_target()
    {
        var ally = WogBattle.Run(Hero(), Monster(150), [Purify()], null, new SeededRandom(9), null, monsterSkills: [Curse]);
        var self = WogBattle.Run(Hero(), Monster(150), [Purify(null)], null, new SeededRandom(9), null, monsterSkills: [Curse]);

        Assert.Equal(self.Events, ally.Events);
    }
}
