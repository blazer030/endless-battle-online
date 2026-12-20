using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「The monster's effects on an opponent fall on its target of that round」與暈眩落在寵物的兩種情況。
// 寵物登場率 100（第 1 回合必登場、當回合有動）。三方戰鬥值相同（命中 70、暴擊 20、異常狀態抵抗 0 → 抵抗率 0），
// 擲 0.5：怪物敏捷高、先攻；都打中、不暴擊；滿 HP 一半以上的寵物活力會過
public class MonsterEffectTargetTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int hp = 10_000, int at = 10, int armor = 0) =>
        new(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int hp = 100_000, int? maxHp = null) =>
        new(hp, maxHp ?? hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(int hp = 1000, int at = 10, int armor = 0, double entry = 100, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10)
            { EntryRatings = Ratings }, skills, entry);

    // 機率 100 的技能；cooldown 0 的每回合都放
    private static EquippedSkill Skill(string id, SkillTiming timing, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, timing, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, 1);

    // 機率 100、冷卻 10 的攻擊技能：照物理傷害的 percent% 打 hits 下，每下打中帶 onHit
    private static EquippedSkill Bite(int hits, double percent, params SkillEffect[] onHit) =>
        new(new SkillDefinition("bite", "撕咬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null) { OnHit = onHit }] }]) { Role = SkillRole.Attack }, 1, 1);

    private static SkillEffect Poison(double ratio, int rounds) => new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, ratio)], rounds);

    private static BattleOutcome Run(CombatantState hero, CombatantState monster, BattlePet? pet, IReadOnlyList<EquippedSkill>? monsterSkills = null,
        IReadOnlyList<EquippedSkill>? heroSkills = null, ScriptedRandom? random = null) =>
        WogBattle.Run(hero, monster, heroSkills ?? [], null, random ?? new ScriptedRandom(0.5), pet, monsterSkills: monsterSkills);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static IEnumerable<AttackEvent> AttacksBy(IEnumerable<BattleEvent> events, CombatSide attacker) =>
        events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker);

    // 規格「Poison lands on the pet that took the bite」：第 1 回合咬在寵物身上（25）帶毒 25，第 2 回合開頭扣寵物 25，主角不掉血
    [Fact]
    public void Poison_lands_on_the_pet_that_took_the_bite()
    {
        var outcome = Run(Hero(), Monster(at: 25), Pet(), [Bite(1, 100, Poison(1, 3))]);

        var tick = Round(outcome, 2).OfType<SkillEvent>().First(skill => skill.Lasting);
        Assert.Equal((CombatSide.Monster, CombatSide.Pet, 25, (int?)950), (tick.Caster, tick.Opponent, tick.Damage, tick.OpponentHealthPointsAfter));
        Assert.DoesNotContain(Round(outcome, 2).Concat(Round(outcome, 3)).Concat(Round(outcome, 4)), battleEvent => battleEvent is SkillEvent { Lasting: true, Opponent: CombatSide.Player });
    }

    // 規格「A layered poison is applied to the hero and then to the pet」：怪物 SP 20、每次 10、冷卻 1，只在第 1、3 回合施放，每次 1 層 25、4 回合。
    // 寵物登場率 50：第 1 回合擲 0.5 沒登場（怪物打主角），第 2 回合的登場擲骰（第 11 個亂數）擲 0.1 登場，第 3 回合活力過、怪物打寵物。
    // 第 4 回合主角與寵物各掉 25、各 1 層；主角的最後一跳在第 5 回合，寵物的跳到第 7 回合
    [Fact]
    public void A_layered_poison_is_applied_to_the_hero_and_then_to_the_pet()
    {
        var poison = new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], 4) { Layers = new DamageOverTimeLayers(1, 5) };
        var bite = new EquippedSkill(new SkillDefinition("bite", "撕咬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [poison] }] }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = Run(Hero(), Monster(at: 25) with { ManaPoints = 20, MaxManaPoints = 20 }, Pet(entry: 50), [bite],
            random: new ScriptedRandom(0.5, [.. Enumerable.Repeat(0.5, 10), 0.1]));

        var ticks = outcome.Events.OfType<SkillEvent>().Where(skill => skill is { Lasting: true, SkillId: "bite" }).ToList();
        Assert.Equal([(CombatSide.Player, 25, (int?)1), (CombatSide.Pet, 25, (int?)1)],
            Round(outcome, 4).OfType<SkillEvent>().Where(skill => skill.Lasting).Select(skill => (skill.Opponent!.Value, skill.Damage, skill.Layers)));
        Assert.Equal(4, ticks.Count(tick => tick.Opponent == CombatSide.Player));
        Assert.DoesNotContain(Round(outcome, 6), battleEvent => battleEvent is SkillEvent { Lasting: true, Opponent: CombatSide.Player });
        Assert.Contains(Round(outcome, 7), battleEvent => battleEvent is SkillEvent { Lasting: true, Opponent: CombatSide.Pet });
    }

    // 規格「Armor broken on the pet leaves the hero's armor alone」：第 1 回合咬在寵物身上，破甲 50% 掛在寵物上；
    // 600 的一下對護甲 100 的寵物是 600²÷700 = 514，寵物剩 486（48.6%），第 2 回合活力擲 0.5 沒過、怪物打主角：仍照主角的護甲 100 算 514
    [Fact]
    public void Armor_broken_on_the_pet_leaves_the_hero_armor_alone()
    {
        var sunder = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -50, null, null, Rounds: 3);

        var outcome = Run(Hero(armor: 100), Monster(at: 600), Pet(armor: 100), [Bite(1, 100, sunder)]);

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is PetIdleEvent);
        var hit = AttacksBy(Round(outcome, 2), CombatSide.Monster).Single();
        Assert.Equal((CombatSide.Player, 514), (hit.Target, hit.Damage));
    }

    // 規格「A silenced pet casts nothing and the hero still casts」：第 1 回合咬在寵物身上沉默 2 回合；第 2 回合寵物有動但不放技能、照常普攻，主角照常施放
    [Fact]
    public void Silenced_pet_casts_nothing_and_the_hero_still_casts()
    {
        var howl = Skill("howl", SkillTiming.BeforeAttack, 0, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0));
        var shout = Skill("shout", SkillTiming.BeforeAttack, 0, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0));

        var outcome = Run(Hero(), Monster(), Pet(skills: howl), [Bite(1, 100, new SilenceEffect(100, Rounds: 2))], heroSkills: [shout]);

        var second = Round(outcome, 2);
        Assert.DoesNotContain(second, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet } or PetIdleEvent);
        Assert.Single(AttacksBy(second, CombatSide.Pet));
        Assert.Contains(second, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "shout" });
    }

    // 規格「An attack skill's direct damage falls on the target」：怪物攻擊技能削減 10% 目前 HP，落在這回合有動的寵物身上
    [Fact]
    public void Attack_skill_percent_damage_falls_on_the_target()
    {
        var slash = new EquippedSkill(new SkillDefinition("slash", "裂傷", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(10, 0)])]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = Run(Hero(hp: 1000), Monster(at: 1), Pet(), [slash]);

        var cast = Round(outcome, 1).OfType<SkillEvent>().Single(skill => skill.Caster == CombatSide.Monster);
        Assert.Equal((CombatSide.Pet, 100, (int?)900), (cast.Opponent, cast.Damage, cast.OpponentHealthPointsAfter));
        Assert.DoesNotContain(Round(outcome, 1), battleEvent => battleEvent is AttackEvent { Target: CombatSide.Player });
    }

    // 規格「A support-phase weakening falls on the pet that acts」：輔助階段的物理傷害 −50% 落在寵物：寵物 100 的一下變 50，主角照打 100
    [Fact]
    public void Support_phase_weakening_falls_on_the_pet_that_acts()
    {
        var weaken = Skill("weaken", SkillTiming.BeforeAttack, 10, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, Rounds: 3));

        var outcome = Run(Hero(at: 100), Monster(), Pet(at: 100), [weaken]);

        var first = Round(outcome, 1);
        Assert.Equal(CombatSide.Pet, first.OfType<SkillEvent>().Single(skill => skill.Caster == CombatSide.Monster).Opponent);
        Assert.Equal(50, AttacksBy(first, CombatSide.Pet).Single().Damage);
        Assert.Equal(100, AttacksBy(first, CombatSide.Player).Single().Damage);
    }

    // 規格「A support-phase weakening falls on the hero when the pet is skipped」：怪物 HP 低於一半才放。第 1 回合主角 1000、寵物 100 把怪物
    // 從 5500 打到 4400（44%），怪物 600 把寵物打到 400；第 2 回合寵物活力沒過，削弱落在主角：主角那一下只剩 500
    [Fact]
    public void Support_phase_weakening_falls_on_the_hero_when_the_pet_is_skipped()
    {
        var weaken = new EquippedSkill(new SkillDefinition("weaken", "weaken", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 50), new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, Rounds: 3)])]), 1, 1);

        var outcome = Run(Hero(at: 1000), Monster(at: 600, hp: 5500, maxHp: 10_000), Pet(at: 100), [weaken]);

        var second = Round(outcome, 2);
        Assert.Contains(second, battleEvent => battleEvent is PetIdleEvent);
        Assert.Equal(CombatSide.Player, second.OfType<SkillEvent>().Single(skill => skill.Caster == CombatSide.Monster).Opponent);
        Assert.Equal(500, AttacksBy(second, CombatSide.Player).Single().Damage);
    }

    // 規格「A round-end effect falls on the hero after the pet fell」：寵物 100 被怪物 200 的一下打倒，回合末削減 10% 落在主角（1000 → 900）
    [Fact]
    public void Round_end_effect_falls_on_the_hero_after_the_pet_fell()
    {
        var curse = Skill("curse", SkillTiming.RoundEnd, 10, new PercentDamageEffect(10, 0));

        var outcome = Run(Hero(hp: 1000), Monster(at: 200), Pet(hp: 100), [curse]);

        var first = Round(outcome, 1);
        Assert.Contains(first, battleEvent => battleEvent is PetDefeatEvent);
        var cast = first.OfType<SkillEvent>().Single(skill => skill.Caster == CombatSide.Monster);
        Assert.Equal((CombatSide.Player, 100, (int?)900), (cast.Opponent, cast.Damage, cast.OpponentHealthPointsAfter));
    }

    // 規格「A pet stunned in the round it is the target loses its strike and stays the target」：怪物先攻，第一下打中寵物、暈 1 回合；
    // 第二下仍打寵物，主角出手後記寵物被暈的出手，這回合沒有待機
    [Fact]
    public void Pet_stunned_in_its_target_round_loses_its_strike_and_stays_the_target()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [Bite(2, 100, new StunEffect(100, Rounds: 1))]);

        var first = Round(outcome, 1);
        Assert.Equal([CombatSide.Pet, CombatSide.Pet], AttacksBy(first, CombatSide.Monster).Select(hit => hit.Target));
        var hero = first.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        var pet = first.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet, Stunned: true });
        Assert.True(hero >= 0 && pet > hero);
        Assert.False(((AttackEvent)first[hero]).Stunned);
        Assert.DoesNotContain(first, battleEvent => battleEvent is PetIdleEvent);
    }

    // 規格「A pet already stunned when the round begins does not roll vigor」：暈 2 回合掛在寵物上；第 2 回合寵物步驟先擲暈眩，暈了記待機（Stunned true）、
    // 不擲活力，怪物改打主角。跟暈眩落空時（機率 100 改成擲不到的寵物滿 HP 也會擲一次活力）相比，少的就是活力那一顆
    [Fact]
    public void Pet_already_stunned_at_round_start_does_not_roll_vigor()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [Bite(1, 100, new StunEffect(100, Rounds: 2))]);

        var second = Round(outcome, 2);
        Assert.Equal(new PetIdleEvent(second[0].AtSeconds, "小白", Stunned: true), second[0]);
        Assert.DoesNotContain(second, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet } or AttackEvent { Attacker: CombatSide.Pet });
        Assert.All(AttacksBy(second, CombatSide.Monster), hit => Assert.Equal(CombatSide.Player, hit.Target));
    }

    // 寵物步驟擲過延續的暈眩、沒暈到，這回合寵物出手前不再擲同一個。寵物的異常狀態抵抗 100 對精神 10 → 抵抗率 54.5%，機率 100 剩 45.5，擲 0.5 永遠暈不到。
    // 暈 2 回合（第 2 回合寵物步驟擲一次）跟暈 1 回合（第 2 回合不擲）相比，整場只多那一顆（主角每回合 100，撕咬冷卻好之前就打完）
    [Fact]
    public void Carried_stun_rolled_at_the_pet_step_is_not_rolled_again_before_the_strike()
    {
        var carried = new ScriptedRandom(0.5);
        var single = new ScriptedRandom(0.5);
        BattlePet Resistant() => Pet() with { State = Pet().State with { EntryRatings = Ratings with { StatusResistance = 100 } } };

        Run(Hero(at: 100), Monster(hp: 1000), Resistant(), [Bite(1, 100, new StunEffect(100, Rounds: 2))], random: carried);
        Run(Hero(at: 100), Monster(hp: 1000), Resistant(), [Bite(1, 100, new StunEffect(100, Rounds: 1))], random: single);

        Assert.Equal(single.Consumed + 1, carried.Consumed);
    }

    // 規格「A stun triggered on the hero does not stop the pet」：第 1 回合寵物沒登場（擲 0.99），怪物咬主角、暈 2 回合；
    // 第 2 回合寵物登場（擲 0.5 < 60），主角的出手被暈，寵物照常出手
    [Fact]
    public void Stun_triggered_on_the_hero_does_not_stop_the_pet()
    {
        var outcome = Run(Hero(), Monster(), Pet(entry: 60), [Bite(1, 100, new StunEffect(100, Rounds: 2))], random: new ScriptedRandom(0.5, 0.99));

        Assert.True(AttacksBy(Round(outcome, 1), CombatSide.Monster).Single().Target == CombatSide.Player);
        var second = Round(outcome, 2);
        Assert.Contains(second, battleEvent => battleEvent is PetEnterEvent);
        Assert.True(AttacksBy(second, CombatSide.Player).Single().Stunned);
        Assert.False(AttacksBy(second, CombatSide.Pet).Single().Stunned);
    }

    // 規格「Poison brings the pet down at the start of a round」：寵物 100 被咬 80、帶毒 80；第 2 回合開頭毒把剩 20 的寵物打倒，
    // 記怪物的持續傷害（對寵物）再記寵物倒下，戰鬥繼續，這回合不擲登場也不擲活力
    [Fact]
    public void Poison_brings_the_pet_down_at_round_start_and_the_fight_goes_on()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 100), [Bite(1, 100, Poison(1, 3))]);

        var second = Round(outcome, 2);
        Assert.Equal(CombatSide.Pet, Assert.IsType<SkillEvent>(second[0]).Opponent);
        Assert.True(((SkillEvent)second[0]).Lasting);
        Assert.IsType<PetDefeatEvent>(second[1]);
        Assert.DoesNotContain(second, battleEvent => battleEvent is PetIdleEvent or PetEnterEvent);
        Assert.All(AttacksBy(second, CombatSide.Monster), hit => Assert.Equal(CombatSide.Player, hit.Target));
        Assert.Contains(outcome.Events, battleEvent => battleEvent is RoundEvent { Round: 3 });
    }

    // 規格「The effects on a fallen pet stop」：第 1 回合咬 100、毒 100 掛在寵物上 4 回合；第 2 回合扣毒後寵物 800、活力過，被怪物 1000 打倒；
    // 之後的回合（毒原本還有兩跳）不再記那個毒
    [Fact]
    public void Effects_on_a_fallen_pet_stop()
    {
        var outcome = Run(Hero(), Monster(at: 1000), Pet(), [Bite(1, 10, Poison(0.1, 4))]);

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { Lasting: true, Opponent: CombatSide.Pet });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is PetDefeatEvent);
        Assert.DoesNotContain(Round(outcome, 3).Concat(Round(outcome, 4)), battleEvent => battleEvent is SkillEvent { Lasting: true });
    }

    // 沒帶寵物時每一樣對手效果都落在主角，擲骰順序與改版前相同（用掉的亂數與事件數在改版前量得；
    // 改版前 173 筆事件，之後撕咬命中後只留下毒與暈眩的觸發也記一筆，多 4 筆）
    [Fact]
    public void No_pet_resolves_every_effect_against_the_hero_with_the_same_random_numbers()
    {
        var seeded = new SeededRandom(11);
        var random = new ScriptedRandom(0.5, [.. Enumerable.Range(0, 5000).Select(_ => seeded.NextDouble())]);
        EquippedSkill[] monsterSkills =
        [
            Bite(2, 60, Poison(0.2, 3), new StunEffect(30, Rounds: 1)),
            Skill("weaken", SkillTiming.BeforeAttack, 4, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -30, null, null, Rounds: 2), new SilenceEffect(40, Rounds: 1)),
            Skill("curse", SkillTiming.RoundEnd, 3, new PercentDamageEffect(5, 0)),
        ];
        var shout = Skill("shout", SkillTiming.BeforeAttack, 2, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 1));

        var outcome = Run(Hero(hp: 3000, at: 60, armor: 20), Monster(at: 50, hp: 2500), pet: null, monsterSkills, heroSkills: [shout], random: random);

        Assert.All(outcome.Events.OfType<SkillEvent>().Where(skill => skill.Caster == CombatSide.Monster && skill.Opponent is not null),
            skill => Assert.Equal(CombatSide.Player, skill.Opponent));
        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, Lasting: true });
        Assert.Contains(outcome.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player, Stunned: true });
        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, SilenceRounds: > 0 });
        Assert.Equal(4, outcome.Events.Count(battleEvent => battleEvent is SkillEvent { Triggered: true, SkillId: "bite", Damage: 0 }));
        Assert.Equal((276, 177, 40), (random.Consumed, outcome.Events.Count, outcome.Rounds));
    }

    // 怪物 HP 低於 99% 才放的輔助技能：暈 1 回合（第 1 回合輔助階段時怪物滿 HP，不會放）
    private static EquippedSkill Daze() =>
        new(new SkillDefinition("daze", "震懾", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 99), new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(100, Rounds: 1)])]),
            1, 1);

    // 缺陷：寵物步驟擲過延續的暈眩（40%，擲 0.5 沒暈）之後，這回合才生效的另一個暈眩在寵物出手前沒擲，寵物照常出手。
    // 第 1 回合咬寵物掛上暈 2 回合 40%；主角 2000 把怪物打到 98%；第 2 回合怪物的震懾（100%）落在這回合的目標寵物身上
    [Fact]
    public void Stun_started_after_the_pet_step_takes_the_pet_strike()
    {
        var outcome = Run(Hero(at: 2000), Monster(), Pet(), [Bite(1, 100, new StunEffect(40, Rounds: 2)), Daze()]);

        Assert.True(Assert.Single(AttacksBy(Round(outcome, 2), CombatSide.Pet)).Stunned);
    }

    // 規格 pet-combat「A pet that acts casts and strikes as a combatant of its own」：只有寵物步驟擲過的那一個不再擲；
    // 第 2 回合寵物步驟先擲延續的暈眩（沒暈）、活力過了，震懾接著落在寵物身上，寵物出手時擲震懾而暈
    [Fact]
    public void Only_the_stun_rolled_at_the_pet_step_is_skipped_before_the_strike()
    {
        var outcome = Run(Hero(at: 2000), Monster(), Pet(), [Bite(1, 100, new StunEffect(40, Rounds: 2)), Daze()]);

        var second = Round(outcome, 2);
        Assert.DoesNotContain(second, battleEvent => battleEvent is PetIdleEvent);
        Assert.Contains(second, battleEvent => battleEvent is SkillEvent { SkillId: "daze", Opponent: CombatSide.Pet });
        Assert.False(Assert.Single(AttacksBy(Round(outcome, 1), CombatSide.Pet)).Stunned);
    }

    // 缺陷：命中後只有沉默的效果沒有回復或傷害，不記事件，戰鬥紀錄看不到寵物被沉默
    [Fact]
    public void Silence_on_hit_is_recorded_on_the_pet()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [Bite(1, 100, new SilenceEffect(100, Rounds: 2))]);

        var silence = Assert.Single(Round(outcome, 1).OfType<SkillEvent>(), skill => skill.Triggered);
        Assert.Equal((CombatSide.Monster, CombatSide.Pet, 2, 0), (silence.Caster, silence.Opponent, silence.SilenceRounds, silence.Damage));
    }

    // 規格「The monster's effects on an opponent fall on its target of that round」：命中後只留下持續效果（破甲）也記一筆，記在受影響的寵物
    [Fact]
    public void Lasting_effect_on_hit_is_recorded_on_the_pet()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [Bite(1, 100, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -50, null, null, Rounds: 2))]);

        var broken = Assert.Single(Round(outcome, 1).OfType<SkillEvent>(), skill => skill.Triggered);
        Assert.Equal((CombatSide.Pet, 0), (broken.Opponent, broken.Damage));
    }

    // 怪物 HP 低於 99% 才放的輔助技能：持續傷害 3 回合（落在這回合的目標）
    private static EquippedSkill Seep() =>
        new(new SkillDefinition("seep", "滲毒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 99), new SkillCondition(SkillConditionKind.Chance, 100)], [], [Poison(0.01, 3)])]),
            1, 1);

    // 規格 battle-turn-flow「The pet's poison is settled after the player's」：第 1 回合咬寵物（600 → 剩 400）帶毒；第 2 回合寵物 40% 活力沒過、怪物打主角，
    // 滲毒落在主角身上。第 3 回合開頭兩邊的毒都跳：先主角、再寵物（撕咬排在技能欄前面也一樣）
    [Fact]
    public void Poison_on_the_hero_ticks_before_poison_on_the_pet()
    {
        var outcome = Run(Hero(at: 2000), Monster(at: 600), Pet(), [Bite(1, 100, Poison(0.01, 3)), Seep()]);

        Assert.Equal([CombatSide.Player, CombatSide.Pet],
            Round(outcome, 3).OfType<SkillEvent>().Where(tick => tick is { Lasting: true, Caster: CombatSide.Monster }).Select(tick => tick.Opponent!.Value));
    }

    // 規格 monster-skills「A debuff from a hit on the pet does not lower the player's stat」：咬在寵物身上的物理傷害 -50% 只算寵物的，
    // 主角這回合的一下跟沒有這個效果時一樣
    [Fact]
    public void Debuff_from_a_hit_on_the_pet_leaves_the_hero_attack_alone()
    {
        var weaken = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, Rounds: 3);

        var weakened = Run(Hero(at: 100), Monster(), Pet(), [Bite(1, 100, weaken)]);
        var plain = Run(Hero(at: 100), Monster(), Pet(), [Bite(1, 100)]);

        int HeroDamage(BattleOutcome outcome) => AttacksBy(Round(outcome, 1), CombatSide.Player).Single().Damage;
        Assert.Equal(HeroDamage(plain), HeroDamage(weakened));
        Assert.True(AttacksBy(Round(weakened, 1), CombatSide.Pet).Single().Damage < AttacksBy(Round(plain, 1), CombatSide.Pet).Single().Damage);
    }

    // 規格 skill-strikes「Armor broken on the pet does not count for a hit on the player」：3 下、每下破甲 20%；寵物與主角護甲都 100。
    // 第一下照 100 算 600²÷700 = 514，第二下照 80 算 600²÷680 = 529、剛好打倒 1043 HP 的寵物，第三下改打主角、照主角的 100 算 514
    [Fact]
    public void Armor_broken_on_the_pet_does_not_count_for_the_hit_on_the_hero()
    {
        var outcome = Run(Hero(armor: 100), Monster(at: 600), Pet(hp: 1043, armor: 100),
            [Bite(3, 100, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -20, null, null, Rounds: 3))]);

        Assert.Equal([(CombatSide.Pet, 514), (CombatSide.Pet, 529), (CombatSide.Player, 514)],
            AttacksBy(Round(outcome, 1), CombatSide.Monster).Select(hit => (hit.Target, hit.Damage)));
    }
}
