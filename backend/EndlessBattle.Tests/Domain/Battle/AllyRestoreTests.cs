using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Restores and cleanses can go to an ally」的 Restore：補 HP 比例較低的我方，相等給主角；補到寵物時施放事件 heal 0、
// 緊接一筆施放者是寵物的事件。主角最大 HP 2000、智力 100；寵物最大 HP 1000。寵物每場滿血開打，所以讓怪物第 1 回合打寵物
//（寵物登場、有動，怪物打牠），第 2 回合開頭的輔助階段才補；條件 PetAbsentOrHitPointsBelow 100 在第 1 回合（寵物滿血）不成立
public class AllyRestoreTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static readonly SkillCondition PetHurt = new(SkillConditionKind.PetAbsentOrHitPointsBelow, 100);

    private static CombatantState Hero(int healthPoints) =>
        new(healthPoints, 2000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 1000, Spirit: 10, Element: 0, Strength: 10, Intelligence: 100)
            { EntryRatings = Ratings };

    private static CombatantState Monster(int at, int healthPoints = 1_000_000, int maxHealthPoints = 1_000_000, int intelligence = 10) =>
        new(healthPoints, maxHealthPoints, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: intelligence)
            { EntryRatings = Ratings };

    private static BattlePet Pet(params EquippedSkill[] skills) => Pet(1000, skills);

    private static BattlePet Pet(int maxHealthPoints, params EquippedSkill[] skills) => Pet(maxHealthPoints, 100, skills);

    private static BattlePet Pet(int maxHealthPoints, int manaPoints, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(maxHealthPoints, maxHealthPoints, manaPoints, manaPoints, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 100) { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static RestoreEffect Mend(AllyTarget? target = AllyTarget.Ally) =>
        new(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 3)], null, 0) { Target = target };

    private static EquippedSkill Skill(SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition("mend", "癒合", SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 200, [condition], [], effects)])
            { Role = SkillRole.Support }, 1, 1);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    // 例表「who is healed」：寵物被打到 pet HP 後，第 2 回合補 300（智力 × 3），補到上限為止
    [Theory]
    [InlineData(1500, 400, "pet", 700, 0, 300)]
    [InlineData(800, 500, "hero", 1100, 300, 0)]
    [InlineData(1000, 500, "hero", 1300, 300, 0)]
    [InlineData(2000, 900, "pet", 1000, 0, 100)]
    public void The_heal_goes_to_the_ally_with_the_lower_share_of_hit_points(int heroHealthPoints, int petHealthPoints, string receives, int after, int castHeal, int petHeal)
    {
        var outcome = WogBattle.Run(Hero(heroHealthPoints), Monster(1000 - petHealthPoints), [Skill(PetHurt, Mend())], null, new ScriptedRandom(0.5), Pet());

        var events = Round(outcome, 2);
        var cast = events.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "mend" });
        Assert.Equal(castHeal, ((SkillEvent)events[cast]).Heal);
        if (receives == "pet")
        {
            var restored = Assert.IsType<SkillEvent>(events[cast + 1]);
            Assert.Equal((CombatSide.Pet, "mend", "癒合", 1, true, (SkillTriggerKind?)null, petHeal, events[cast].AtSeconds),
                (restored.Caster, restored.SkillId, restored.SkillName, restored.Level, restored.Triggered, restored.TriggerKind, restored.Heal, restored.AtSeconds));
            Assert.Equal(after, petHealthPoints + restored.Heal);
        }
        else
        {
            Assert.False(events[cast + 1] is SkillEvent { Caster: CombatSide.Pet });
            Assert.Equal(after, heroHealthPoints + castHeal);
        }
    }

    // 補到寵物的事件帶寵物的 SP（寵物每場滿 SP 開打、最大 70；主角 100）
    [Fact]
    public void The_pets_event_carries_its_skill_points()
    {
        var outcome = WogBattle.Run(Hero(2000), Monster(600), [Skill(PetHurt, Mend())], null, new ScriptedRandom(0.5), Pet(1000, 70));

        var events = Round(outcome, 2).OfType<SkillEvent>().ToList();
        Assert.Equal((100, 70), (events.Single(skill => skill is { Caster: CombatSide.Player, SkillId: "mend" }).ManaPointsAfter,
            events.Single(skill => skill.Caster == CombatSide.Pet).ManaPointsAfter));
    }

    // 付完消耗才選對象：主角 1200／2000（60%）、寵物被打到 500／1000（50%）。不扣 HP 時補寵物；扣 400 HP 後主角 800（40%）較低，補主角
    [Theory]
    [InlineData(0, CombatSide.Pet)]
    [InlineData(400, CombatSide.Player)]
    public void The_ally_is_picked_after_the_costs_are_paid(int healthPointsCost, CombatSide receives)
    {
        List<SkillCost> costs = healthPointsCost > 0 ? [new SkillCost(SkillCostKind.HitPoints, healthPointsCost)] : [];
        var mend = new EquippedSkill(new SkillDefinition("mend", "癒合", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 200, [PetHurt], costs, [Mend()])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(1200), Monster(500), [mend], null, new ScriptedRandom(0.5), Pet());

        var heal = Assert.Single(Round(outcome, 2).OfType<SkillEvent>(), skill => skill is { SkillId: "mend", Heal: > 0 });
        Assert.Equal((receives, 300), (heal.Caster, heal.Heal));
    }

    // 同一級「沒寫 target 的回復＋我方回復」，兩筆都是智力 × 1（100）、HP 低於 30% 時 ×2；主角 500／2000（25%）。
    // 沒寫 target 的讀付完消耗後的主角 → 200，主角到 700（35%）；我方那筆讀它要補的對象、補之前：
    // 沒帶寵物時是主角 35% → 100；寵物 290／1000（29%）較低時補寵物、讀寵物 → 200
    [Theory]
    [InlineData(null, 300, 0)]
    [InlineData(290, 200, 200)]
    public void The_low_hit_points_multiplier_of_an_ally_restore_reads_after_the_restore_before_it(int? petHealthPoints, int heal, int petHeal)
    {
        RestoreEffect Plain(AllyTarget? target) =>
            new(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 1)], null, 0) { Target = target, LowHitPoints = new LowHitPoints(30, 2) };
        var caster = new SkillCaster(Hero(500), [Skill(new SkillCondition(SkillConditionKind.Chance, 100), Plain(null), Plain(AllyTarget.Ally))])
        {
            PetStatus = () => petHealthPoints is { } pet ? new PetStatus(OnField: true, Fallen: false, HealthPoints: pet, MaxHealthPoints: 1000, EntryChance: 100) : null,
        };
        caster.ExpireAtRoundStart();

        var cast = Assert.Single(caster.CastBeforeAttack(healthPoints: 500, manaPoints: 100, new ScriptedRandom(0.0)));

        Assert.Equal((heal, petHeal), (cast.Heal, cast.PetHeal));
    }

    // 例表「the caster and the pet」裡寵物不在場或倒下的兩列：只看主角（主角 1000／2000 補 300），寵物不登場、不回場
    [Theory]
    [InlineData("off the field at 100 of 1000 HP")]
    [InlineData("fallen")]
    public void Without_a_pet_on_the_field_it_heals_the_hero(string pet)
    {
        var status = pet == "fallen"
            ? new PetStatus(OnField: false, Fallen: true, HealthPoints: 0, MaxHealthPoints: 1000, EntryChance: 26)
            : new PetStatus(OnField: false, Fallen: false, HealthPoints: 100, MaxHealthPoints: 1000, EntryChance: 26);
        var caster = new SkillCaster(Hero(1000), [Skill(new SkillCondition(SkillConditionKind.Chance, 100), Mend())]) { PetStatus = () => status };
        caster.ExpireAtRoundStart();

        var cast = Assert.Single(caster.CastBeforeAttack(healthPoints: 1000, manaPoints: 100, new ScriptedRandom(0.0)));

        Assert.Equal((300, 1300, 0), (cast.Heal, cast.HealthPointsAfter, cast.PetHeal));
        Assert.Empty(cast.PetEntries);
    }

    // 例表「the caster and the pet」裡沒帶寵物的主角：同一顆種子下，事件和沒寫 target 的同一個效果完全相同
    [Fact]
    public void A_hero_without_a_pet_heals_as_without_target()
    {
        EquippedSkill With(AllyTarget? target) => Skill(new SkillCondition(SkillConditionKind.HitPointsBelow, 60), Mend(target));
        var monster = Monster(150, healthPoints: 5000, maxHealthPoints: 5000);

        var ally = WogBattle.Run(Hero(2000), monster, [With(AllyTarget.Ally)], null, new SeededRandom(11));
        var self = WogBattle.Run(Hero(2000), monster, [With(null)], null, new SeededRandom(11));

        Assert.Contains(self.Events, battleEvent => battleEvent is SkillEvent { SkillId: "mend", Heal: > 0 });
        Assert.Equal(self.Events, ally.Events);
    }

    // 例表「the caster and the pet」裡的怪物：補自己（智力 100 × 3 = 300），同一顆種子下事件和沒寫 target 的相同
    [Fact]
    public void A_monster_heals_itself()
    {
        EquippedSkill With(AllyTarget? target) => Skill(new SkillCondition(SkillConditionKind.HitPointsBelow, 100), Mend(target));
        var monster = Monster(150, healthPoints: 1000, maxHealthPoints: 2000, intelligence: 100);

        var ally = WogBattle.Run(Hero(2000), monster, [], null, new SeededRandom(5), Pet(), monsterSkills: [With(AllyTarget.Ally)]);
        var self = WogBattle.Run(Hero(2000), monster, [], null, new SeededRandom(5), Pet(), monsterSkills: [With(null)]);

        Assert.Contains(ally.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, SkillId: "mend", Heal: 300 });
        Assert.Equal(self.Events, ally.Events);
    }

    // 例表「the caster and the pet」裡在場的寵物（主角 100／2000）：第 1 回合被打到 700，第 2 回合（活力 70% 過）補自己 300，主角沒有被補
    [Fact]
    public void A_pet_heals_itself_next_to_a_lower_hero()
    {
        var outcome = WogBattle.Run(Hero(100), Monster(300), [], null, new ScriptedRandom(0.5), Pet(Skill(PetHurt with { Kind = SkillConditionKind.HitPointsBelow }, Mend())));

        var heal = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "mend");
        Assert.Equal((CombatSide.Pet, 300), (heal.Caster, heal.Heal));
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "mend" });
    }

    // 「A share of the maximum is of the ally's maximum」：主角滿血、寵物 100／1000，回最大 HP 的 20% 是寵物的 200
    [Fact]
    public void A_share_of_the_maximum_is_of_the_allys_maximum()
    {
        var share = new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfMaximum = 20, Target = AllyTarget.Ally };

        var outcome = WogBattle.Run(Hero(2000), Monster(900), [Skill(PetHurt, share)], null, new ScriptedRandom(0.5), Pet());

        Assert.Equal(200, Round(outcome, 2).OfType<SkillEvent>().Single(skill => skill.Caster == CombatSide.Pet).Heal);
    }

    // 普通攻擊打中後的輔助技能（追加出手，冷卻 200）也替寵物回血：第 1 回合寵物被打到 400，第 2 回合主角打中後發動，
    // 回復 300 給比例較低的寵物（我方回復），或回復寵物最大 HP 的 30%（馴獸師的寵物回復）；緊接在追加出手的事件之後記寵物的事件
    [Theory]
    [InlineData("ally restore")]
    [InlineData("pet restore")]
    public void A_follow_up_restores_the_pet(string effect)
    {
        SkillEffect restore = effect == "ally restore" ? Mend() : new PetRestoreEffect(30);
        var followUp = new EquippedSkill(new SkillDefinition("mend", "癒合", SkillType.Active, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 200, [PetHurt], [], [restore])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(2000), Monster(600), [followUp], null, new ScriptedRandom(0.5), Pet());

        var events = Round(outcome, 2);
        var cast = events.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Player, SkillId: "mend", TriggerKind: SkillTriggerKind.FollowUp });
        var restored = Assert.IsType<SkillEvent>(events[cast + 1]);
        Assert.Equal((CombatSide.Pet, "mend", 300, events[cast].AtSeconds), (restored.Caster, restored.SkillId, restored.Heal, restored.AtSeconds));
    }

    // 規格「The low-HP multiplier reads the ally that is healed」：主角滿血 2000、智力 100，回復智力 × 6、對象我方、HP 低於 30% 時 ×1.5；
    // 寵物最大 HP 2000，第 1 回合被打到例表的 HP，第 2 回合補
    [Theory]
    [InlineData(600, 600)]
    [InlineData(599, 900)]
    public void The_low_hit_points_multiplier_reads_the_ally_that_is_healed(int petHealthPoints, int heal)
    {
        var mend = new RestoreEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Intelligence, 6)], null, 0)
            { Target = AllyTarget.Ally, LowHitPoints = new LowHitPoints(30, 1.5) };

        var outcome = WogBattle.Run(Hero(2000), Monster(2000 - petHealthPoints), [Skill(PetHurt, mend)], null, new ScriptedRandom(0.5), Pet(2000));

        Assert.Equal(heal, Round(outcome, 2).OfType<SkillEvent>().Single(skill => skill.Caster == CombatSide.Pet).Heal);
    }
}
