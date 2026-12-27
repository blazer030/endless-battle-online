using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Removing harmful effects from the caster」。
// 雙方命中值與迴避值都是 1000（命中率 70%）、暴擊值 0（不暴擊）；擲 0.65：條件機率 100 都過、雙方都打中、暈眩機率 100 一定暈。
// 怪物的技能在第 1 回合輔助階段（主角之後）施放、冷卻 10；主角的解除減益在 HP 不滿時發動，所以第 2 回合才發動。
// 怪物物理傷害 200，打護甲 200 是 100、護甲 160（−20%）是 111
public class CleanseTests
{
    private const double Roll = 0.65;

    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Player(int armor = 200) =>
        new(10_000, 10_000, 100, MaxManaPoints: 100, Damage.Fixed(1), MagicDamage: null, PhysicalArmor: armor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 1, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static CombatantState Monster(int spirit = 10) =>
        new(100_000, 100_000, 100, MaxManaPoints: 100, Damage.Fixed(200), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, spirit, Element: 0, Strength: 100, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    // 機率 100、冷卻 cooldown 的出手前輔助技能
    private static EquippedSkill Support(string id, int slot, params SkillEffect[] effects) => Support(id, slot, cooldown: 10, effects);

    private static EquippedSkill Support(string id, int slot, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, slot);

    private static EquippedSkill AlwaysOn(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    // HP 低於 below% 時發動、冷卻 10 的解除減益，另外回復最大 HP 的 1%（100），看技能其餘的效果照常
    private static EquippedSkill Cleanse(int count, int below = 100, SkillTiming timing = SkillTiming.BeforeAttack) =>
        new(new SkillDefinition("cleanse", "治癒術", SkillType.Active, timing, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, below)], [],
                [new CleanseEffect(count), new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfMaximum = 1 }])]), 1, 1);

    private static SkillEffect Stun(int rounds) => new StunEffect(100, rounds);

    private static SkillEffect Poison(int rounds) => new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], rounds);

    private static SkillEffect Lower(SkillStat stat, double percent, int rounds) => new StatChangeEffect(SkillTarget.Opponent, stat, percent, null, null, rounds);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static AttackEvent AttackBy(BattleOutcome outcome, int round, CombatSide attacker) =>
        Round(outcome, round).OfType<AttackEvent>().Single(attack => attack.Attacker == attacker);

    private static bool PoisonTicks(BattleOutcome outcome, int round) =>
        Round(outcome, round).OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Monster && cast.Lasting);

    private static SkillEvent CleanseEvent(BattleOutcome outcome) =>
        outcome.Events.OfType<SkillEvent>().First(cast => cast.Caster == CombatSide.Player && cast.SkillId == "cleanse");

    private static BattleOutcome Run(EquippedSkill cleanse, params EquippedSkill[] monsterSkills) =>
        WogBattle.Run(Player(), Monster(), [cleanse], null, new ScriptedRandom(Roll), null, monsterSkills: monsterSkills);

    // 規格「One effect is ended, in order」：暈眩中放不出自己的解除減益，所以在第 1 回合結束時發動——主角先出手，怪物這回合打中才上的暈眩從第 2 回合算起。
    // 發動時暈眩剩 1 回合、持續傷害剩 3 回合、護甲 −20% 剩 2 回合
    [Theory]
    [InlineData(1, false, true, 111)]
    [InlineData(2, false, false, 111)]
    [InlineData(3, false, false, 100)]
    public void Cleanse_EndsStunBeforeDamageOverTimeBeforeStatChange(int count, bool stunned, bool poisoned, int hit)
    {
        var bash = new EquippedSkill(new SkillDefinition("bash", "bash", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [Stun(rounds: 1)] }] }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(), [Cleanse(count, timing: SkillTiming.RoundEnd), AlwaysOn("first", new ActsFirstEffect())], null, new ScriptedRandom(Roll), null,
            monsterSkills: [bash, Support("poison", 2, Poison(rounds: 3)), Support("break", 3, Lower(SkillStat.PhysicalArmor, -20, rounds: 2))]);

        Assert.False(AttackBy(outcome, 1, CombatSide.Player).Stunned);
        Assert.Equal(111, AttackBy(outcome, 1, CombatSide.Monster).Damage);
        Assert.Equal(stunned, AttackBy(outcome, 2, CombatSide.Player).Stunned);
        Assert.Equal(poisoned, PoisonTicks(outcome, 2));
        Assert.Equal(hit, AttackBy(outcome, 2, CombatSide.Monster).Damage);
    }

    // 對手出手時掛上的減益（命中後效果、或帶 when 的效果）也解得掉：怪物第 1 回合的攻擊技能打中後掛上持續 4 回合的中毒，
    // 主角第 2 回合解除後，第 3、4 回合不再跳；沒有解除時第 3 回合照跳
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void A_harmful_effect_put_on_by_a_strike_is_ended(bool onHit)
    {
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = onHit ? [Poison(rounds: 4)] : [] };
        var fang = new EquippedSkill(new SkillDefinition("fang", "fang", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], onHit ? [] : [Poison(rounds: 4) with { When = SkillEffectWhen.AnyStrikeHit }])
                { Strikes = [strike] }]) { Role = SkillRole.Attack }, 1, 1);

        var cleansed = Run(Cleanse(1), fang);
        var control = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(Roll), null, monsterSkills: [fang]);

        Assert.True(PoisonTicks(control, 3));
        Assert.Equal(2, cleansed.Events.OfType<RoundEvent>().Last(start => start.AtSeconds <= CleanseEvent(cleansed).AtSeconds).Round);
        Assert.False(PoisonTicks(cleansed, 3));
        Assert.False(PoisonTicks(cleansed, 4));
    }

    // 對象是我方的能力增減不是減益：怪物把自己（沒有夥伴）的物理傷害降 20% 的那一招，不在落在主角身上的減益裡
    [Fact]
    public void A_change_on_the_casters_own_side_is_not_a_harmful_effect()
    {
        var caster = new SkillCaster(Monster(), [Support("drone", 1, new StatChangeEffect(SkillTarget.OwnSide, SkillStat.PhysicalDamage, -20, null, null, Rounds: 3))])
            { Target = CombatSide.Player };
        Assert.Single(caster.CastBeforeAttack(100_000, 100, new ScriptedRandom(0.0)));

        Assert.Empty(caster.AfflictionsOn(CombatSide.Player));
    }

    // 規格「Within a kind the longer one goes first」：命中值 −30%（剩 4 回合）先解、護甲 −20%（剩 2 回合）留著。
    // 命中值 700 對迴避值 1000 的命中率約 61.4%，擲 65 不中；恢復成 70% 就打中
    [Fact]
    public void Within_a_kind_the_longer_one_goes_first()
    {
        var outcome = Run(Cleanse(1),
            Support("blind", 1, Lower(SkillStat.HitRating, -30, rounds: 5)), Support("break", 2, Lower(SkillStat.PhysicalArmor, -20, rounds: 3)));

        Assert.False(AttackBy(outcome, 1, CombatSide.Player).Hit);
        Assert.True(AttackBy(outcome, 2, CombatSide.Player).Hit);
        Assert.Equal(111, AttackBy(outcome, 2, CombatSide.Monster).Damage);
    }

    // 一個效果算一個：對手一招同時降兩項能力，解一次只解掉清單裡的第一項（命中值），護甲照樣被降
    [Fact]
    public void One_effect_of_a_skill_counts_as_one()
    {
        var outcome = Run(Cleanse(1), Support("curse", 1, Lower(SkillStat.HitRating, -30, rounds: 3), Lower(SkillStat.PhysicalArmor, -20, rounds: 3)));

        Assert.True(AttackBy(outcome, 2, CombatSide.Player).Hit);
        Assert.Equal(111, AttackBy(outcome, 2, CombatSide.Monster).Damage);
    }

    // 規格「An ended effect stops at once」：第 3 回合輔助階段才發動（HP 低於 98%：第 1、2 回合各被打 111，9778），
    // 第 3 回合怪物的一下照護甲 200 算
    [Fact]
    public void An_ended_effect_stops_at_once()
    {
        var outcome = Run(Cleanse(1, below: 98), Support("break", 1, Lower(SkillStat.PhysicalArmor, -20, rounds: 5)));

        Assert.Equal([111, 111, 100], Enumerable.Range(1, 3).Select(round => AttackBy(outcome, round, CombatSide.Monster).Damage));
        Assert.Equal(3, outcome.Events.OfType<RoundEvent>().Last(start => start.AtSeconds <= CleanseEvent(outcome).AtSeconds).Round);
    }

    // 規格「The opposing skill does not come back sooner」：冷卻 2、持續 4 回合的那一招，第 2 回合被解除後，第 3、4 回合仍不發動，第 5 回合才再發動
    [Fact]
    public void The_opposing_skill_does_not_come_back_sooner()
    {
        var outcome = Run(Cleanse(1), Support("break", 1, cooldown: 2, Lower(SkillStat.PhysicalArmor, -20, rounds: 4)));

        bool MonsterCasts(int round) => Round(outcome, round).OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Monster);
        Assert.Equal([true, false, false, false, true], Enumerable.Range(1, 5).Select(MonsterCasts));
        Assert.Equal(100, AttackBy(outcome, 2, CombatSide.Monster).Damage);
    }

    // 規格「Scaled reductions count and failed rolls do not」第一列：怪物精神 100 × −0.5 = 護甲 −50（150 時 114），解除後 100
    [Fact]
    public void A_scaled_reduction_is_ended()
    {
        var reduction = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, null, null, [new SkillScaling(SkillScalingBasis.Spirit, -0.5)], Rounds: 3);

        var outcome = WogBattle.Run(Player(), Monster(spirit: 100), [Cleanse(1)], null, new ScriptedRandom(Roll), null, monsterSkills: [Support("break", 1, reduction)]);

        Assert.Equal([114, 100], Enumerable.Range(1, 2).Select(round => AttackBy(outcome, round, CombatSide.Monster).Damage));
    }

    // 第二列：機率 50 的護甲 −20% 擲 66 沒中，本來就不在身上；解除減益照樣發動、其餘效果照常（回復 100）
    [Fact]
    public void A_failed_roll_is_never_in_force()
    {
        var outcome = Run(Cleanse(1), Support("break", 1, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 3) { Chance = 50 }));

        Assert.Equal([100, 100], Enumerable.Range(1, 2).Select(round => AttackBy(outcome, round, CombatSide.Monster).Damage));
        Assert.Equal(100, CleanseEvent(outcome).Heal);
    }

    // 規格「What is not ended」第一列：對手常駐的命中值 −10%（約 67.8%）留著，擲 69 仍打不中
    [Fact]
    public void An_always_on_reduction_stays()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Cleanse(1)], null, new ScriptedRandom(0.69), null,
            monsterSkills: [AlwaysOn("aura", Lower(SkillStat.HitRating, -10, rounds: 0))]);

        Assert.False(AttackBy(outcome, 2, CombatSide.Player).Hit);
        Assert.Equal(100, CleanseEvent(outcome).Heal);
    }

    // 第二列：對手常駐、只在開場 3 回合有效的護甲 −20%，第 2 回合留著
    [Fact]
    public void An_opening_rounds_reduction_stays()
    {
        var outcome = Run(Cleanse(1), AlwaysOn("ambush", new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 0) { OpeningRounds = 3 }));

        Assert.Equal(111, AttackBy(outcome, 2, CombatSide.Monster).Damage);
        Assert.Equal(100, CleanseEvent(outcome).Heal);
    }

    // 第三列：對手加在自己身上的物理傷害 +30%（260 打護甲 200 是 147）留著
    [Fact]
    public void The_opponents_own_increase_stays()
    {
        var outcome = Run(Cleanse(1), Support("rage", 1, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 30, null, null, Rounds: 3)));

        Assert.Equal(147, AttackBy(outcome, 2, CombatSide.Monster).Damage);
        Assert.Equal(100, CleanseEvent(outcome).Heal);
    }

    // 第四列：對手加在施放者身上、數值為正的護甲 +20%（240 時 91）留著；回復最多補滿，第 1 回合只少 91
    [Fact]
    public void A_positive_change_on_the_caster_stays()
    {
        var outcome = Run(Cleanse(1), Support("blessing", 1, Lower(SkillStat.PhysicalArmor, 20, rounds: 3)));

        Assert.Equal(91, AttackBy(outcome, 2, CombatSide.Monster).Damage);
        Assert.Equal(91, CleanseEvent(outcome).Heal);
    }

    // pet-combat：怪物身上有主角的護甲 −20% 與寵物的物理傷害 −50%，剩餘回合相同，怪物的解除減益先解主角的。
    // 寵物登場率 100、第 1 回合有動，接在主角之後施放；第 2 回合活力 100% 一定過。怪物第 1 回合起都打寵物（護甲 0）。
    // 第 2 回合：主角打護甲 200 的怪物 100（還在的話 111），怪物打寵物仍是 100（解掉的話 200）
    [Fact]
    public void The_players_effect_is_ended_before_the_pets()
    {
        var hero = Player() with { PhysicalDamage = Damage.Fixed(200) };
        var monster = Monster() with { PhysicalArmor = 200 };
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, 0, MaxManaPoints: 0, Damage.Fixed(10), MagicDamage: null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, [Support("weaken", 1, Lower(SkillStat.PhysicalDamage, -50, rounds: 3))], EntryPercent: 100);
        var monsterCleanse = Cleanse(1) with { Skill = Cleanse(1).Skill with { Id = "monster-cleanse" } };

        var outcome = WogBattle.Run(hero, monster, [Support("break", 1, Lower(SkillStat.PhysicalArmor, -20, rounds: 3))], null, new ScriptedRandom(Roll), pet,
            monsterSkills: [monsterCleanse]);

        Assert.Equal((111, 100), (AttackBy(outcome, 1, CombatSide.Player).Damage, AttackBy(outcome, 1, CombatSide.Monster).Damage));
        Assert.Contains(Round(outcome, 2).OfType<SkillEvent>(), cast => cast.SkillId == "monster-cleanse");
        Assert.Equal((100, 100), (AttackBy(outcome, 2, CombatSide.Player).Damage, AttackBy(outcome, 2, CombatSide.Monster).Damage));
    }
}
