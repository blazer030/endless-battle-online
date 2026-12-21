using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The tamer parts beside the parts of the other tier-two jobs」。
// 戰鬥的例子：三方戰鬥值相同（命中 70、暴擊 20、抵抗 0）、護甲 0；擲 0.5 時都打中、不暴擊，活力 50% 以上過。
// 主角物理傷害 100、敏捷 1000（先攻）；怪物敏捷 10；寵物物理傷害 100、最大 HP 1000、登場率 100（第 1 回合就進場）
public class TamerPartsBesideOthersTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int healthPoints = 10_000, int maxHealthPoints = 10_000) =>
        new(healthPoints, maxHealthPoints, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 1000, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int healthPoints = 1_000_000, int armor = 0, int element = 0, int manaPoints = 0, int agility = 10, int evasion = 10) =>
        new(healthPoints, healthPoints, ManaPoints: manaPoints, MaxManaPoints: manaPoints, Damage.Fixed(at), null, armor, 0, Agility: agility, Spirit: 10, Element: element, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings with { Evasion = evasion } };

    private static BattlePet Pet(params EquippedSkill[] skills) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static EquippedSkill Support(string id, int slot, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, cooldown, [Always], [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static SkillStrike Strike(double percent = 100, int hits = 1) => new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null);

    // 攻擊技能：一筆出手、冷卻 cooldown
    private static EquippedSkill Attack(string id, int slot, SkillStrike strike, int cooldown = 200, SkillTiming timing = SkillTiming.BeforeAttack, int? delay = null,
        params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, timing, "", [new SkillLevel(1, 0, cooldown, [Always], [], effects) { Strikes = [strike], StrikeDelayRounds = delay }])
            { Role = SkillRole.Attack }, 1, slot);

    // 夾擊：主角一下物理傷害 100%，寵物補 80%
    private static EquippedSkill Pounce(SkillStrike? strike = null, double assist = 80, bool? alwaysHit = null) =>
        Attack("pounce", 1, strike ?? Strike(), effects: new PetAssistEffect(assist, alwaysHit));

    private static readonly EquippedSkill Revive = AlwaysOn("stay", 9, new PetReviveEffect(1, 30));

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 主角這回合的出手之後、寵物補的那一下
    private static AttackEvent ExtraHit(List<BattleEvent> events)
    {
        var heroAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        return Assert.IsType<AttackEvent>(events[heroAttack + 1]);
    }

    private static BattleOutcome Run(IReadOnlyList<EquippedSkill> heroSkills, BattlePet pet, IReadOnlyList<EquippedSkill>? monsterSkills = null, CombatantState? monster = null,
        CombatantState? hero = null, double roll = 0.5) =>
        WogBattle.Run(hero ?? Hero(), monster ?? Monster(), heroSkills, null, new ScriptedRandom(roll), pet, monsterSkills: monsterSkills ?? []);

    // 情境「The pet parts cannot be delayed or follow up」的例表：每一列斷言擋下它的那條規則
    public static TheoryData<string, SkillLevel, SkillRole, SkillTiming, string?> PlacementRows => new()
    {
        { "delay and PetAssist", new SkillLevel(1, 0, 3, [Always], [], [new PetAssistEffect(80)]) { Strikes = [Strike()], StrikeDelayRounds = 2 }, SkillRole.Attack, SkillTiming.BeforeAttack,
            "的效果 PetAssist 不能放在有 strikeDelayRounds 的一級" },
        { "delay and PetEntry", new SkillLevel(1, 0, 3, [Always], [], [new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit }]) { Strikes = [Strike()], StrikeDelayRounds = 2 },
            SkillRole.Attack, SkillTiming.BeforeAttack, "的效果 PetEntry 不能放在有 strikeDelayRounds 的一級" },
        { "follow-up and PetAssist", new SkillLevel(1, 0, 3, [Always], [], [new PetAssistEffect(80)]) { Strikes = [Strike()] }, SkillRole.Attack, SkillTiming.AfterNormalAttackHit,
            "的效果 PetAssist 不能放在時機是 AfterNormalAttackHit 的技能" },
        { "follow-up and PetEntry", new SkillLevel(1, 0, 3, [Always], [], [new PetEntryEffect(true) { When = SkillEffectWhen.AnyStrikeHit }]) { Strikes = [Strike()] }, SkillRole.Attack,
            SkillTiming.AfterNormalAttackHit, "的效果 PetEntry 不能放在時機是 AfterNormalAttackHit 的技能" },
        { "pet change with stacking", new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 5, null, null, 0)
            { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) }]), SkillRole.Support, SkillTiming.BeforeAttack,
            "的效果 StatChange 對象是寵物時不能有 scaling、chance、when、trigger、whileHitPointsBelow、openingRounds、extension、stacking" },
        { "pet change on skill activation chance", new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Pet, SkillStat.SkillActivationChance, 5, null, null, 0)]),
            SkillRole.Support, SkillTiming.BeforeAttack, "的效果 StatChange 對象是寵物時不能改 SkillActivationChance" },
        { "counts as normal attack and PetAssist", new SkillLevel(1, 0, 3, [Always], [], [new PetAssistEffect(80)]) { Strikes = [Strike() with { CountsAsNormalAttack = true }] },
            SkillRole.Attack, SkillTiming.BeforeAttack, null },
    };

    [Theory]
    [MemberData(nameof(PlacementRows))]
    public void The_pet_parts_cannot_be_delayed_or_follow_up(string row, SkillLevel level, SkillRole role, SkillTiming timing, string? problem)
    {
        var found = SkillPartRules.LevelPartsProblem(level, role, timing);

        Assert.True(problem is null ? found is null : found?.Contains(problem, StringComparison.Ordinal) == true, $"{row}: {found}");
    }

    // 情境「The extra hit starts nothing of the hero」：主角第 1 回合命中率 −100（只在這回合）、自己的出手全部落空，寵物必定命中的一下打中；
    // 普通攻擊命中後的追擊沒有發動，累加（每層物理傷害 +50%）沒有加層：第 2 回合主角普通攻擊打中是 100（有一層的話是 150）
    [Fact]
    public void The_extra_hit_starts_nothing_of_the_hero()
    {
        var blind = Support("blind", 2, 200, new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, -100, null, Rounds: 1));
        var chase = Attack("chase", 3, Strike(50), cooldown: 0, timing: SkillTiming.AfterNormalAttackHit);
        var stacked = AlwaysOn("stacked", 4, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, 0)
            { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, 10) });

        var outcome = Run([Pounce(Strike() with { CountsAsNormalAttack = true }, alwaysHit: true), blind, chase, stacked], Pet());

        var first = Round(outcome, 1);
        Assert.All(first.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player), attack => Assert.Equal(0, attack.Damage));
        Assert.Equal((CombatSide.Pet, 80), (ExtraHit(first).Attacker, ExtraHit(first).Damage));
        Assert.DoesNotContain(first, battleEvent => battleEvent is SkillEvent { SkillId: "chase" });
        Assert.Equal(100, Round(outcome, 2).OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
    }

    // 情境「A change on the pet is not a buff of the hero」的例表：增益放大 10%、輔助技能給自己物理傷害 +20%（3 回合）。
    // 只算那一招時主角是 +22%；對寵物的增減也被算成一招的話是 +24%。對寵物的增減本身不放大
    public static TheoryData<string, EquippedSkill, double, double> PetChangeRows => new()
    {
        { "always-on pet physical damage", AlwaysOn("pet-boost", 3, new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 20, null, null, 0)), 1.22, 1.20 },
        { "lasting pet magic damage", Support("pet-call", 3, 40, new StatChangeEffect(SkillTarget.Pet, SkillStat.MagicDamage, 25, null, null, 3)), 1.22, 1.25 },
    };

    [Theory]
    [MemberData(nameof(PetChangeRows))]
    public void A_change_on_the_pet_is_not_a_buff_of_the_hero(string row, EquippedSkill petChange, double heroPhysicalDamage, double petChangeInForce)
    {
        var caster = new SkillCaster(Hero(), [
            Support("raise", 1, 40, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, 3)),
            AlwaysOn("amplify", 2, new BuffAmplifyEffect(10)),
            petChange,
        ]) { PetStatus = () => new PetStatus(OnField: true, Fallen: false, 1000, 1000, 100) };
        caster.ExpireAtRoundStart();
        caster.CastBeforeAttack(10_000, 100, new ScriptedRandom(0.0));

        var onPet = caster.OnPet(new BattleModifiers());
        Assert.Equal((heroPhysicalDamage, petChangeInForce), (Math.Round(caster.Current.PhysicalDamage, 6),
            Math.Round(row.Contains("magic", StringComparison.Ordinal) ? onPet.MagicDamage : onPet.PhysicalDamage, 6)));
    }

    // 情境「A support skill of tamer parts only draws no amplify roll」：有沒有常駐的施放時放大，擲骰數一樣、也沒有被放大
    [Fact]
    public void A_support_skill_of_tamer_parts_only_draws_no_amplify_roll()
    {
        var call = Support("call", 1, 40, new PetEntryEffect(false), new PetRestoreEffect(15), new PetAlwaysActsEffect(3),
            new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 20, null, null, 3));

        (int Consumed, IReadOnlyList<EquippedSkill> AmplifiedBy) Cast(bool withEncore)
        {
            List<EquippedSkill> skills = [call];
            if (withEncore)
            {
                skills.Add(AlwaysOn("encore", 2, new CastAmplifyEffect(100, 10)));
            }

            var caster = new SkillCaster(Hero(), skills) { PetStatus = () => new PetStatus(OnField: true, Fallen: false, 500, 1000, 100) };
            caster.ExpireAtRoundStart();
            var random = new ScriptedRandom(0.0);
            var cast = Assert.Single(caster.CastBeforeAttack(10_000, 100, random), cast => cast.Equipped.Skill.Id == "call");
            return (random.Consumed, cast.AmplifiedBy);
        }

        var (withEncore, amplifiedBy) = Cast(withEncore: true);
        Assert.Equal(Cast(withEncore: false).Consumed, withEncore);
        Assert.Empty(amplifiedBy);
    }

    // 情境「The poison on the pet ends with the fall」：怪物第 1 回合疊 3 層毒在寵物身上（每層力量 × 1 ＝ 10、4 回合、冷卻 1），
    // 第 2 回合三下各 1000 把寵物打倒、主角讓牠以 300 回場；之間寵物不再跳毒，第 3 回合怪物再疊時從 0 層起 → 第 4 回合跳 3 層
    [Fact]
    public void The_poison_on_the_pet_ends_with_the_fall()
    {
        var poison = Attack("poison", 1, Strike() with { OnHit = [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], 4) { Layers = new DamageOverTimeLayers(3, 10) }] },
            cooldown: 1);
        var smash = Attack("smash", 2, Strike(10_000, 3));

        var outcome = Run([Revive], Pet(), [poison, smash], roll: 0.25);

        var ticks = outcome.Events.Select((battleEvent, index) => (battleEvent, index))
            .Where(entry => entry.battleEvent is SkillEvent { Lasting: true, TrueDamage: true, SkillId: "poison", Opponent: CombatSide.Pet }).ToList();
        var fall = outcome.Events.ToList().FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        var reapplied = outcome.Events.ToList().FindIndex(fall, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster, Target: CombatSide.Pet });
        Assert.True(fall > 0 && reapplied > fall);
        Assert.DoesNotContain(ticks, entry => entry.index > fall && entry.index < reapplied);
        Assert.Equal(3, ((SkillEvent)ticks.First(entry => entry.index > reapplied).battleEvent).Layers);
    }

    // 情境「The pet's pending strikes stay lost」：寵物第 1 回合發動延後 3 回合的出手（第 4 回合落下）；怪物每下 350，寵物 1000 → 650 → 300（30%，活力擲 0.25 過、
    // 仍是怪物的目標），第 3 回合被打倒、主角讓牠回場。對照列：怪物每下 10，寵物沒倒，第 4 回合照樣落下
    [Theory]
    [InlineData(10, true)]
    [InlineData(350, false)]
    public void The_pets_pending_strikes_stay_lost(int monsterAt, bool lands)
    {
        var delayed = Attack("ambush", 1, Strike(500), cooldown: 200, delay: 3);

        var outcome = Run([Revive], Pet(delayed), monster: Monster(at: monsterAt, agility: 100), hero: Hero() with { Agility = 10 }, roll: 0.25);

        Assert.Equal(!lands, outcome.Events.Any(battleEvent => battleEvent is PetDefeatEvent));
        Assert.Equal(lands, Round(outcome, 4).OfType<AttackEvent>().Any(attack => attack.Attacker == CombatSide.Pet && attack.Damage >= 500));
    }

    // 「DamageToSkillPoints、DamageCap、Endure」那一點：寵物補的一下照「寵物的一下」走怪物的改扣 SP、傷害上限、不屈（反射在 PetAssistTests）
    [Fact]
    public void The_extra_hit_meets_the_monsters_damage_to_skill_points()
    {
        var events = Round(Run([Pounce()], Pet(), [AlwaysOn("share", 1, new DamageToSkillPointsEffect(50, 0))], Monster(manaPoints: 1000)), 1);

        var extra = ExtraHit(events);
        Assert.Equal((CombatSide.Pet, 40, 40), (extra.Attacker, extra.Damage, extra.TargetManaPointsLoss));
    }

    [Fact]
    public void The_extra_hit_meets_the_monsters_damage_cap()
    {
        var events = Round(Run([Pounce()], Pet(), [AlwaysOn("cap", 1, new DamageCapEffect(5))], Monster(healthPoints: 1000)), 1);

        Assert.Equal((CombatSide.Pet, 50), (ExtraHit(events).Attacker, ExtraHit(events).Damage));
    }

    [Fact]
    public void The_extra_hit_meets_the_monsters_endure()
    {
        var events = Round(Run([Pounce()], Pet(), [AlwaysOn("endure", 1, new EndureEffect(1))], Monster(healthPoints: 150)), 1);

        var extra = ExtraHit(events);
        Assert.Equal((CombatSide.Pet, 1), (extra.Attacker, extra.TargetHealthPointsAfter));
        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, TriggerKind: SkillTriggerKind.Endured });
    }

    // 「TrueDamageShare、屬性、NextHit」那一點：主角的這些只屬於主角的一下，寵物補的一下和什麼都沒有時一樣。
    // 怪物護甲 100、屬性 2；主角整下真實傷害、火屬性（3）、下一擊 +100%，每一列先確認主角那一下真的變了
    [Theory]
    [InlineData("true damage share")]
    [InlineData("element")]
    [InlineData("next hit")]
    public void The_heros_hit_changes_leave_the_extra_hit_alone(string row)
    {
        var strike = row == "true damage share" ? Strike() with { Modifiers = [new StrikeModifier(StrikeModifierKind.TrueDamageShare, 100, null, null)] } : Strike();
        List<EquippedSkill> skills = [Pounce(strike)];
        if (row == "element")
        {
            skills.Add(AlwaysOn("blade", 2, new AttackElementEffect(new FixedElement(3), 0)));
        }
        else if (row == "next hit")
        {
            skills.Add(Support("focus", 2, 200, new NextHitEffect(100, AlwaysCritical: false)));
        }

        var events = Round(Run(skills, Pet(), monster: Monster(armor: 100, element: 2)), 1);
        var plain = Round(Run([Pounce()], Pet(), monster: Monster(armor: 100, element: 2)), 1);

        static AttackEvent Hero(List<BattleEvent> events) => events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.NotEqual((Hero(plain).Damage, Hero(plain).ElementMultiplier), (Hero(events).Damage, Hero(events).ElementMultiplier));
        Assert.Equal((CombatSide.Pet, ExtraHit(plain).Damage, 1.0), (ExtraHit(events).Attacker, ExtraHit(events).Damage, ExtraHit(events).ElementMultiplier));
    }

    // 「DamageOverTimeBoost」那一點：主角常駐的強化持續傷害 +100% 不加到寵物的毒（每跳力量 100 × 0.5 ＝ 50）
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void The_heros_damage_over_time_boost_leaves_the_pets_ticks(bool boosted)
    {
        var venom = Attack("venom", 1, Strike() with { OnHit = [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.5)], 4)] });
        EquippedSkill[] heroSkills = boosted ? [AlwaysOn("boost", 1, new DamageOverTimeBoostEffect(100, Critical: false))] : [];

        var outcome = Run(heroSkills, Pet(venom));

        var tick = Assert.IsType<SkillEvent>(Round(outcome, 2).First(battleEvent => battleEvent is SkillEvent { Lasting: true, SkillId: "venom" }));
        Assert.Equal((CombatSide.Pet, 50), (tick.Caster, tick.Damage));
    }

    // 「Cleanse」那一點：怪物第 1 回合讓寵物物理傷害 −50%（5 回合）；主角每回合發動的解除減益不解寵物身上的，第 2 回合寵物照樣打 50
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void The_heros_cleanse_leaves_the_pet_weakened(bool cleanses)
    {
        var curse = Support("curse", 1, 200, new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, 5));
        var cleanse = new EquippedSkill(new SkillDefinition("cleanse", "cleanse", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.HitPointsBelow, 100)], [], [new CleanseEffect(1)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = Run(cleanses ? [cleanse] : [], Pet(), [curse], hero: Hero(healthPoints: 9_000));

        var second = Round(outcome, 2);
        Assert.Equal(cleanses, second.Any(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "cleanse" }));
        Assert.Equal(50, second.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Pet).Damage);
    }

    // 「The pet's own … Endure and Rescue … come before a PetRevive」：怪物先攻、第 1 回合三下各 1000（不屈）或各 900（低血回復 25% 以下回 40%）打寵物；
    // 寵物自己的先作用，之後倒下才輪到主角的回場
    [Theory]
    [InlineData("endure", 10_000, SkillTriggerKind.Endured)]
    [InlineData("rescue", 9_000, SkillTriggerKind.Rescued)]
    public void The_pets_own_endure_and_rescue_come_before_the_return(string row, double percent, SkillTriggerKind kind)
    {
        SkillEffect own = row == "endure" ? new EndureEffect(1) : new RescueEffect(25, 40, 1);
        var smash = Attack("smash", 1, Strike(percent, 3));

        var events = Round(Run([Revive], Pet(AlwaysOn(row, 1, own)), [smash], monster: Monster(agility: 100), hero: Hero() with { Agility = 10 }, roll: 0.25), 1);

        var saved = events.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet } triggered && triggered.TriggerKind == kind);
        var fall = events.FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        var returned = events.FindIndex(battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
        Assert.True(saved >= 0 && saved < fall && fall < returned, $"{saved} {fall} {returned}");
    }

    // 前六次審查的「每一份倍率不低於 0」：對寵物的物理傷害 −150% 時那一份當 0，不變成負的
    [Fact]
    public void A_pet_change_below_minus_one_hundred_stops_at_zero()
    {
        var caster = new SkillCaster(Hero(), [AlwaysOn("drain", 1, new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, -150, null, null, 0))]);
        caster.ExpireAtRoundStart();

        Assert.Equal(0, caster.OnPet(new BattleModifiers()).PhysicalDamage);
    }
}
