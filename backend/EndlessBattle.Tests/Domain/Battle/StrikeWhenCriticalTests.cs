using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A strike entry can wait for the earlier entries」的 AllPreviousStrikesCritical。
// 擲骰同 WogBattleSkillTests：先攻 → 發動 → 每下物理命中（0.0 中、0.99 落空）→ 暴擊（暴擊率 20%：0.0 暴擊、0.5 沒暴擊）→ 傷害
public class StrikeWhenCriticalTests
{
    private static readonly double[] Critical = [0.0, 0.0, 0.0];
    private static readonly double[] Plain = [0.0, 0.5, 0.0];
    private static readonly double[] Miss = [0.99];

    private static CombatantState Player() =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, 100, 20);

    private static CombatantState Monster() =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(0), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static SkillStrike Physical(int hits) => new(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null);

    private static SkillStrike WaitingForCriticals(double percent) => Physical(1) with { Percent = percent, When = StrikeWhen.AllPreviousStrikesCritical };

    // 機率 100、冷卻 10 的攻擊技能
    private static EquippedSkill StrikesSkill(IReadOnlyList<SkillStrike> strikes, params SkillEffect[] effects) =>
        new(new SkillDefinition("strike", "強擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects) { Strikes = strikes }])
            { Role = SkillRole.Attack }, 1, 1);

    private static List<AttackEvent> FirstRoundAttacksBy(BattleOutcome outcome, CombatSide side) =>
        outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>().Where(attack => attack.Attacker == side).ToList();

    // 略過的一筆仍佔著出手清單的時間分配，所以比事件時不比時間；Parts 是清單、另外不比
    private static BattleEvent WithoutTimeAndParts(BattleEvent battleEvent) => battleEvent switch
    {
        AttackEvent attack => attack with { AtSeconds = 0, Parts = [] },
        _ => battleEvent with { AtSeconds = 0 },
    };

    public static TheoryData<string, double[][], bool> FourHitRows => new()
    {
        { "all four land as critical hits", [Critical, Critical, Critical, Critical], true },
        { "three critical, one lands without a critical", [Critical, Critical, Plain, Critical], false },
        { "three critical, one misses", [Critical, Miss, Critical, Critical], false },
        { "none is a critical hit", [Plain, Plain, Plain, Plain], false },
    };

    // 規格「Thrown or skipped by critical hits」：一筆 4 下、第二筆 75% 等前面全部暴擊；略過時不擲骰、不記事件——
    // 和只有第一筆的同一招用同一串骰子，整場的事件與用掉的亂數都相同
    [Theory]
    [MemberData(nameof(FourHitRows))]
    public void Entry_is_thrown_only_after_every_earlier_hit_was_critical(string row, double[][] fourHits, bool thrown)
    {
        _ = row;
        double[] Script() => [0.0, 0.0, .. fourHits.SelectMany(hit => hit), .. thrown ? Plain : []];
        var random = new ScriptedRandom(0.99, Script());

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(4), WaitingForCriticals(75)])], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        Assert.Equal(thrown ? 5 : 4, hits.Count);
        if (thrown)
        {
            Assert.Equal(75, hits[4].Damage);
            return;
        }

        var withoutSecond = new ScriptedRandom(0.99, Script());
        var alone = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(4)])], withoutSecond);
        Assert.Equal(alone.Events.Select(WithoutTimeAndParts), outcome.Events.Select(WithoutTimeAndParts));
        Assert.Equal(withoutSecond.Consumed, random.Consumed);
    }

    private static RestoreEffect Restore(SkillResource resource, double percent, SkillEffectWhen when) =>
        new(resource, Scaling: null, PercentOfDamage: null, Rounds: 0) { PercentOfMaximum = percent, When = when };

    public static TheoryData<string, double[][], double[]?, int> AllStrikesHitRows => new()
    {
        { "all four critical, the fifth lands", [Critical, Critical, Critical, Critical], Plain, 910 },
        { "all four critical, the fifth misses", [Critical, Critical, Critical, Critical], Miss, 900 },
        { "three critical, one lands without a critical", [Critical, Critical, Plain, Critical], null, 900 },
    };

    // 規格「An entry skipped for want of critical hits keeps AllStrikesHit from holding」：等出手全部命中的回復（最大 HP 1% = 10）
    // 只在第五下打出去而且命中時生效；任一下命中的回復 SP（最大 SP 10% = 10）每一列都生效
    [Theory]
    [MemberData(nameof(AllStrikesHitRows))]
    public void Entry_skipped_for_want_of_critical_hits_keeps_all_strikes_hit_from_holding(string row, double[][] fourHits, double[]? fifth, int healthPoints)
    {
        _ = row;
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. fourHits.SelectMany(hit => hit), .. fifth ?? []]);
        var skill = StrikesSkill([Physical(4), WaitingForCriticals(75)],
            Restore(SkillResource.HitPoints, 1, SkillEffectWhen.AllStrikesHit), Restore(SkillResource.SkillPoints, 10, SkillEffectWhen.AnyStrikeHit));

        var outcome = WogBattle.Run(Player() with { HealthPoints = 900, ManaPoints = 50 }, Monster(), [skill], random);

        Assert.Equal(fifth is null ? 4 : 5, FirstRoundAttacksBy(outcome, CombatSide.Player).Count);
        Assert.Equal((healthPoints, 60), (outcome.Player.HealthPoints, outcome.Player.ManaPoints));
    }

    // 規格「A two-sided hit counts with one critical part」：兩面的一下物理那份沒暴擊、魔法那份暴擊 → 第二筆照打。
    // 擲骰：先攻 → 發動 → 物理命中 0.0、暴擊 0.5、傷害 0.0 → 魔法暴擊 0.0、傷害 0.0、魔法抵抗 0.99 → 第二筆
    [Fact]
    public void Two_sided_hit_counts_with_one_critical_part()
    {
        var twoSided = new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 90, MagicPercent = 120 };
        var caster = Player() with { MagicDamage = Damage.Fixed(50), NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Physical, Intelligence = 10 };
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.0, 0.99, .. Plain]);

        var outcome = WogBattle.Run(caster, Monster(), [StrikesSkill([twoSided, WaitingForCriticals(75)])], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        Assert.Equal([(AttackKind.Physical, true, false), (AttackKind.Magic, true, true)], hits[0].Parts.Select(part => (part.Kind, part.Hit, part.Critical)));
        Assert.Equal(2, hits.Count);
    }

    // 規格「A monster's entry waits for critical hits」：怪物的攻擊技能一筆 2 下、第二筆等全部暴擊；兩下都暴擊打到玩家 → 第二筆照打，
    // 一下沒暴擊 → 略過。擲骰：先攻（0.99 怪物先）→ 發動 → 每下命中、暴擊（怪物力量 20 對玩家敏捷 20：暴擊率 20%）
    [Theory]
    [InlineData(true, 3)]
    [InlineData(false, 2)]
    public void Monster_entry_waits_for_critical_hits(bool bothCritical, int hits)
    {
        var monster = Monster() with { PhysicalDamage = Damage.Fixed(100) };
        var random = new ScriptedRandom(0.99, [0.99, 0.0, .. Critical, .. bothCritical ? Critical : Plain, .. Plain]);

        // 玩家的能力和怪物相同，怪物的物理暴擊率是 20%
        var target = Player() with { Strength = 20, Intelligence = 10 };
        var outcome = WogBattle.Run(target, monster, [], null, random, null, monsterSkills: [StrikesSkill([Physical(2), WaitingForCriticals(75)])]);

        var monsterHits = FirstRoundAttacksBy(outcome, CombatSide.Monster);
        Assert.Equal(hits, monsterHits.Count);
        Assert.All(monsterHits, hit => Assert.Equal(CombatSide.Player, hit.Target));
    }
}
