using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 祈禱師的聖光與治癒術用到的現有零件（tier-two-priest design「聖光：用現有的回復加兩個新欄位」「治癒術：條件與回復用現有零件」）
public class PriestExistingPartsTests
{
    private static CombatantState Player(int hp, int maxHp, int intelligence = 20) =>
        new(hp, maxHp, 100, MaxManaPoints: 100, Damage.Fixed(200), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, intelligence);

    private static CombatantState Monster() =>
        new(100_000, 100_000, 0, 0, Damage.Part(0), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static IEnumerable<SkillEvent> PlayerSkills(BattleOutcome outcome) =>
        outcome.Events.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Player);

    // 攻擊技能出手的 onHit 回復照那一下的傷害：打 200、回 15% → 30，記成觸發的技能事件。擲 0.5：怪物先打中 1 點（399），主角這一下 200
    [Fact]
    public void A_restore_on_hit_follows_the_damage_of_that_hit()
    {
        var light = new EquippedSkill(new SkillDefinition("light", "聖光", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [Always], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)
                {
                    OnHit = [new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 15, Rounds: 0)],
                }],
            }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Player(400, 1000), Monster(), [light], null, new ScriptedRandom(0.5), null);

        var hit = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        var restore = PlayerSkills(outcome).First(cast => cast.Heal > 0);
        Assert.Equal((200, 30, true), (hit.Damage, restore.Heal, restore.Triggered));
    }

    // 輔助技能只有 HitPointsBelow 60 一個條件：1200／2000 剛好 60% 不發動，1199 發動並照智力 × 3 回復 300。
    // 擲 0.99：雙方都打不中，第 1 回合的 HP 不變
    [Theory]
    [InlineData(1200, false)]
    [InlineData(1199, true)]
    public void A_heal_below_sixty_percent_starts_only_under_the_threshold(int hp, bool heals)
    {
        var heal = new EquippedSkill(new SkillDefinition("heal", "治癒術", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.HitPointsBelow, 60)], [],
                [new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 3)], null, 0)])]), 1, 1);

        var outcome = WogBattle.Run(Player(hp, 2000, intelligence: 100), Monster(), [heal], null, new ScriptedRandom(0.99), null);

        var firstRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent);
        Assert.Equal(heals ? [300] : [], firstRound.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Player).Select(cast => cast.Heal));
    }
}
