using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Returning a fallen pet」與 pet-combat「A pet at 0 HP leaves the fight」。
// 三方戰鬥值相同、抵抗 0；擲 0.25 時都打中、不暴擊（暴擊 20%），活力 30% 過、40% 以上的機率都過。怪物先攻；寵物最大 HP 1000、物理傷害 100，
// 登場率 100（第 1 回合寵物步驟就進場、這回合行動，是怪物的目標）。主角帶常駐的不離不棄：1 次、30%
public class PetReviveTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int agility = 10) =>
        new(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: agility, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10, int armor = 0, int strength = 10) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, armor, 0, Agility: 100, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(params EquippedSkill[] skills) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill Passive(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 1);

    private static readonly EquippedSkill Revive = new(new SkillDefinition("stay", "不離不棄", SkillType.Passive, SkillTiming.BeforeAttack, "",
        [new SkillLevel(1, 0, 0, [], [], [new PetReviveEffect(1, 30)])]), 1, 9);

    private static EquippedSkill Support(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [Always], [], effects)]) { Role = SkillRole.Support }, 1, 1);

    // 只發動一次的攻擊技能：hits 下、每下是物理傷害的 percent%
    private static EquippedSkill Strikes(string id, double percent, int hits, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [Always], [], effects)
        {
            Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null)],
        }]) { Role = SkillRole.Attack }, 1, 1);

    // 怪物第 1 回合的三下，每下 1000
    private static readonly EquippedSkill Smash = Strikes("smash", 10_000, 3);

    private static readonly EquippedSkill Thorns = Passive("thorns", new ReflectEffect(50, 0));

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static BattleOutcome Run(IReadOnlyList<EquippedSkill> heroSkills, BattlePet pet, IReadOnlyList<EquippedSkill> monsterSkills, double roll = 0.25, CombatantState? monster = null) =>
        WogBattle.Run(Hero(), monster ?? Monster(), heroSkills, null, new ScriptedRandom(roll), pet, monsterSkills: monsterSkills);

    // 規格「The pet returns once」
    [Fact]
    public void The_pet_returns_once()
    {
        var events = Round(Run([Revive], Pet(), [Smash]), 1);

        var fall = events.FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        var first = Assert.IsType<AttackEvent>(events[fall - 1]);
        var revived = Assert.IsType<SkillEvent>(events[fall + 1]);
        var entered = Assert.IsType<PetEnterEvent>(events[fall + 2]);
        Assert.Equal((CombatSide.Monster, CombatSide.Pet, 0), (first.Attacker, first.Target, first.TargetHealthPointsAfter));
        Assert.Equal((CombatSide.Player, "stay", "不離不棄", 1, true, (SkillTriggerKind?)SkillTriggerKind.PetRevived, first.AtSeconds, first.AtSeconds),
            (revived.Caster, revived.SkillId, revived.SkillName, revived.Level, revived.Triggered, revived.TriggerKind, revived.AtSeconds, events[fall].AtSeconds));
        Assert.Equal((300, 1000, first.AtSeconds), (entered.HealthPoints, entered.MaxHealthPoints, entered.AtSeconds));
        Assert.Equal([CombatSide.Player, CombatSide.Player], events.Skip(fall).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Select(attack => attack.Target));
        Assert.DoesNotContain(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
    }

    // 規格「Vigor is rolled in the next round」：回場的 300 HP 是 30%，擲 0.25 過、0.35 不過
    [Theory]
    [InlineData(0.25, false)]
    [InlineData(0.35, true)]
    public void Vigor_is_rolled_in_the_next_round(double roll, bool idle)
    {
        var events = Round(Run([Revive], Pet(), [Smash], roll), 2);

        Assert.Equal(idle, events.Any(battleEvent => battleEvent is PetIdleEvent { Stunned: false }));
        Assert.Equal(!idle, events.Any(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet }));
    }

    // 規格「A returned pet that is kept active does not roll」：寵物必定行動第 1 回合發動、3 回合；第 2 回合擲 0.35（30% 不過）也照樣行動
    [Fact]
    public void A_returned_pet_that_is_kept_active_does_not_roll()
    {
        var events = Round(Run([Revive, Support("urge", new PetAlwaysActsEffect(3))], Pet(), [Smash], 0.35), 2);

        Assert.DoesNotContain(events, battleEvent => battleEvent is PetIdleEvent);
        Assert.Contains(events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
    }

    // 規格「The hero's change on the pet outlasts the fall」：常駐的寵物物理傷害 +20%，回場後打怪物 120
    [Fact]
    public void The_heros_change_on_the_pet_outlasts_the_fall()
    {
        var change = Passive("bond", new StatChangeEffect(SkillTarget.Pet, SkillStat.PhysicalDamage, 20, null, null, 0));

        var events = Round(Run([Revive, change], Pet(), [Smash]), 2);

        Assert.Equal([120], events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet).Select(attack => attack.Damage));
    }

    // 規格「What the pet cast and what was on the pet stay ended」：寵物第 1 回合破怪物的甲 50%、怪物第 1 回合暈寵物、砍寵物的物理傷害 50%（都 3 回合），
    // 寵物被打倒又回場後，第 2 回合寵物步驟不擲暈眩；寵物的一下和怪物沒放過削弱時一樣，主角的一下和寵物沒破過甲時一樣（怪物護甲 100）
    [Fact]
    public void What_the_pet_cast_and_what_was_on_the_pet_stay_ended()
    {
        var weaken = Support("weaken", new StunEffect(100, 3), new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, 3));
        var armorBreak = Support("break", new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, -50, null, null, 3));
        var monster = Monster(armor: 100);

        var events = Round(Run([Revive], Pet(armorBreak), [weaken, Smash], monster: monster), 2);
        var withoutPetSkill = Round(Run([Revive], Pet(), [weaken, Smash], monster: monster), 2);
        var withoutWeaken = Round(Run([Revive], Pet(), [Smash], monster: monster), 2);

        Assert.DoesNotContain(events, battleEvent => battleEvent is PetIdleEvent);
        Assert.Equal(withoutWeaken.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet).Select(attack => attack.Damage),
            events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet).Select(attack => attack.Damage));
        Assert.Equal(withoutPetSkill.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Damage,
            events.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Damage);
    }

    // 規格「Felled by a reflection in its own strike」：怪物第 1 回合把寵物打到 10，寵物的三下第一下 100 被反射 50 打倒、回場，後兩下不打
    [Fact]
    public void Felled_by_a_reflection_in_its_own_strike()
    {
        var events = Round(Run([Revive], Pet(Strikes("triple", 100, 3)), [Thorns], monster: Monster(at: 990)), 1);

        var petAttack = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet });
        Assert.IsType<SkillEvent>(events[petAttack + 1]);
        Assert.Equal(SkillTriggerKind.Reflected, ((SkillEvent)events[petAttack + 1]).TriggerKind);
        Assert.IsType<PetDefeatEvent>(events[petAttack + 2]);
        Assert.Equal(SkillTriggerKind.PetRevived, Assert.IsType<SkillEvent>(events[petAttack + 3]).TriggerKind);
        Assert.IsType<PetEnterEvent>(events[petAttack + 4]);
        Assert.Single(events.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Pet);
    }

    // 規格「Felled by the reflection of the extra hit」：寵物在 10 HP，主角的夾擊讓寵物補 80、被反射 40 打倒又回場，寵物這回合不再出手
    [Fact]
    public void Felled_by_the_reflection_of_the_extra_hit()
    {
        var pounce = Strikes("pounce", 100, 1, new PetAssistEffect(80));

        var events = Round(Run([Revive, pounce], Pet(), [Thorns], monster: Monster(at: 990)), 1);

        Assert.Contains(events, battleEvent => battleEvent is PetDefeatEvent);
        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.PetRevived });
        Assert.Equal([80], events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Pet).Select(attack => attack.Damage));
    }

    // 規格「The pet's own endurance comes first」：第一下寵物自己的不屈撐在 1 HP，第二下才倒下、由不離不棄帶回場，第三下打主角
    [Fact]
    public void The_pets_own_endurance_comes_first()
    {
        var events = Round(Run([Revive], Pet(Passive("grit", new EndureEffect(1))), [Smash]), 1);

        var monsterHits = events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([(CombatSide.Pet, 1), (CombatSide.Pet, 0)], monsterHits.Take(2).Select(attack => (attack.Target, attack.TargetHealthPointsAfter)));
        Assert.Equal(CombatSide.Player, monsterHits[2].Target);
        Assert.Contains(events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Endured });
        Assert.Single(events.OfType<PetDefeatEvent>());
        Assert.Single(events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.PetRevived);
    }

    // 規格「The second fall is final」：怪物每下 1000；第 1 回合倒下回場，第 2 回合 30% 的活力擲 0.25 過、又被打倒，之後不再回場、不再擲
    [Fact]
    public void The_second_fall_is_final()
    {
        var outcome = Run([Revive], Pet(), [], monster: Monster(at: 1000));

        Assert.Equal(2, outcome.Events.OfType<PetDefeatEvent>().Count());
        Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.PetRevived);
        var secondFall = outcome.Events.ToList().FindLastIndex(battleEvent => battleEvent is PetDefeatEvent);
        Assert.DoesNotContain(outcome.Events.Skip(secondFall + 1), battleEvent => battleEvent is PetEnterEvent or PetIdleEvent or AttackEvent { Attacker: CombatSide.Pet });
        Assert.All(outcome.Events.Skip(secondFall + 1).OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster), attack => Assert.Equal(CombatSide.Player, attack.Target));
    }

    // 規格「Returned from poison at the start of a round」：怪物第 1 回合毒寵物（每回合 力量 100 × 10 = 1000），第 2 回合開頭寵物被毒倒又回場，
    // 同一回合的寵物步驟擲活力（擲 0.35，30% 不過）；毒隨著倒下結束，第 3 回合開頭寵物不再中毒
    [Fact]
    public void Returned_from_poison_at_the_start_of_a_round()
    {
        var poison = Support("venom", new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 10)], 5));

        var outcome = Run([Revive], Pet(), [poison], 0.35, Monster(strength: 100));

        var round2 = Round(outcome, 2);
        var fall = round2.FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        Assert.True(fall >= 0);
        Assert.Equal(SkillTriggerKind.PetRevived, Assert.IsType<SkillEvent>(round2[fall + 1]).TriggerKind);
        Assert.IsType<PetEnterEvent>(round2[fall + 2]);
        Assert.Contains(round2.Skip(fall + 3), battleEvent => battleEvent is PetIdleEvent { Stunned: false });
        Assert.DoesNotContain(Round(outcome, 3), battleEvent => battleEvent is PetDefeatEvent);
    }
}
