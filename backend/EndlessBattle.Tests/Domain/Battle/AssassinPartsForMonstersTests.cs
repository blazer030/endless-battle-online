using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The assassin parts work for both sides」。擲 0.5 時怪物先攻、打得中的一下照常打中、不暴擊
public class AssassinPartsForMonstersTests
{
    private const int Untouchable = 100_000;

    private static CombatantState Character(int hp = 1000, int evasion = 20) =>
        new(hp, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = new BattleRatings(20, evasion, 20, 10, 20, 10, 10, StatusResistance: 0),
        };

    private static CombatantState Monster(int evasion = 20) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10)
        {
            PhysicalCriticalDamage = 160,
            EntryRatings = new BattleRatings(1000, evasion, 20, 10, 20, 10, 10, StatusResistance: 0),
        };

    private static EquippedSkill AlwaysOn(SkillEffect effect, string id = "monster-passive") =>
        new(new SkillDefinition(id, "常駐", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, 2);

    // 機率 100、沒有冷卻的攻擊技能
    private static EquippedSkill Attack(int hits, bool critical) =>
        new(new SkillDefinition("monster-strike", "連擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes =
                [
                    new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null)
                    {
                        Modifiers = critical ? [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] : [],
                    },
                ],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 規格「A monster's opening effect」：戰鬥裡怪物與角色的技能都由 SkillCaster 處理，每回合開頭各呼叫一次 ExpireAtRoundStart
    [Fact]
    public void A_monsters_opening_effect()
    {
        var character = Character(evasion: 500);
        var monsterCaster = new SkillCaster(Monster(),
            [AlwaysOn(new StatChangeEffect(SkillTarget.Opponent, SkillStat.EvasionRating, -20, null, null, Rounds: 0) { OpeningRounds = 2 })], character);

        var evasions = new List<int>();
        for (var round = 1; round <= 3; round++)
        {
            monsterCaster.ExpireAtRoundStart();
            evasions.Add(monsterCaster.Current.ApplyToOpponent(character).Evasion);
        }

        Assert.Equal([400, 400, 500], evasions);
    }

    // 規格「A monster's guaranteed action」：雙方迴避都極高，沒有保證時誰都打不中。第 1 回合怪物先出手（兩下都落空），
    // 角色的物理一下被迴避 → 第 2 回合怪物的兩下都打中且暴擊
    [Fact]
    public void A_monsters_guaranteed_action()
    {
        var outcome = WogBattle.Run(Character(evasion: Untouchable), Monster(evasion: Untouchable), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Attack(hits: 2, critical: false), AlwaysOn(new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded })]);

        // 每一下是一筆攻擊事件：第 1 回合兩下、第 2 回合兩下
        var monsterHits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(4)
            .Select(attack => attack.Parts.Single()).Select(part => (part.Hit, part.Critical));
        Assert.Equal([(false, false), (false, false), (true, true), (true, true)], monsterHits);
    }

    // 規格「A monster executes the character」：角色 300／1000，怪物必定暴擊的 100% 一下 160 → 剩 140，被斬殺歸零
    [Fact]
    public void A_monster_executes_the_character()
    {
        var outcome = WogBattle.Run(Character(hp: 300), Monster(), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Attack(hits: 1, critical: true), AlwaysOn(new ExecuteEffect(15) { Trigger = SkillEffectTrigger.CriticalHit }, "monster-assassinate")]);

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal((160, 140), (hit.Damage, hit.TargetHealthPointsAfter));
        var executed = Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Executed);
        Assert.Equal((CombatSide.Monster, "monster-assassinate", 140, (int?)0), (executed.Caster, executed.SkillId, executed.Damage, executed.OpponentHealthPointsAfter));
        Assert.Equal(0, outcome.Player.HealthPoints);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }
}
