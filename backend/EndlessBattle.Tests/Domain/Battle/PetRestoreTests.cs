using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Restoring the pet」與 pet-combat「Battle events report the pet」的「The pet restored by the hero's skill」。
// 寵物最大 HP 1000、登場率 100（第 1 回合寵物步驟就進場）；怪物先攻、每下照 monsterAt 打這回合的目標，擲 0.5 時都打中、不暴擊
public class PetRestoreTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero() =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(int maxHealthPoints = 1000) =>
        new("小白", new CombatantState(maxHealthPoints, maxHealthPoints, ManaPoints: 70, MaxManaPoints: 70, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: 100);

    private static EquippedSkill Restorer(SkillCondition condition, double percent) =>
        new(new SkillDefinition("call", "呼喚", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [condition], [], [new PetRestoreEffect(percent)])])
            { Role = SkillRole.Support }, 1, 1);

    // 寵物 HP 不滿才成立：第 1 回合寵物滿血不發動，第 2 回合帶著第 1 回合挨的傷發動
    private static readonly SkillCondition PetHurt = new(SkillConditionKind.PetAbsentOrHitPointsBelow, 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    // 例表「pet maximum HP 1000」：400 → 550（150）、950 → 1000（50）、1000 → 1000（沒有事件）。
    // 寵物的技能事件緊接在主角的技能事件之後、同一個時間，triggered、沒有觸發種類，帶寵物的 SP
    [Theory]
    [InlineData(600, 15, 150)]
    [InlineData(50, 30, 50)]
    public void The_pet_regains_hit_points(int monsterAt, double percent, int heal)
    {
        var events = WogBattle.Run(Hero(), Monster(monsterAt), [Restorer(PetHurt, percent)], null, new ScriptedRandom(0.5), Pet()).Events.ToList();

        var cast = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "call", Caster: CombatSide.Player });
        var restored = Assert.IsType<SkillEvent>(events[cast + 1]);
        Assert.Equal((CombatSide.Pet, "call", "呼喚", 1, true, (SkillTriggerKind?)null, heal, 70, events[cast].AtSeconds),
            (restored.Caster, restored.SkillId, restored.SkillName, restored.Level, restored.Triggered, restored.TriggerKind, restored.Heal, restored.ManaPointsAfter, restored.AtSeconds));
    }

    [Fact]
    public void A_pet_at_full_hit_points_records_no_event()
    {
        var events = WogBattle.Run(Hero(), Monster(50), [Restorer(Always, 30)], null, new ScriptedRandom(0.5), Pet()).Events;

        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { SkillId: "call", Caster: CombatSide.Player });
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet });
    }

    // 規格「A pet off the field is not restored」：寵物 HP 50，第 1 回合被打倒；第 2 回合怪物改打主角，第 3 回合主角 HP 不滿時發動
    [Fact]
    public void A_pet_off_the_field_is_not_restored()
    {
        var restorer = Restorer(new SkillCondition(SkillConditionKind.HitPointsBelow, 100), 30);

        var events = WogBattle.Run(Hero(), Monster(600), [restorer], null, new ScriptedRandom(0.5), Pet(maxHealthPoints: 50)).Events;

        Assert.Contains(events, battleEvent => battleEvent is PetDefeatEvent);
        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { SkillId: "call", Caster: CombatSide.Player });
        Assert.DoesNotContain(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet });
    }
}
