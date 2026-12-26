using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Amplifying a support skill when it is cast」。持有者精神 100、最大 HP 1000；
// 常駐的施放時放大放在欄位 8（兩招時 8、9），輔助技能在欄位 1
public class CastAmplifyTests
{
    private static CombatantState Holder() =>
        new(1000, 1000, 100, MaxManaPoints: 100, Damage.Fixed(100), MagicDamage: Damage.Fixed(100), PhysicalArmor: 100, MagicArmor: 100, Agility: 20, Spirit: 100, Element: 0,
            Strength: 20, Intelligence: 20);

    private static EquippedSkill Amplifier(int chance = 100, double percent = 100, int slot = 8) =>
        new(new SkillDefinition($"encore-{slot}", "安可", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new CastAmplifyEffect(chance, percent)])]), 1, slot);

    private static EquippedSkill Support(params SkillEffect[] effects) => Support(SkillTiming.BeforeAttack, 100, 10, effects);

    private static EquippedSkill Support(SkillTiming timing, int chance, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition("song", "戰歌", SkillType.Active, timing, "", [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, chance)], [], effects)])
            { Role = SkillRole.Support }, 1, 1);

    private static StatChangeEffect Raise(SkillTarget target, SkillStat stat, double percent, int rounds = 3) => new(target, stat, percent, null, null, rounds);

    private static readonly StatChangeEffect Fury = Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 20);

    private static (SkillCaster Caster, SkillCast Cast) CastWith(EquippedSkill support, ScriptedRandom random, params EquippedSkill[] more)
    {
        var caster = new SkillCaster(Holder(), [support, .. more]);
        var cast = Assert.Single(caster.CastBeforeAttack(1000, 100, random));
        return (caster, cast);
    }

    // 規格「The values of that cast are doubled」：機率 100、+100%。擲骰：條件、封鎖、放大
    [Theory]
    [InlineData("caster's physical damage +20% for 3 rounds")]
    [InlineData("OwnSide magic damage +15% for 3 rounds")]
    [InlineData("DamageReduction 10% for 2 rounds")]
    [InlineData("RestoreOverTime of Spirit x 0.30 for 3 rounds")]
    [InlineData("caster's physical damage +20% and caster's physical armor -10%")]
    [InlineData("caster's physical damage + Spirit x 0.1 for 3 rounds")]
    public void CastAmplify_DoublesThePositiveValuesOfThatActivation(string row)
    {
        var effects = row switch
        {
            "caster's physical damage +20% for 3 rounds" => new SkillEffect[] { Fury },
            "OwnSide magic damage +15% for 3 rounds" => [Raise(SkillTarget.OwnSide, SkillStat.MagicDamage, 15)],
            "DamageReduction 10% for 2 rounds" => [new DamageReductionEffect(SkillAttackKind.Physical, 10, Rounds: 2)],
            "RestoreOverTime of Spirit x 0.30 for 3 rounds" => [new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.30)], Rounds: 3)],
            "caster's physical damage + Spirit x 0.1 for 3 rounds" =>
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, null, null, [new SkillScaling(SkillScalingBasis.Spirit, 0.1)], Rounds: 3)],
            _ => [Fury, Raise(SkillTarget.Caster, SkillStat.PhysicalArmor, -10)],
        };
        var amplifier = Amplifier();

        var (caster, cast) = CastWith(Support(effects), new ScriptedRandom(0.0), amplifier);

        Assert.Equal([amplifier], cast.AmplifiedBy);
        switch (row)
        {
            case "caster's physical damage +20% for 3 rounds":
                Assert.Equal(1.4, caster.Current.PhysicalDamage, precision: 10);
                break;
            case "OwnSide magic damage +15% for 3 rounds":
                Assert.Equal((1.3, 1.3), (Math.Round(caster.Current.MagicDamage, 10), Math.Round(caster.SharedWith(new BattleModifiers()).MagicDamage, 10)));
                break;
            case "DamageReduction 10% for 2 rounds":
                Assert.Equal(0.8, caster.Current.PhysicalTaken, precision: 10);
                break;
            case "RestoreOverTime of Spirit x 0.30 for 3 rounds":
                Assert.Equal(60, Assert.Single(caster.RestoreOverTimeBySkill()).HealthPoints);
                break;
            case "caster's physical damage + Spirit x 0.1 for 3 rounds":
                // 精神 100 × 0.1 = 10，放大後 20
                Assert.Equal(20, caster.Current.FlatPhysicalDamage);
                break;
            default:
                Assert.Equal((1.4, 0.9), (Math.Round(caster.Current.PhysicalDamage, 10), Math.Round(caster.Current.PhysicalArmor, 10)));
                break;
        }
    }

    // 同一張表最後一列：封鎖照機率 30 擲（擲 0.2999 中、0.30 不中），物理傷害 +40%
    [Theory]
    [InlineData(0.2999, 2)]
    [InlineData(0.30, 0)]
    public void The_silence_of_an_amplified_cast_keeps_its_chance(double silenceRoll, int rounds)
    {
        var (caster, cast) = CastWith(Support(Fury, new SilenceEffect(30, Rounds: 2)), new ScriptedRandom(0.0, 0.0, silenceRoll), Amplifier());

        Assert.Equal((1.4, rounds), (Math.Round(caster.Current.PhysicalDamage, 10), cast.SilenceRounds));
    }

    // 同一張表：放大的那一招後面緊接一筆 Amplified 的技能事件，同一個時間
    [Fact]
    public void An_amplified_event_follows_the_activation()
    {
        var outcome = WogBattle.Run(Holder(), Opponent(100_000), [Support(Fury), Amplifier()], new ScriptedRandom(0.5));

        var casts = outcome.Events.OfType<SkillEvent>().Take(2).ToList();
        Assert.Equal(("song", (SkillTriggerKind?)null), (casts[0].SkillId, casts[0].TriggerKind));
        Assert.Equal(("encore-8", SkillTriggerKind.Amplified, true, casts[0].AtSeconds, 0), (casts[1].SkillId, casts[1].TriggerKind, casts[1].Triggered, casts[1].AtSeconds, casts[1].ManaPointsCost));
    }

    // 不佔戰鬥時間：拿掉 Amplified 事件後，其餘事件的時間和沒有施放時放大時一樣
    [Fact]
    public void The_amplified_event_takes_no_battle_time()
    {
        static List<(Type, double)> Times(BattleOutcome outcome) =>
            [.. outcome.Events.Where(battleEvent => battleEvent is not SkillEvent { TriggerKind: SkillTriggerKind.Amplified }).Take(40).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds))];

        var amplified = WogBattle.Run(Holder(), Opponent(100_000), [Support(Fury), Amplifier()], new ScriptedRandom(0.5));
        var plain = WogBattle.Run(Holder(), Opponent(100_000), [Support(Fury)], new ScriptedRandom(0.5));

        Assert.Equal(Times(plain), Times(amplified));
    }

    // 規格「A failed roll changes nothing」：機率 25 擲 0.25 不中：+20%，沒有 Amplified
    [Fact]
    public void A_failed_roll_changes_nothing()
    {
        var (caster, cast) = CastWith(Support(Fury), new ScriptedRandom(0.0, 0.0, 0.25), Amplifier(chance: 25));

        Assert.Equal(1.2, caster.Current.PhysicalDamage, precision: 10);
        Assert.Empty(cast.AmplifiedBy);
    }

    // 規格「Only that activation is changed」：機率 60、冷卻 4、+20% 3 回合。第 1 回合條件擲 0.99 不中；第 2 回合發動、放大擲 0.0 成功；
    // 冷卻過後再發動時放大擲 0.99 不中
    [Fact]
    public void Only_that_activation_is_changed()
    {
        var caster = new SkillCaster(Holder(), [Support(SkillTiming.BeforeAttack, 60, 4, Fury), Amplifier(chance: 25)]);
        var random = new ScriptedRandom(0.5, 0.99, 0.5, 0.0, 0.5, 0.99);
        var inForce = new List<double>();
        var activated = new List<int>();
        for (var round = 1; round <= 9; round++)
        {
            if (round > 1)
            {
                caster.ExpireAtRoundStart();
            }

            if (caster.CastBeforeAttack(1000, 100, random).Count > 0)
            {
                activated.Add(round);
            }

            inForce.Add(Math.Round(caster.Current.PhysicalDamage, 10));
        }

        var second = activated[1];
        Assert.Equal(2, activated[0]);
        Assert.Equal([1.4, 1.4, 1.4], inForce.Skip(1).Take(3));
        Assert.Equal([1.2, 1.2, 1.2], inForce.Skip(second - 1).Take(3));
    }

    // 規格「It multiplies with buff amplifying」：常駐合奏 10、放大 +100%、一招持續中的 +20%：20 × 1.1 × 2 = 44
    [Fact]
    public void It_multiplies_with_buff_amplifying()
    {
        var chorus = new EquippedSkill(new SkillDefinition("chorus", "合奏", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new BuffAmplifyEffect(10)])]), 1, 9);

        var (caster, _) = CastWith(Support(Fury), new ScriptedRandom(0.0), Amplifier(), chorus);

        Assert.Equal(1.44, caster.Current.PhysicalDamage, precision: 10);
    }

    // 規格「Skills it does not roll for」：持有者放大機率 100；有沒有擲看耗用的亂數比沒有放大時多不多一個
    [Theory]
    [InlineData("a support skill with conditions that only silences the opponent", false)]
    [InlineData("a support skill with conditions that only restores HP at once", false)]
    [InlineData("an attack skill with a StatChange on the caster", false)]
    [InlineData("an always-on skill", false)]
    [InlineData("a support skill with conditions raising the caster's evasion rating", true)]
    [InlineData("a support skill of timing RoundEnd with conditions raising the caster's physical damage", true)]
    [InlineData("a support skill of timing AfterNormalAttackHit whose only raise is in an onHit list", false)]
    [InlineData("a support skill with conditions whose only raise has chance 30 and missed", true)]
    public void Skills_it_does_not_roll_for(string row, bool rolled)
    {
        var chance = new SkillCondition(SkillConditionKind.Chance, 100);
        EquippedSkill Skill(SkillTiming timing, SkillRole role, IReadOnlyList<SkillCondition> conditions, IReadOnlyList<SkillEffect> effects, IReadOnlyList<SkillStrike>? strikes = null) =>
            new(new SkillDefinition("skill", "skill", conditions.Count == 0 ? SkillType.Passive : SkillType.Active, timing, "",
                [new SkillLevel(1, 0, conditions.Count == 0 ? 0 : 4, conditions, [], effects) { Strikes = strikes ?? [] }]) { Role = role }, 1, 1);
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, null);
        var skill = row switch
        {
            "a support skill with conditions that only silences the opponent" => Skill(SkillTiming.BeforeAttack, SkillRole.Support, [chance], [new SilenceEffect(30, Rounds: 2)]),
            "a support skill with conditions that only restores HP at once" =>
                Skill(SkillTiming.BeforeAttack, SkillRole.Support, [chance], [new RestoreEffect(SkillResource.HitPoints, null, null, Rounds: 0) { PercentOfMaximum = 10 }]),
            "an attack skill with a StatChange on the caster" => Skill(SkillTiming.BeforeAttack, SkillRole.Attack, [chance], [Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, rounds: 1)], [strike]),
            "an always-on skill" => Skill(SkillTiming.BeforeAttack, SkillRole.Support, [], [Raise(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, rounds: 0)]),
            "a support skill with conditions raising the caster's evasion rating" => Skill(SkillTiming.BeforeAttack, SkillRole.Support, [chance], [Raise(SkillTarget.Caster, SkillStat.EvasionRating, 10)]),
            "a support skill of timing RoundEnd with conditions raising the caster's physical damage" => Skill(SkillTiming.RoundEnd, SkillRole.Support, [chance], [Fury]),
            "a support skill of timing AfterNormalAttackHit whose only raise is in an onHit list" =>
                Skill(SkillTiming.AfterNormalAttackHit, SkillRole.Support, [chance], [], [strike with { OnHit = [Fury] }]),
            _ => Skill(SkillTiming.BeforeAttack, SkillRole.Support, [chance], [Fury with { Chance = 30 }]),
        };

        int Consumed(params EquippedSkill[] more)
        {
            var caster = new SkillCaster(Holder() with { HealthPoints = 500 }, [skill, .. more]);
            var random = new ScriptedRandom(0.5);
            var casts = skill.Skill.Timing switch
            {
                SkillTiming.RoundEnd => caster.CastAtRoundEnd(500, 100, random),
                SkillTiming.AfterNormalAttackHit => caster.CastFollowUp(500, 100, random),
                _ when skill.Skill.Role == SkillRole.Attack => caster.CastAttack(500, 100, random),
                _ => caster.CastBeforeAttack(500, 100, random),
            };
            Assert.All(casts, cast => Assert.Equal(rolled && more.Length > 0, cast.AmplifiedBy.Count > 0));
            return random.Consumed;
        }

        Assert.Equal(rolled ? 1 : 0, Consumed(Amplifier()) - Consumed());
    }

    // 規格「The roll comes last」：條件 80、自己能力增減的機率 50、封鎖 30、放大 25。擲 0.79、0.49、0.29、0.24 依序剛好都中；
    // 順序換了就會有一個不中
    [Fact]
    public void The_roll_comes_last()
    {
        var support = Support(SkillTiming.BeforeAttack, 80, 10, Fury with { Chance = 50 }, new SilenceEffect(30, Rounds: 2));

        var (caster, cast) = CastWith(support, new ScriptedRandom(0.99, 0.79, 0.49, 0.29, 0.24), Amplifier(chance: 25));

        Assert.Equal((1.4, 2, 1), (Math.Round(caster.Current.PhysicalDamage, 10), cast.SilenceRounds, cast.AmplifiedBy.Count));
    }

    private static CombatantState Opponent(int hp) =>
        new(hp, 1000, 0, MaxManaPoints: 0, Damage.Fixed(1), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 規格「The opponent's rescue comes after the amplified event」：削減目前 HP 20% 把 300 削成 240（低於 25%），對手回 400；
    // 事件依序是施放、Amplified、對手的 Rescued，同一個時間
    [Fact]
    public void The_opponents_rescue_comes_after_the_amplified_event()
    {
        var rescue = new EquippedSkill(new SkillDefinition("prayer", "prayer", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1)])]), 1, 1);

        var outcome = WogBattle.Run(Holder(), Opponent(300), [Support(new PercentDamageEffect(20, Rounds: 0), Fury), Amplifier()], null, new ScriptedRandom(0.5), null,
            monsterSkills: [rescue]);

        var casts = outcome.Events.OfType<SkillEvent>().Take(3).ToList();
        Assert.Equal([("song", null), ("encore-8", SkillTriggerKind.Amplified), ("prayer", SkillTriggerKind.Rescued)],
            casts.Select(cast => (cast.SkillId, cast.TriggerKind)));
        Assert.Single(casts.Select(cast => cast.AtSeconds).Distinct());
        Assert.Equal(400, casts[2].Heal);
    }

    // 規格「Two holders of a successful roll」：欄位 8、9 各一個機率 100、+50% 的放大：+20% 變 +40%，兩筆 Amplified，欄位 8 的先
    [Fact]
    public void Two_holders_of_a_successful_roll()
    {
        var outcome = WogBattle.Run(Holder(), Opponent(100_000), [Support(Fury), Amplifier(percent: 50, slot: 9), Amplifier(percent: 50, slot: 8)], new ScriptedRandom(0.5));
        var (caster, _) = CastWith(Support(Fury), new ScriptedRandom(0.0), Amplifier(percent: 50, slot: 8), Amplifier(percent: 50, slot: 9));

        Assert.Equal(1.4, caster.Current.PhysicalDamage, precision: 10);
        Assert.Equal(["encore-8", "encore-9"],
            outcome.Events.OfType<SkillEvent>().Where(cast => cast.TriggerKind == SkillTriggerKind.Amplified).Take(2).Select(cast => cast.SkillId));
    }

    // 放大後的我方增益也傳到寵物：物理傷害 +50% 放大一倍是 +100%，寵物的 100 打出 200；沒有放大時是 150
    [Theory]
    [InlineData(true, 200)]
    [InlineData(false, 150)]
    public void The_pet_takes_the_amplified_change(bool amplified, int damage)
    {
        var pet = new BattlePet("小白", new CombatantState(1000, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(100), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10)
            { EntryRatings = BattleRatings.Zero with { Hit = 1000 } }, [], EntryPercent: 100);
        var target = Opponent(100_000) with { EntryRatings = BattleRatings.Zero with { PhysicalCriticalResistance = 1000 } };
        var song = Support(Raise(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 50));

        var outcome = WogBattle.Run(Holder(), target, amplified ? [song, Amplifier()] : [song], null, new ScriptedRandom(0.5), pet);

        Assert.Equal(damage, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Pet).Damage);
    }
}
