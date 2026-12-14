using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A damage adjustment can depend on the opponent's HP」。擲 0.5 時怪物先攻、雙方都打中、不暴擊；雙方護甲 0 時傷害不減
public class OpponentHitPointsMultiplierTests
{
    private static CombatantState Player(int hp = 1000) =>
        new(hp, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int hp, int maxHp = 1000, int at = 0) =>
        new(hp, maxHp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static StrikeModifier Below(double percent, double threshold) =>
        new(StrikeModifierKind.DamageMultiplier, percent, Amount: null, Chance: null) { OpponentHitPointsBelow = threshold };

    // 機率 100、冷卻 10 的攻擊技能，一筆物理傷害
    private static EquippedSkill Strike(double percent, int hits, StrikeModifier modifier, string id = "snipe") =>
        new(new SkillDefinition(id, "要害狙擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null) { Modifiers = [modifier] }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static List<AttackEvent> AttacksBy(BattleOutcome outcome, CombatSide attacker) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker)];

    // 規格「The multiplier counts only below the threshold」：200%、對手 HP 低於 30% 時 ×1.3
    [Theory]
    [InlineData(300, 200)]
    [InlineData(299, 260)]
    [InlineData(1000, 200)]
    public void The_multiplier_counts_only_below_the_threshold(int monsterHealthPoints, int damage)
    {
        var outcome = WogBattle.Run(Player(), Monster(monsterHealthPoints), [Strike(200, 1, Below(130, 30))], new ScriptedRandom(0.5));

        Assert.Equal(damage, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格「Each hit is judged on its own」：100% 打 2 下、HP 低於 50% 時 ×1.5，對手 550／1000 → 第一下 100（剩 450），第二下 150
    [Fact]
    public void Each_hit_is_judged_on_its_own()
    {
        var outcome = WogBattle.Run(Player(), Monster(550), [Strike(100, 2, Below(150, 50))], new ScriptedRandom(0.5));

        Assert.Equal([100, 150], AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Damage));
    }

    // 普通攻擊命中後追加的一筆 100% 物理出手，HP 低於 50% 時 ×1.5
    private static EquippedSkill FollowUp(string id = "echo") =>
        new(new SkillDefinition(id, "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { Modifiers = [Below(150, 50)] }],
            }]) { Role = SkillRole.Support }, 1, 1);

    // 「Each hit is judged on its own」對怪物同樣成立：怪物 100% 打 2 下，角色 550／1000 → 第一下 100（剩 450），第二下 150
    [Fact]
    public void Each_hit_of_a_monster_is_judged_on_its_own()
    {
        var outcome = WogBattle.Run(Player(550), Monster(100_000, 100_000, at: 100), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Strike(100, 2, Below(150, 50), "monster-snipe")]);

        Assert.Equal([100, 150], AttacksBy(outcome, CombatSide.Monster).Take(2).Select(attack => attack.Damage));
    }

    // 追加出手看的是普通攻擊打完之後的 HP：對手 550／1000，普通攻擊 100（剩 450）→ 追加的一下 150
    [Fact]
    public void A_follow_up_reads_the_hit_points_left_by_the_normal_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(550), [FollowUp()], new ScriptedRandom(0.5));

        Assert.Equal([100, 150], AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Damage));
    }

    [Fact]
    public void A_monsters_follow_up_reads_the_hit_points_left_by_its_normal_attack()
    {
        var outcome = WogBattle.Run(Player(550), Monster(100_000, 100_000, at: 100), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [FollowUp("monster-echo")]);

        Assert.Equal([100, 150], AttacksBy(outcome, CombatSide.Monster).Take(2).Select(attack => attack.Damage));
    }

    // 需求文字：怪物的技能同樣成立；寵物代擋時看的仍是主人的 HP（主人 200／1000 → ×2；500／1000 → 不加）
    [Theory]
    [InlineData(200, 200)]
    [InlineData(500, 100)]
    public void A_guarded_hit_reads_the_masters_hit_points(int playerHealthPoints, int guarded)
    {
        var pet = new PetCombatant("小狗", Attack: 10, Magic: 10, Guard: 100_000, Activation: 100);

        var outcome = WogBattle.Run(Player(playerHealthPoints), Monster(100_000, 100_000, at: 100), [], null, new ScriptedRandom(0.5), pet,
            monsterSkills: [Strike(100, 1, Below(200, 30), "monster-snipe")]);

        Assert.Equal(guarded, outcome.Events.OfType<PetGuardEvent>().First().Damage);
    }
}
