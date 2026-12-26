using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 battle-turn-flow「An action is thrown in full at the target it began with」。
// 三方戰鬥值相同（命中 70、暴擊 20），擲 0.5：敏捷高的先攻、都打中、不暴擊；護甲 0 時傷害不減
public class ActionFinishTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int hp = 10_000, int maxHp = 10_000, int at = 10, int agility = 100) =>
        new(hp, maxHp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, agility, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int hp = 100_000, int at = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 50, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    // 只發動一次的攻擊技能：一筆、照物理傷害打 hits 下
    private static EquippedSkill Strikes(int hits, IReadOnlyList<SkillEffect>? onHit = null, params SkillEffect[] effects) =>
        new(new SkillDefinition("flurry", "亂擊", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [Always], [], effects)
        {
            Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null) { OnHit = onHit ?? [] }],
        }]) { Role = SkillRole.Attack }, 1, 1);

    private static List<AttackEvent> HitsBy(BattleOutcome outcome, CombatSide side) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == side)];

    // 規格「Three hits on a monster that falls to the first」與 skill-strikes「The hits go on after the defender falls」
    [Fact]
    public void Three_hits_on_a_monster_that_falls_to_the_first()
    {
        var outcome = WogBattle.Run(Hero(at: 8000), Monster(hp: 100), [Strikes(3)], null, new ScriptedRandom(0.5));

        var hits = HitsBy(outcome, CombatSide.Player);
        Assert.Equal([(8000, 0), (8000, 0), (8000, 0)], hits.Select(hit => (hit.Damage, hit.TargetHealthPointsAfter)));
        Assert.Equal(new DefeatEvent(hits[2].AtSeconds, CombatSide.Monster), outcome.Events[^1]);
        Assert.Equal(1.0 / 3, hits[2].AtSeconds - hits[0].AtSeconds, 6);
    }

    // 物理命中後（每下一次）回復那一下傷害的 percent%
    private static EquippedSkill Drain(double percent) =>
        new(new SkillDefinition("drain", "吸血", SkillType.Passive, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 0, [], [], [new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: percent, 0)])]), 1, 2);

    // 規格「A restore reads the damage of the hit」：怪物只剩 100，每下照 8000 的 10% 回 800
    [Fact]
    public void A_restore_reads_the_damage_of_the_hit()
    {
        var outcome = WogBattle.Run(Hero(hp: 5000, at: 8000), Monster(hp: 100), [Strikes(3), Drain(10)], null, new ScriptedRandom(0.5));

        Assert.Equal([800, 800, 800], outcome.Events.OfType<SkillEvent>().Where(cast => cast.SkillId == "drain").Select(cast => cast.Heal));
        Assert.Equal(7400, outcome.Player.HealthPoints);
    }

    // 倒下後才打的那一筆，命中後效果照常生效（回復那一下 100 的 50%）
    [Fact]
    public void An_on_hit_effect_after_the_fall_still_works()
    {
        var skill = Strikes(1);
        var level = skill.Skill.LevelAt(1);
        var strike = level.Strikes[0];
        var second = strike with { OnHit = [new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)] };
        skill = skill with { Skill = skill.Skill with { Levels = [level with { Strikes = [strike, second] }] } };

        var outcome = WogBattle.Run(Hero(hp: 5000, at: 100), Monster(hp: 100), [skill], null, new ScriptedRandom(0.5));

        Assert.Equal(50, Assert.Single(outcome.Events.OfType<SkillEvent>(), cast => cast.Triggered).Heal);
    }

    // 疊層在倒下後的幾下照加：每打中一下物理傷害 +100%，三下是 100、200、300
    [Fact]
    public void Layers_go_on_after_the_fall()
    {
        var momentum = new EquippedSkill(new SkillDefinition("momentum", "越戰越勇", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, 0) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 5) }])]), 1, 2);

        var outcome = WogBattle.Run(Hero(at: 100), Monster(hp: 100), [Strikes(3), momentum], null, new ScriptedRandom(0.5));

        Assert.Equal([100, 200, 300], HitsBy(outcome, CombatSide.Player).Select(hit => hit.Damage));
    }

    // 等出手打完的效果看整次出手：第一下就打倒，三下的傷害合計 300 的 50% 仍回復 150
    [Fact]
    public void An_effect_waiting_for_the_strikes_reads_the_whole_action()
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0) { When = SkillEffectWhen.AllStrikesHit };

        var outcome = WogBattle.Run(Hero(hp: 5000, at: 100), Monster(hp: 100), [Strikes(3, effects: restore)], null, new ScriptedRandom(0.5));

        Assert.Equal(150, Assert.Single(outcome.Events.OfType<SkillEvent>(), cast => cast.Triggered).Heal);
    }

    // 規格「The hero falls to the first of three hits」
    [Fact]
    public void The_hero_falls_to_the_first_of_three_hits()
    {
        var outcome = WogBattle.Run(Hero(hp: 50, agility: 10), Monster(at: 80), [], null, new ScriptedRandom(0.5), pet: null, monsterSkills: [Strikes(3)]);

        var hits = HitsBy(outcome, CombatSide.Monster);
        Assert.Equal([(CombatSide.Player, 80, 0), (CombatSide.Player, 80, 0), (CombatSide.Player, 80, 0)], hits.Select(hit => (hit.Target, hit.Damage, hit.TargetHealthPointsAfter)));
        Assert.Equal(new DefeatEvent(hits[2].AtSeconds, CombatSide.Player), outcome.Events[^1]);
    }

    private static EquippedSkill Passive(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    // 規格「A fallen holder does not reflect」；倒下的一方也不撐住第二次、不被救回
    [Fact]
    public void A_fallen_side_does_not_answer()
    {
        var hero = new[] { Passive("thorns", new ReflectEffect(50, 0)), Passive("rescue", new RescueEffect(HitPointsBelow: 50, PercentOfMaximumHitPoints: 50, Uses: 1)) };

        var outcome = WogBattle.Run(Hero(hp: 50, agility: 10), Monster(at: 80), hero, null, new ScriptedRandom(0.5), pet: null, monsterSkills: [Strikes(3)]);

        Assert.Equal(3, HitsBy(outcome, CombatSide.Monster).Count);
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player });
        Assert.Equal(0, outcome.Player.HealthPoints);
    }

    // 規格「A fallen target pays nothing with its SP」：第一下 80 有一半扣 SP、HP 40 歸零，後兩下照 80 記、SP 不再減少
    [Fact]
    public void A_fallen_side_takes_no_share_from_skill_points()
    {
        var hero = Hero(hp: 40, agility: 10) with { ManaPoints = 1000, MaxManaPoints = 1000 };

        var outcome = WogBattle.Run(hero, Monster(at: 80), [Passive("ward", new DamageToSkillPointsEffect(50, 0))], null, new ScriptedRandom(0.5), pet: null, monsterSkills: [Strikes(3)]);

        Assert.Equal([(40, 40), (80, 0), (80, 0)], HitsBy(outcome, CombatSide.Monster).Select(hit => (hit.Damage, hit.TargetManaPointsLoss)));
    }

    // 規格「The attacker falls to a reflection」：怪物 30 HP，第一下 100 被反射 50 打倒，後兩下不打、不用亂數
    [Fact]
    public void The_attacker_falls_to_a_reflection()
    {
        var random = new ScriptedRandom(0.5);
        var single = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(Hero(agility: 10), Monster(hp: 30, at: 100), [Passive("thorns", new ReflectEffect(50, 0))], null, random, pet: null, monsterSkills: [Strikes(3)]);
        WogBattle.Run(Hero(agility: 10), Monster(hp: 30, at: 100), [Passive("thorns", new ReflectEffect(50, 0))], null, single, pet: null, monsterSkills: [Strikes(1)]);

        Assert.Single(HitsBy(outcome, CombatSide.Monster));
        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(single.Consumed, random.Consumed);
    }

    private static BattlePet Pet(int hp = 1000, int at = 10, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings },
            skills, EntryPercent: 100);

    // 規格「The monster's next action goes to the hero」：三下都打寵物，寵物倒下記在第三下之後，回合結束的技能落在主角
    [Fact]
    public void The_monsters_next_action_goes_to_the_hero()
    {
        var roundEnd = new EquippedSkill(new SkillDefinition("dusk", "暮色", SkillType.Active, SkillTiming.RoundEnd, "",
            [new SkillLevel(1, 0, 200, [Always], [], [new PercentDamageEffect(10, 0)])]) { Role = SkillRole.Support }, 1, 2);

        var outcome = WogBattle.Run(Hero(agility: 10), Monster(at: 80), [], null, new ScriptedRandom(0.5), Pet(hp: 30), monsterSkills: [Strikes(3), roundEnd]);

        var hits = HitsBy(outcome, CombatSide.Monster).Take(3).ToList();
        Assert.All(hits, hit => Assert.Equal((CombatSide.Pet, 0), (hit.Target, hit.TargetHealthPointsAfter)));
        var events = outcome.Events.ToList();
        Assert.Equal(new PetDefeatEvent(hits[2].AtSeconds, "小白"), events[events.IndexOf(hits[2]) + 1]);
        Assert.Equal((CombatSide.Player, 1000), events.OfType<SkillEvent>().Where(cast => cast.SkillId == "dusk").Select(cast => (cast.Opponent!.Value, cast.Damage)).First());
    }

    // 寵物打怪物也打完：怪物 20 HP，寵物的三下都記
    [Fact]
    public void The_pets_strikes_go_on_after_the_monster_falls()
    {
        var outcome = WogBattle.Run(Hero(at: 0), Monster(hp: 20), [], null, new ScriptedRandom(0.5), Pet(at: 50, skills: Strikes(3)));

        var hits = HitsBy(outcome, CombatSide.Pet);
        Assert.Equal([(50, 0), (50, 0), (50, 0)], hits.Select(hit => (hit.Damage, hit.TargetHealthPointsAfter)));
        Assert.Equal(new DefeatEvent(hits[2].AtSeconds, CombatSide.Monster), outcome.Events[^1]);
    }

    // 怪物已經倒在主角的出手下，寵物照樣補一下；怪物的倒下記在補的那一下之後
    [Fact]
    public void The_pet_still_adds_its_hit_after_the_monster_falls()
    {
        var outcome = WogBattle.Run(Hero(at: 100), Monster(hp: 50), [Strikes(1, effects: new PetAssistEffect(100))], null, new ScriptedRandom(0.5), Pet(at: 40));

        var assist = Assert.Single(HitsBy(outcome, CombatSide.Pet));
        Assert.Equal((40, 0), (assist.Damage, assist.TargetHealthPointsAfter));
        Assert.Equal(new DefeatEvent(assist.AtSeconds, CombatSide.Monster), outcome.Events[^1]);
    }

    // 攻擊技能發動時的效果就把對手削到 0，出手清單照打
    [Fact]
    public void The_strikes_are_thrown_after_the_activation_fells_the_target()
    {
        var outcome = WogBattle.Run(Hero(at: 100), Monster(hp: 50), [Strikes(3, effects: new PercentDamageEffect(100, 0))], null, new ScriptedRandom(0.5));

        Assert.Equal(3, HitsBy(outcome, CombatSide.Player).Count);
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    // 延遲出手落下：怪物打寵物的三下在寵物倒下後照打牠，之後才記寵物倒下；這回合怪物接著打主角
    [Fact]
    public void Delayed_strikes_finish_on_the_pet_that_falls()
    {
        var delayed = Strikes(3);
        delayed = delayed with { Skill = delayed.Skill with { Levels = [delayed.Skill.LevelAt(1) with { StrikeDelayRounds = 1 }] } };

        // 第 1 回合的普通攻擊 80 把 100 HP 的寵物打到 20，第 2 回合開頭落下
        var outcome = WogBattle.Run(Hero(agility: 10), Monster(at: 80), [], null, new ScriptedRandom(0.25), Pet(hp: 100), monsterSkills: [delayed]);

        var second = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 3 }).ToList();
        var hits = second.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([CombatSide.Pet, CombatSide.Pet, CombatSide.Pet, CombatSide.Player], hits.Select(hit => hit.Target));
        Assert.Equal(new PetDefeatEvent(hits[2].AtSeconds, "小白"), second[second.IndexOf(hits[2]) + 1]);
    }
}
