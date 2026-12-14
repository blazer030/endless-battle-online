using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// tier-two-assassin 設計「要害狙擊：一筆出手，命中值用現有的能力增減」「奇襲：常駐效果加開場回合」要先確認的現有行為
public class AssassinPremiseTests
{
    private static CombatantState Assassin() =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20)
        {
            EntryRatings = new BattleRatings(1000, 20, 20, 10, 20, 10, 10, StatusResistance: 0),
        };

    private static CombatantState Monster(int evasion) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10)
        {
            EntryRatings = new BattleRatings(20, evasion, 20, 10, 20, 10, 10, StatusResistance: 0),
        };

    // 攻擊技能同一級、自己命中值 −50%、rounds 1：命中值 1000 的施放者對迴避 1000 的怪物，這一下照 500 判定（命中率 50%），
    // 下一回合的普通攻擊照 1000（70%）。一律擲 0.6：60 落在兩者之間；技能發動（機率 100）照樣成功、不暴擊
    [Fact]
    public void An_attack_skills_own_hit_rating_change_counts_for_its_hit_only()
    {
        var snipe = new EquippedSkill(new SkillDefinition("snipe", "要害狙擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 6, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRating, -50, null, null, Rounds: 1)])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical, JudgedAs: null)],
            }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Assassin(), Monster(evasion: 1000), [snipe], new ScriptedRandom(0.6));

        var playerHits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).Take(2).Select(attack => attack.Parts.Single().Hit);
        Assert.Equal([false, true], playerHits);
    }

    // 常駐、對手、百分比的迴避值：第 1 回合起生效（迴避 400 → 340）
    [Fact]
    public void An_always_on_percent_change_on_the_opponents_evasion_applies_from_the_first_round()
    {
        var monster = Monster(evasion: 400);
        var surprise = new EquippedSkill(new SkillDefinition("surprise", "奇襲", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Opponent, SkillStat.EvasionRating, -15, null, null, Rounds: 0)])]), 1, 4);

        var caster = new SkillCaster(Assassin(), [surprise], monster);
        caster.ExpireAtRoundStart();

        Assert.Equal(340, caster.Current.ApplyToOpponent(monster).Evasion);
    }
}
