using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The pet strikes along with an attack skill」與 battle-turn-flow「A round runs in a fixed order」的「The extra hit of the pet comes inside the player's action」。
// 三方戰鬥值相同（命中 70、暴擊 20、抵抗 0），護甲 0；擲 0.5 時都打中、不暴擊。寵物物理傷害 100、沒有魔法傷害、最大 HP 1000、登場率 100（第 1 回合就進場）
public class PetAssistTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int agility = 10) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int healthPoints = 1_000_000, int agility = 100, int evasion = 10) =>
        new(healthPoints, healthPoints, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: at, Intelligence: 10)
            { EntryRatings = Ratings with { Evasion = evasion } };

    private static BattlePet Pet(double entryPercent = 100, int healthPoints = 1000, IReadOnlyList<EquippedSkill>? skills = null) =>
        new("小白", new CombatantState(healthPoints, healthPoints, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills ?? [], EntryPercent: entryPercent);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    // 寵物 HP 不滿時才發動
    private static readonly SkillCondition PetHurt = new(SkillConditionKind.PetAbsentOrHitPointsBelow, 100);

    // 夾擊：一下物理傷害 100%（主角 10）、冷卻 200；assist 是 null 時沒有寵物補的一下
    private static EquippedSkill Pounce(PetAssistEffect? assist, SkillCondition? condition = null, params SkillEffect[] more) =>
        new(new SkillDefinition("pounce", "夾擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [condition ?? Always], [], [.. assist is null ? [] : new SkillEffect[] { assist }, .. more])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static List<AttackEvent> PetAttacksAfterHero(List<BattleEvent> events)
    {
        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        return [.. events.Skip(heroAttack + 1).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet)];
    }

    // 規格「The pet adds its hit」與「A pet that acts hits twice」：主角的攻擊事件之後是寵物補的一下（80），再來寵物自己的出手（100）
    [Fact]
    public void The_pet_adds_its_hit_and_then_strikes()
    {
        var events = Round(WogBattle.Run(Hero(), Monster(), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet()), 1);

        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        var extra = Assert.IsType<AttackEvent>(events[heroAttack + 1]);
        Assert.Equal((CombatSide.Pet, CombatSide.Monster, 80), (extra.Attacker, extra.Target, extra.Damage));
        Assert.Equal([80, 100], PetAttacksAfterHero(events).Select(attack => attack.Damage));
    }

    // battle-turn-flow「The extra hit of the pet comes inside the player's action」：主角先攻時，第 8 步是主角、寵物補的一下、寵物自己的出手、怪物
    [Fact]
    public void The_extra_hit_of_the_pet_comes_inside_the_players_action()
    {
        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(agility: 10), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet()), 1);

        Assert.Equal([(CombatSide.Player, 10), (CombatSide.Pet, 80), (CombatSide.Pet, 100), (CombatSide.Monster, 10)],
            events.OfType<AttackEvent>().Select(attack => (attack.Attacker, attack.Damage)));
    }

    // 規格「A skipped pet still adds its hit」：主角先攻；第 1 回合寵物被打到 300（30%），第 2 回合活力擲 0.5 沒過；
    // 主角那回合發動夾擊，寵物只補那一下（緊接在主角的出手後），怪物那回合打主角。寵物命中後的技能不因補的一下發動
    [Fact]
    public void A_skipped_pet_still_adds_its_hit()
    {
        var bite = new EquippedSkill(new SkillDefinition("bite", "追咬", SkillType.Active, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 0, [Always], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 8);

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(at: 700, agility: 10), [Pounce(new PetAssistEffect(80), PetHurt)], null, new ScriptedRandom(0.5), Pet(skills: [bite])), 2);

        Assert.Contains(events, battleEvent => battleEvent is PetIdleEvent { Stunned: false });
        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.Equal(CombatSide.Pet, Assert.IsType<AttackEvent>(events[heroAttack + 1]).Attacker);
        Assert.Single(events.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Pet);
        Assert.All(events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.Equal(CombatSide.Player, attack.Target));
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { SkillId: "bite" });
    }

    // 規格「The bonus looks at the pet's HP」的例表：補 120%、HP 高於 50% 時 +30%；主角先攻，第 1 回合怪物把寵物打到 600／500／100，第 2 回合發動
    [Theory]
    [InlineData(400, 156)]
    [InlineData(500, 120)]
    [InlineData(900, 120)]
    public void The_bonus_looks_at_the_pets_hit_points(int monsterAt, int damage)
    {
        var assist = new PetAssistEffect(120, Bonus: new PetAssistBonus(50, 30));

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(at: monsterAt, agility: 10), [Pounce(assist, PetHurt)], null, new ScriptedRandom(0.5), Pet()), 2);

        Assert.Equal(damage, PetAttacksAfterHero(events).First().Damage);
    }

    // 規格「A sure hit」：怪物的迴避讓物理的一下都打不中（命中率 10%，擲 0.5），alwaysHit 的一下照樣打中
    [Theory]
    [InlineData(true, true)]
    [InlineData(null, false)]
    public void A_sure_hit(bool? alwaysHit, bool lands)
    {
        var events = Round(WogBattle.Run(Hero(), Monster(evasion: 100_000), [Pounce(new PetAssistEffect(80, alwaysHit))], null, new ScriptedRandom(0.5), Pet()), 1);

        Assert.Equal(lands, PetAttacksAfterHero(events).First().Parts.Single().Hit);
    }

    // 規格「No pet on the field」：寵物在場外（登場率 0）、已經倒下（HP 5，第 1 回合被怪物打倒）時，沒有補的一下、也不為它擲骰
    [Theory]
    [InlineData(0, 1000)]
    [InlineData(100, 5)]
    public void No_extra_hit_without_a_pet_on_the_field(double entryPercent, int petHealthPoints)
    {
        var with = new ScriptedRandom(0.5);
        var without = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(Hero(), Monster(), [Pounce(new PetAssistEffect(80))], null, with, Pet(entryPercent, petHealthPoints));
        WogBattle.Run(Hero(), Monster(), [Pounce(null)], null, without, Pet(entryPercent, petHealthPoints));

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet, Damage: 80 });
    }

    // 同一個情境：同一次發動才擲進場的寵物不補（寵物步驟擲 0.99 沒進場、登場率 60，打中後擲 0.5 進場），只照常出手一次
    [Fact]
    public void A_pet_brought_in_by_the_same_activation_adds_no_hit()
    {
        var entry = new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit };
        var with = new ScriptedRandom(0.5, 0.99);
        var without = new ScriptedRandom(0.5, 0.99);

        var outcome = WogBattle.Run(Hero(), Monster(), [Pounce(new PetAssistEffect(80), null, entry)], null, with, Pet(60));
        WogBattle.Run(Hero(), Monster(), [Pounce(null, null, entry)], null, without, Pet(60));

        Assert.Equal(without.Consumed, with.Consumed);
        Assert.Equal([100], Round(outcome, 1).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet).Select(attack => attack.Damage));
    }

    // 規格「The monster falls to the hero's strike」：怪物 HP 5，主角那一下打倒牠，寵物照補、怪物的倒下記在補的那一下之後
    [Fact]
    public void The_monster_falls_to_the_heros_strike()
    {
        var outcome = WogBattle.Run(Hero(), Monster(healthPoints: 5), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet());

        Assert.Equal(CombatSide.Player, outcome.Winner);
        var assist = Assert.Single(outcome.Events.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Pet);
        Assert.Equal((80, 0), (assist.Damage, assist.TargetHealthPointsAfter));
        Assert.Equal(new DefeatEvent(assist.AtSeconds, CombatSide.Monster), outcome.Events[^1]);
    }

    // 補的一下打倒怪物算贏：怪物 HP 50，主角那一下 10 之後寵物補 80
    [Fact]
    public void The_extra_hit_wins_the_fight()
    {
        var outcome = WogBattle.Run(Hero(), Monster(healthPoints: 50), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet());

        var attacks = outcome.Events.OfType<AttackEvent>().ToList();
        var heroAttack = attacks.FindIndex(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(heroAttack + 2, attacks.Count);
        Assert.Equal((CombatSide.Pet, 80, 0), (attacks[^1].Attacker, attacks[^1].Damage, attacks[^1].TargetHealthPointsAfter));
    }

    // 怪物的反射落在寵物身上：怪物常駐反射 50%，補的一下 80 打回寵物 40
    [Fact]
    public void A_reflection_falls_on_the_pet()
    {
        var reflect = new EquippedSkill(new SkillDefinition("thorns", "荊棘", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new ReflectEffect(50, 0)])]), 1, 1);

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(agility: 10), [Pounce(new PetAssistEffect(80))], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [reflect]), 1);

        var extra = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet, Damage: 80 });
        var reflected = Assert.IsType<SkillEvent>(events[extra + 1]);
        Assert.Equal((CombatSide.Monster, SkillTriggerKind.Reflected, CombatSide.Pet, 40), (reflected.Caster, reflected.TriggerKind, reflected.Opponent, reflected.Damage));
    }

    // 被暈眩的寵物也照補：主角先攻；怪物第 1 回合輔助階段暈寵物 2 回合（機率 100），寵物第 1、2 回合都暈、第 1 回合挨了怪物一下；
    // 第 2 回合主角發動，寵物仍補那一下
    [Fact]
    public void A_stunned_pet_still_adds_its_hit()
    {
        var stun = new EquippedSkill(new SkillDefinition("roar", "咆哮", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [Always], [], [new StunEffect(100, 2)])]) { Role = SkillRole.Support }, 1, 1);

        var events = Round(WogBattle.Run(Hero(agility: 1000), Monster(agility: 10), [Pounce(new PetAssistEffect(80), PetHurt)], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [stun]), 2);

        Assert.Contains(events, battleEvent => battleEvent is PetIdleEvent { Stunned: true });
        Assert.Equal([80], PetAttacksAfterHero(events).Select(attack => attack.Damage));
    }
}
