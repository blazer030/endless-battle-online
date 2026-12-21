using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-tamer-skills「夾擊」的戰鬥情境（正式內容）。三方戰鬥值相同（命中 70、暴擊 20、抵抗 0）、護甲 0；擲 0.5 時都打中、不暴擊。
// 主角物理傷害 100、SP 100、敏捷 1000（先攻）；寵物物理傷害 100、沒有魔法傷害、登場率 100
public class TamerSkillsBattleTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static readonly CombatantState Hero =
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 1000, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static readonly CombatantState Monster =
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(1), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static readonly BattlePet Pet =
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: 100);

    private static readonly EquippedSkill Pounce = new(Content.GetSkill("skill-781"), 1, 1);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 「The hero and the pet both hit」：怪物先掉主角那一下的 90，再掉寵物補的 80
    [Fact]
    public void The_hero_and_the_pet_both_hit()
    {
        var events = Round(WogBattle.Run(Hero, Monster, [Pounce], null, new ScriptedRandom(0.5), Pet), 1);

        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.Equal([(CombatSide.Player, 90), (CombatSide.Pet, 80)],
            events.Skip(heroAttack).Take(2).Cast<AttackEvent>().Select(attack => (attack.Attacker, attack.Damage)));
    }

    // 「Without a carried pet」：付 SP 12、主角那一下 90、冷卻 5（第 1 回合發動，下一次第 7 回合），沒有任何寵物的事件
    [Fact]
    public void Without_a_carried_pet()
    {
        var outcome = WogBattle.Run(Hero, Monster, [Pounce], null, new ScriptedRandom(0.5));

        var casts = outcome.Events.OfType<SkillEvent>().Where(cast => cast.SkillId == "skill-781" && !cast.Lasting).ToList();
        Assert.Equal((12, 88), (casts[0].ManaPointsCost, casts[0].ManaPointsAfter));
        Assert.Equal(90, Round(outcome, 1).OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
        Assert.Contains(Round(outcome, 7), battleEvent => battleEvent is SkillEvent { SkillId: "skill-781" });
        Assert.All(Enumerable.Range(2, 5), round => Assert.DoesNotContain(Round(outcome, round), battleEvent => battleEvent is SkillEvent { SkillId: "skill-781" }));
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is PetEnterEvent or PetIdleEvent or PetDefeatEvent
            || battleEvent is AttackEvent { Attacker: CombatSide.Pet } || battleEvent is AttackEvent { Target: CombatSide.Pet });
    }
}
