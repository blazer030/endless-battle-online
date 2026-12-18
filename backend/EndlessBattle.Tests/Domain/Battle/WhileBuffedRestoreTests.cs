using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「A restore over rounds can wait for a buff」。持有者是主角：最大 HP 1000、開場 500，常駐和聲每回合回復最大 HP 1.5%（15），
// 限有增益時。三方命中值與迴避值 1000（命中率 70%）、其他評等 0（不暴擊）；擲 0.5 時都打中，怪物物理傷害 10、主角 10、護甲都是 0
public class WhileBuffedRestoreTests
{
    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Hero() =>
        new(500, 1000, 100, MaxManaPoints: 100, Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static CombatantState Monster() =>
        new(100_000, 100_000, 0, MaxManaPoints: 0, Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static readonly EquippedSkill Harmony = AlwaysOn("harmony", 9,
        new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: 0) { PercentOfMaximum = 1.5, WhileBuffed = true });

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    // 有發動條件（預設機率 100）、冷卻 10 的輔助技能
    private static EquippedSkill Support(params SkillEffect[] effects) => Support(new SkillCondition(SkillConditionKind.Chance, 100), effects);

    private static EquippedSkill Support(SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition("buff", "buff", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 10, [condition], [], effects)])
            { Role = SkillRole.Support }, 1, 1);

    // 機率 100、冷卻 10 的攻擊技能：一筆物理出手（命中後效果照參數），一級的效果照參數
    private static EquippedSkill Attack(IReadOnlyList<SkillEffect> effects, IReadOnlyList<SkillEffect> onHit) =>
        new(new SkillDefinition("strike", "strike", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, null) { OnHit = onHit }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static StatChangeEffect Raise(SkillTarget target, SkillStat stat, double percent, int rounds) => new(target, stat, percent, null, null, rounds);

    private static List<SkillEvent> HarmonyIn(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)
            .OfType<SkillEvent>().Where(cast => cast.SkillId == "harmony")];

    private static int RestoredIn(BattleOutcome outcome, int round) => HarmonyIn(outcome, round).Sum(cast => cast.Heal);

    // 規格「The restore follows the buff」：自己物理傷害 +15%、3 回合的輔助技能在第 2 回合發動（機率 60：第 1 回合擲 0.99 不中）
    [Theory]
    [InlineData(1, 0)]
    [InlineData(2, 0)]
    [InlineData(3, 15)]
    [InlineData(4, 15)]
    [InlineData(5, 15)]
    [InlineData(6, 0)]
    public void RestoreOverTime_WhileBuffed_RestoresOnlyInRoundsAfterABuffWasLasting(int round, int restored)
    {
        var song = Support(new SkillCondition(SkillConditionKind.Chance, 60), Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 15, rounds: 3));

        var outcome = WogBattle.Run(Hero(), Monster(), [song, Harmony], new ScriptedRandom(0.5, 0.99));

        var events = HarmonyIn(outcome, round);
        Assert.Equal(restored, events.Sum(cast => cast.Heal));
        Assert.All(events, cast => Assert.True(cast.Lasting));
        Assert.Equal(restored > 0 ? 1 : 0, events.Count);
    }

    // 規格「What counts as a buff」：前一回合結束時的狀態 → 這一回合的回復。技能都在第 1 回合發動，看第 2 回合（另外註明的除外）
    [Theory]
    [InlineData("a lasting support skill with DamageReduction 10%", 15)]
    [InlineData("a lasting support skill with RestoreOverTime", 15)]
    [InlineData("a lasting support skill with Reflect", 15)]
    [InlineData("a lasting support skill with a StatChange of OwnSide MagicDamage +15%", 15)]
    [InlineData("the pet's StatChange of OwnSide PhysicalDamage +10% changing the holder", 15)]
    [InlineData("the pet's always-on StatChange of OwnSide PhysicalDamage +10%", 0)]
    [InlineData("a lasting support skill that only lowers the opponent's armor", 0)]
    [InlineData("a lasting skill that lowers the caster's hit rating and nothing else", 0)]
    [InlineData("a support skill still lasting for its weakening whose raise ended two rounds ago", 0)]
    [InlineData("a lasting support skill whose only raise has chance 30 and missed", 0)]
    [InlineData("an attack skill whose level raises the caster's physical damage for that strike", 0)]
    [InlineData("an attack skill whose onHit raised the caster's physical damage for 3 rounds", 15)]
    [InlineData("a lasting support skill with FreeSkillPoints and nothing else", 0)]
    [InlineData("a lasting support skill with DamageReduction below 30% HP, the holder at 500 of 1000", 0)]
    [InlineData("an always-on StatChange of the caster's physical damage +10%", 0)]
    [InlineData("an elixir raising strength", 0)]
    public void What_counts_as_a_buff(string state, int restored)
    {
        var hero = Hero();
        BattlePet? pet = null;
        var round = 2;
        EquippedSkill skill;
        switch (state)
        {
            case "a lasting support skill with DamageReduction 10%":
                skill = Support(new DamageReductionEffect(SkillAttackKind.Physical, 10, Rounds: 3));
                break;
            case "a lasting support skill with RestoreOverTime":
                skill = Support(new RestoreOverTimeEffect(SkillResource.SkillPoints, null, Rounds: 3) { PercentOfMaximum = 1 });
                break;
            case "a lasting support skill with Reflect":
                skill = Support(new ReflectEffect(10, Rounds: 3));
                break;
            case "a lasting support skill with a StatChange of OwnSide MagicDamage +15%":
                skill = Support(Raise(SkillTarget.OwnSide, SkillStat.MagicDamage, 15, rounds: 3));
                break;
            case "the pet's StatChange of OwnSide PhysicalDamage +10% changing the holder":
                skill = AlwaysOn("idle", 1);
                pet = new BattlePet("小白", Hero() with { HealthPoints = 1000 }, [Support(Raise(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 10, rounds: 3))], EntryPercent: 100);
                break;
            case "the pet's always-on StatChange of OwnSide PhysicalDamage +10%":
                skill = AlwaysOn("idle", 1);
                pet = new BattlePet("小白", Hero() with { HealthPoints = 1000 }, [AlwaysOn("drum", 1, Raise(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 10, rounds: 0))], EntryPercent: 100);
                break;
            case "a lasting support skill that only lowers the opponent's armor":
                skill = Support(Raise(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, rounds: 3));
                break;
            case "a lasting skill that lowers the caster's hit rating and nothing else":
                skill = Support(Raise(SkillTarget.Caster, SkillStat.HitRating, -10, rounds: 3));
                break;
            case "a support skill still lasting for its weakening whose raise ended two rounds ago":
                // 增益 2 回合（第 1、2 回合）、削弱 5 回合：第 3 回合開頭還算，第 4 回合開頭起不算
                skill = Support(Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 2), Raise(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, rounds: 5));
                round = 4;
                break;
            case "a lasting support skill whose only raise has chance 30 and missed":
                skill = Support(Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 3) with { Chance = 30 });
                break;
            case "an attack skill whose level raises the caster's physical damage for that strike":
                skill = Attack([Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 1)], []);
                break;
            case "an attack skill whose onHit raised the caster's physical damage for 3 rounds":
                skill = Attack([], [Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 3)]);
                break;
            case "a lasting support skill with FreeSkillPoints and nothing else":
                skill = Support(new FreeSkillPointsEffect(Rounds: 3));
                break;
            case "a lasting support skill with DamageReduction below 30% HP, the holder at 500 of 1000":
                skill = Support(new DamageReductionEffect(SkillAttackKind.Physical, 10, Rounds: 3) { WhileHitPointsBelow = 30 });
                break;
            case "an always-on StatChange of the caster's physical damage +10%":
                skill = AlwaysOn("steady", 1, Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 0));
                break;
            case "an elixir raising strength":
                skill = AlwaysOn("idle", 1);
                var now = DateTimeOffset.UnixEpoch;
                hero = Buffs.ApplyTo(hero, [new CharacterBuff(BuffKind.Attack, 1.5, now, now.AddHours(1))], now);
                break;
            default:
                throw new ArgumentOutOfRangeException(nameof(state), state, null);
        }

        var outcome = WogBattle.Run(hero, Monster(), [skill, Harmony], null, new ScriptedRandom(0.5), pet);

        Assert.Equal(restored, RestoredIn(outcome, round));
    }

    // 夥伴給的增益只看有發動條件的技能，和 IsBuffed 一樣不算常駐（缺陷的最小重現）
    [Fact]
    public void BuffsCompanion_IgnoresAlwaysOnSkills()
    {
        var caster = new SkillCaster(Hero(), [AlwaysOn("drum", 1, Raise(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 10, rounds: 0))]);

        Assert.False(caster.BuffsCompanion());
    }

    // 增益 2 回合的那一招：第 3 回合開頭（第 2 回合結束時）仍算
    [Fact]
    public void The_raise_still_counts_at_the_end_of_its_last_round()
    {
        var skill = Support(Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, rounds: 2), Raise(SkillTarget.Opponent, SkillStat.PhysicalArmor, -10, rounds: 5));

        var outcome = WogBattle.Run(Hero(), Monster(), [skill, Harmony], new ScriptedRandom(0.5));

        Assert.Equal([15, 15, 0, 0], Enumerable.Range(2, 4).Select(round => RestoredIn(outcome, round)));
    }

    // 門檻看回復那一步的 HP：310／1000 的主角第 1 回合挨 10 剩 300（不低於 30%），第 2 回合開頭怪物的持續傷害 10 跳完剩 290，
    // HP 低於 30% 時才生效的減傷這時算增益
    [Fact]
    public void The_threshold_reads_the_hit_points_at_the_restore_step()
    {
        var guard = Support(new DamageReductionEffect(SkillAttackKind.Physical, 10, Rounds: 3) { WhileHitPointsBelow = 30 });
        var poison = Support(new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));

        var outcome = WogBattle.Run(Hero() with { HealthPoints = 310 }, Monster(), [guard, Harmony], null, new ScriptedRandom(0.5), null, monsterSkills: [poison]);

        Assert.Equal(15, RestoredIn(outcome, 2));
    }

    // 規格「Buff amplifying leaves it alone」：常駐合奏 10、一招持續中的輔助技能，回復仍是 15
    [Fact]
    public void Buff_amplifying_leaves_it_alone()
    {
        var song = Support(Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 15, rounds: 3));

        var outcome = WogBattle.Run(Hero(), Monster(), [song, Harmony, AlwaysOn("chorus", 8, new BuffAmplifyEffect(10))], new ScriptedRandom(0.5));

        Assert.Equal(15, RestoredIn(outcome, 2));
    }
}
