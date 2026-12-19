using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// tier-two-mage design「魔法連擊：一筆 4 下的出手，暴擊值用現有的能力增減」「專注：用現有零件」：魔導師用得到的現有零件照原本的定義運作。
// 施放者魔法暴擊值 1000、怪物魔法暴擊抵抗 1000：暴擊率 20%，暴擊值 1100 時 24%、1250 時 30%（每高出 100% 加 40 個百分點）；
// 雙方命中值與迴避值 1000（命中率 70%）、魔法抵抗 0；普通攻擊是 100 的魔法
public class MageExistingPartsTests
{
    private static CombatantState Mage() =>
        new(100_000, 100_000, 100, MaxManaPoints: 100, PhysicalDamage: null, MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 10, Intelligence: 10)
        {
            EntryRatings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000, MagicCritical = 1000 },
            MagicCriticalDamage = 150,
        };

    private static CombatantState Monster() =>
        new(1_000_000, 1_000_000, 0, MaxManaPoints: 0, Damage.Fixed(1), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
        {
            EntryRatings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000, MagicCriticalResistance = 1000 },
        };

    private static StatChangeEffect RaiseOwn(SkillStat stat, double? percent, double? amount, int rounds) => new(SkillTarget.Caster, stat, percent, amount, null, rounds);

    private static List<AttackEvent> PlayerAttacksIn(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)
            .OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player)];

    // 魔法連擊：攻擊技能同一級的自己魔法暴擊值 +25%、1 回合，只算在這一招的每一下。擲 0.25：30% 暴擊、20% 不暴擊，
    // 所以第 1 回合這一招的 4 下都暴擊，第 2 回合的普通攻擊照 1000 判定、不暴擊
    [Fact]
    public void A_raise_in_an_attack_level_counts_only_for_its_own_hits()
    {
        var chain = new EquippedSkill(new SkillDefinition("magic-chain", "魔法連擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [RaiseOwn(SkillStat.MagicCriticalRating, 25, null, 1)])
                { Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, 4, DamageType.Magic, JudgedAs: null)] }])
            { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Mage(), Monster(), [chain], new ScriptedRandom(0.25));

        Assert.Equal([true, true, true, true], PlayerAttacksIn(outcome, 1).Select(attack => attack.Parts.Single().Critical));
        Assert.False(Assert.Single(PlayerAttacksIn(outcome, 2)).Parts.Single().Critical);
    }

    // 專注：常駐、自己魔法暴擊值 +10% 與魔法暴擊傷害 +15 點，從第 1 回合生效（1000 → 1100、150 → 165）。
    // 擲 0.22：24% 暴擊、20% 不暴擊；暴擊時 100 × 165%
    [Theory]
    [InlineData(true, true, 165)]
    [InlineData(false, false, 100)]
    public void An_always_on_focus_counts_from_the_first_round(bool focused, bool critical, int damage)
    {
        var focus = new EquippedSkill(new SkillDefinition("focus", "專注", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [RaiseOwn(SkillStat.MagicCriticalRating, 10, null, 0), RaiseOwn(SkillStat.MagicCriticalDamage, null, 15, 0)])]), 1, 9);

        var outcome = WogBattle.Run(Mage(), Monster(), focused ? [focus] : [], new ScriptedRandom(0.22));

        var first = PlayerAttacksIn(outcome, 1).First();
        Assert.Equal((critical, damage), (first.Parts.Single().Critical, first.Damage));
    }
}
