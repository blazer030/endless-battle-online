using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-tamer-skills 的戰鬥情境，用正式的 skill-781 夾擊、skill-782 呼喚、skill-783 默契、skill-612 不離不棄。
// 三方戰鬥值相同（命中 70、暴擊 20、抵抗 0）、護甲 0；擲 0.5 時都打中、不暴擊。主角物理傷害 100、SP 100、敏捷 1000（先攻）；
// 寵物最大 HP 1000、物理傷害 100、沒有魔法傷害。寵物每場都滿血開打；技能在回合開頭施放、怪物只在寵物有動的回合打寵物，
// 所以要寵物帶傷施放，就讓怪物在第 1 回合（寵物登場、有動）打它，第 2 回合開頭才看得到
public class TamerSkillScenarioTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int agility = 1000) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 1, int healthPoints = 1_000_000, int agility = 10, int evasion = 10) =>
        new(healthPoints, healthPoints, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings with { Evasion = evasion } };

    private static BattlePet Pet(double entryPercent = 100) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: entryPercent);

    private static EquippedSkill Equip(string skillId, int level, int slot) => new(Content.GetSkill(skillId), level, slot);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 夾擊「Level 10 with a healthy pet」：寵物滿血（高於 50%），補的一下 120% × 1.3 = 156；怪物迴避再高也打中（主角那一下沒中）
    [Fact]
    public void Pounce_level_10_with_a_healthy_pet()
    {
        var outcome = WogBattle.Run(Hero(), Monster(evasion: 1000), [Equip("skill-781", 10, 1)], null, new ScriptedRandom(0.5), Pet());

        var events = Round(outcome, 1);
        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.DoesNotContain(Assert.IsType<AttackEvent>(events[heroAttack]).Parts, part => part.Hit);
        var extra = Assert.IsType<AttackEvent>(events[heroAttack + 1]);
        Assert.Equal((CombatSide.Pet, 156), (extra.Attacker, extra.Damage));
    }

    // 夾擊「A pet off the field is rolled in by the hit」：寵物步驟擲 0.99 沒進場（登場率 26%），主角那一下打中後擲 0.25 進場；
    // 這次不補，寵物緊接著主角出手
    [Fact]
    public void Pounce_rolls_in_a_pet_off_the_field()
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [Equip("skill-781", 1, 1)], null, new ScriptedRandom(0.25, 0.99), Pet(entryPercent: 26));

        var events = Round(outcome, 1);
        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        var entered = events.FindIndex(battleEvent => battleEvent is PetEnterEvent);
        Assert.True(heroAttack < entered);
        Assert.Equal([CombatSide.Player, CombatSide.Pet, CombatSide.Monster], events.OfType<AttackEvent>().Select(attack => attack.Attacker));
        Assert.True(entered < events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet }));
    }

    // 呼喚「The pet is called in」：寵物步驟擲 0.99 沒進場（登場率 50%），輔助階段呼喚發動、付 18 SP，寵物滿血登場、這回合出手
    [Fact]
    public void Call_brings_the_pet_in()
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [Equip("skill-782", 1, 1)], null, new ScriptedRandom(0.5, 0.99), Pet(entryPercent: 50));

        var events = Round(outcome, 1);
        var call = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "skill-782", Caster: CombatSide.Player });
        Assert.Equal(18, ((SkillEvent)events[call]).ManaPointsCost);
        var entered = Assert.Single(events.OfType<PetEnterEvent>());
        Assert.Equal((1000, 1000), (entered.HealthPoints, entered.MaxHealthPoints));
        Assert.True(call < events.IndexOf(entered));
        Assert.Contains(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
    }

    // 呼喚「A pet on the field is healed」：第 1 回合怪物打寵物 600 到 400／1000，第 2 回合主角的呼喚回 15% = 150，寵物不再登場
    [Fact]
    public void Call_heals_a_pet_on_the_field()
    {
        var outcome = WogBattle.Run(Hero(), Monster(at: 600), [Equip("skill-782", 1, 1)], null, new ScriptedRandom(0.5), Pet());

        Assert.Equal(400, Round(outcome, 1).OfType<AttackEvent>().Single(attack => attack.Target == CombatSide.Pet).TargetHealthPointsAfter);
        var events = Round(outcome, 2);
        var heal = Assert.Single(events.OfType<SkillEvent>(), skill => skill is { Caster: CombatSide.Pet, SkillId: "skill-782" });
        Assert.Equal(150, heal.Heal);
        Assert.DoesNotContain(events, battleEvent => battleEvent is PetEnterEvent);
    }

    // 呼喚「When it does not activate」：不發動時不付 SP、不進冷卻、不擲骰——整場的事件裡沒有它，擲骰的次數和沒裝它一樣；499／1000 才發動。
    // 「本場倒下過」：怪物後攻、一下 2000，第 1 回合主角與寵物各打 100 後打倒寵物，第 2 回合主角打倒怪物（HP 300）；
    // 寵物在場的兩列第 1 回合怪物打寵物 500、501，第 2 回合開頭看寵物的 HP，主角這回合打倒怪物（HP 300：第 1 回合主角與寵物各打 100）；
    // 其他列主角第 1 回合就打倒怪物（HP 100）
    [Theory]
    [InlineData("none carried", false)]
    [InlineData("fallen in this fight", false)]
    [InlineData("off the field, entry chance 0%", false)]
    [InlineData("on the field at 500 of 1000 HP", false)]
    [InlineData("on the field at 499 of 1000 HP", true)]
    public void Call_activates_only_when_the_pet_needs_it(string pet, bool activates)
    {
        var (battlePet, monster, hero) = pet switch
        {
            "none carried" => (null, Monster(healthPoints: 100), Hero()),
            "fallen in this fight" => (Pet(), Monster(at: 2000, healthPoints: 300), Hero()),
            "off the field, entry chance 0%" => (Pet(entryPercent: 0), Monster(healthPoints: 100), Hero()),
            "on the field at 500 of 1000 HP" => (Pet(), Monster(at: 500, healthPoints: 300), Hero()),
            _ => (Pet(), Monster(at: 501, healthPoints: 300), Hero()),
        };
        var with = new ScriptedRandom(0.5);
        var without = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(hero, monster, [Equip("skill-782", 1, 1)], null, with, battlePet);
        var plain = WogBattle.Run(hero, monster, [], null, without, battlePet);

        Assert.Equal(activates, outcome.Events.Any(battleEvent => battleEvent is SkillEvent { SkillId: "skill-782" }));
        if (!activates)
        {
            Assert.Equal(without.Consumed, with.Consumed);
            Assert.Equal(plain.Player.ManaPoints, outcome.Player.ManaPoints);
        }

        if (pet == "fallen in this fight")
        {
            Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is PetDefeatEvent);
            Assert.Equal(2, outcome.Rounds);
        }
    }

    // 呼喚「Level 5 keeps the pet acting for the two rounds that follow」：擲 0.65。怪物在寵物有動的回合打寵物 300：第 1 回合 700、
    // 第 2 回合（活力 70% 過）400；第 3 回合活力 40% 沒過而待機，呼喚 Lv 5 發動（回 22% 到 620、寵物必定行動 3 回合）；
    // 第 4、5 回合不擲活力（照理 62%、32% 都不過），寵物照樣出手、被打到 320、20；第 6 回合又擲活力（2%）而待機
    [Fact]
    public void Call_level_5_keeps_the_pet_acting()
    {
        var outcome = WogBattle.Run(Hero(), Monster(at: 300), [Equip("skill-782", 5, 1)], null, new ScriptedRandom(0.65), Pet());

        Assert.Equal(["skill-782"], Round(outcome, 3).OfType<SkillEvent>().Where(skill => skill.Caster == CombatSide.Player).Select(skill => skill.SkillId));
        Assert.Contains(Round(outcome, 3), battleEvent => battleEvent is PetIdleEvent);
        Assert.Contains(Round(outcome, 6), battleEvent => battleEvent is PetIdleEvent);
        Assert.All([4, 5], round =>
        {
            var events = Round(outcome, round);
            Assert.DoesNotContain(events, battleEvent => battleEvent is PetIdleEvent);
            Assert.Contains(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
        });
    }

    // 默契「The pet hits harder for the whole battle」：Lv 3 寵物物理傷害 +20%，普通攻擊 120
    [Fact]
    public void Bond_level_3_makes_the_pet_hit_harder()
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [Equip("skill-783", 3, 4)], null, new ScriptedRandom(0.5), Pet());

        Assert.All(Enumerable.Range(1, 3), round =>
            Assert.Equal(120, Round(outcome, round).OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Pet).Damage));
    }

    // 默契「Level 5 raises the entry chance」：親密度 35、不比主角強的寵物登場率 26（20 + 2 × 3），Lv 5 加 10 點成 36：擲 0.355 進場、0.365 不進
    [Theory]
    [InlineData(0.355, true)]
    [InlineData(0.365, false)]
    public void Bond_level_5_raises_the_entry_chance(double roll, bool enters)
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [Equip("skill-783", 5, 4)], null, new ScriptedRandom(0.5, roll), Pet(entryPercent: 26));

        Assert.Equal(enters, Round(outcome, 1).Any(battleEvent => battleEvent is PetEnterEvent));
    }

    // 不離不棄「The pet comes back once」：怪物一下 1000、先攻；第 1 回合寵物倒下後以 300 回場，之後第二次倒下就離開這一場
    [Fact]
    public void Stay_beside_brings_the_pet_back_once()
    {
        var outcome = WogBattle.Run(Hero(agility: 10), Monster(at: 1000, agility: 1000), [Equip("skill-612", 1, 4)], null, new ScriptedRandom(0.25), Pet());

        var events = outcome.Events.ToList();
        var falls = events.Select((battleEvent, index) => (battleEvent, index)).Where(entry => entry.battleEvent is PetDefeatEvent).Select(entry => entry.index).ToList();
        Assert.Equal(2, falls.Count);
        Assert.Equal(SkillTriggerKind.PetRevived, Assert.IsType<SkillEvent>(events[falls[0] + 1]).TriggerKind);
        Assert.Equal(300, Assert.IsType<PetEnterEvent>(events[falls[0] + 2]).HealthPoints);
        Assert.DoesNotContain(events.Skip(falls[1] + 1), battleEvent => battleEvent is PetEnterEvent or SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
    }

    // 不離不棄「It works on any job」：練滿馴獸師的術士裝上它，寵物倒下時照樣以 300 回場
    [Fact]
    public void Stay_beside_works_on_any_job()
    {
        var sorcerer = CombatBridge.ToCombatant(TestCharacters.Default(1, "術士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-7"), []);

        var events = Round(WogBattle.Run(sorcerer, Monster(at: 1000, agility: 1000), [Equip("skill-612", 1, 4)], null, new ScriptedRandom(0.25), Pet()), 1);

        var fall = events.FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal((CombatSide.Player, "skill-612", SkillTriggerKind.PetRevived),
            Assert.IsType<SkillEvent>(events[fall + 1]) is var revived ? (revived.Caster, revived.SkillId, revived.TriggerKind) : default);
        Assert.Equal(300, Assert.IsType<PetEnterEvent>(events[fall + 2]).HealthPoints);
    }

    // 不離不棄「Without a carried pet」：沒帶寵物時，事件與擲骰次數都和沒裝它一樣
    [Fact]
    public void Stay_beside_without_a_carried_pet_changes_nothing()
    {
        var with = new ScriptedRandom(0.5);
        var without = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(Hero(), Monster(at: 100, healthPoints: 5000), [Equip("skill-612", 1, 4)], null, with);
        var plain = WogBattle.Run(Hero(), Monster(at: 100, healthPoints: 5000), [], null, without);

        Assert.Equal(plain.Events, outcome.Events);
        Assert.Equal(without.Consumed, with.Consumed);
    }
}
