using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Keeping the pet active」與 pet-combat「A pet on the field acts only when its vigor roll passes」的「A pet kept active does not roll vigor」。
// 三方戰鬥值相同、護甲 0；擲 0.5 時都打中、不暴擊。主角的輔助技能第 1 回合發動（冷卻 200，只發動一次），那時寵物步驟已經過了，
// 所以 3 回合的效果涵蓋第 2、3 回合的寵物步驟，第 4 回合起照常擲活力（規格的例子是第 2 回合發動、涵蓋第 3、4 回合，同一條規則）
public class PetAlwaysActsTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero() =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    // 最大 HP 1000、滿血進場；登場率 entryPercent（100 時第 1 回合寵物步驟就進場）
    private static BattlePet Pet(double entryPercent = 100) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: entryPercent);

    private static EquippedSkill Support(SkillEffect effect) =>
        new(new SkillDefinition("urge", "催促", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect])]) { Role = SkillRole.Support }, 1, 1);

    private static readonly EquippedSkill KeepActive = Support(new PetAlwaysActsEffect(3));

    // 同樣的輔助技能，效果換成作用在主角自己、不改變任何數值的 3 回合能力增減
    private static readonly EquippedSkill Nothing = Support(new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 0, null, null, 3));

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 規格「Two rounds without a vigor roll」：怪物每下 300，寵物在第 1～3 回合挨打後剩 700、400、100；
    // 第 2、3 回合不擲、照常行動並挨怪物的打（沒有這個效果時第 3 回合 40% 擲 0.5 不過），第 4 回合 10% 又擲（沒過）
    [Fact]
    public void Two_rounds_without_a_vigor_roll()
    {
        var outcome = WogBattle.Run(Hero(), Monster(at: 300), [KeepActive], null, new ScriptedRandom(0.5), Pet());

        foreach (var round in new[] { 2, 3 })
        {
            var events = Round(outcome, round);
            Assert.DoesNotContain(events, battleEvent => battleEvent is PetIdleEvent);
            Assert.Contains(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
            Assert.All(events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.Equal(CombatSide.Pet, attack.Target));
        }

        Assert.Contains(Round(outcome, 4), battleEvent => battleEvent is PetIdleEvent { Stunned: false });
    }

    // 不擲活力就不用掉亂數：寵物滿血時活力必過、雙方的戰鬥一樣，只差第 2、3 回合的兩次活力
    [Fact]
    public void No_random_number_is_consumed_for_vigor()
    {
        var kept = new ScriptedRandom(0.5);
        var rolled = new ScriptedRandom(0.5);

        var keptEvents = WogBattle.Run(Hero(), Monster(), [KeepActive], null, kept, Pet()).Events;
        var rolledEvents = WogBattle.Run(Hero(), Monster(), [Nothing], null, rolled, Pet()).Events;

        Assert.Equal(rolledEvents.OfType<AttackEvent>().Count(), keptEvents.OfType<AttackEvent>().Count());
        Assert.Equal(rolled.Consumed - 2, kept.Consumed);
    }

    // 規格 skill-effects「Keeping the pet active」：這回合暈眩的寵物照樣跳過。怪物第 1 回合暈寵物 3 回合（機率 100），第 2 回合寵物不出手
    [Fact]
    public void A_stun_still_skips_the_pet()
    {
        var stun = new EquippedSkill(new SkillDefinition("roar", "咆哮", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(100, 3)])]) { Role = SkillRole.Support }, 1, 1);

        var events = Round(WogBattle.Run(Hero(), Monster(), [KeepActive], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [stun]), 2);

        Assert.Contains(events, battleEvent => battleEvent is PetIdleEvent { Stunned: true });
        Assert.DoesNotContain(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
    }

    // 不改變場外寵物的登場：登場率 30、擲 0.5 都不進場，用掉的亂數和不改變任何數值的技能一樣
    [Fact]
    public void The_entry_roll_is_unchanged()
    {
        var kept = new ScriptedRandom(0.5);
        var rolled = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(Hero(), Monster(), [KeepActive], null, kept, Pet(entryPercent: 30));
        WogBattle.Run(Hero(), Monster(), [Nothing], null, rolled, Pet(entryPercent: 30));

        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is PetEnterEvent);
        Assert.Equal(rolled.Consumed, kept.Consumed);
    }
}
