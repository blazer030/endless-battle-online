using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A level's strikes can be delayed」與 battle-turn-flow「A round runs in a fixed order」的延遲出手。
// 數值讓骰子不影響結果：主角的命中值高、怪物迴避 0（物理必中），雙方暴擊值 0（不暴擊）、怪物魔法抵抗 0；怪物命中值 0（命中率 10%），
// 亂數一律 0.5，所以怪物的物理攻擊都落空、先攻是怪物
public class WogBattleDelayedStrikeTests
{
    private const double Fallback = 0.5;

    private static readonly BattleRatings PlayerRatings = new(Hit: 100, Evasion: 100, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100);

    private static readonly BattleRatings MonsterRatings = new(Hit: 0, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    // 普通攻擊是 100 的魔法
    private static CombatantState Player(int hp = 1000, int sp = 100, int maxSp = 100) =>
        new(hp, 1000, sp, maxSp, PhysicalDamage: null, MagicDamage: Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = PlayerRatings,
        };

    private static CombatantState Monster(int hp = 100_000, int magic = 0) =>
        new(hp, hp, 0, 0, Damage.Fixed(100), Damage.Part(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = MonsterRatings,
        };

    private static SkillStrike Magic(double percent, int hits = 1) => new(StrikeSource.MagicDamage, percent, hits, DamageType.Magic, JudgedAs: null);

    private static SkillLevel Level(int cooldown, SkillCondition[]? conditions = null, SkillCost[]? costs = null, params SkillEffect[] effects) =>
        new(1, 0, cooldown, conditions ?? [new SkillCondition(SkillConditionKind.Chance, 100)], costs ?? [], effects);

    // 機率 100 的攻擊技能，那一級的出手延後 delay 回合
    private static EquippedSkill Delayed(int delay, IReadOnlyList<SkillStrike> strikes, int cooldown = 10, int slot = 1, string id = "meteor", SkillCost[]? costs = null) =>
        new(new SkillDefinition(id, "隕星", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(cooldown, costs: costs) with { Strikes = strikes, StrikeDelayRounds = delay }])
            { Role = SkillRole.Attack }, 1, slot);

    private static EquippedSkill Support(string id, int chance, int cooldown, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [Level(cooldown, [new SkillCondition(SkillConditionKind.Chance, chance)], effects: effects)]), 1, 1);

    // 第 round 回合的事件：從那一回合的回合事件（含）到下一回合的回合事件（不含）
    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent value || value.Round != round).TakeWhile((battleEvent, index) => index == 0 || battleEvent is not RoundEvent)];

    private static bool IsDelayed(BattleEvent battleEvent) => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Delayed };

    private static List<AttackEvent> PlayerAttacks(IEnumerable<BattleEvent> events) => [.. events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player)];

    // 規格「The strikes land two rounds later」
    [Fact]
    public void Strikes_land_two_rounds_after_the_activation()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)])], new ScriptedRandom(Fallback));

        var first = Round(outcome, 1);
        var activation = first.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "meteor", Triggered: false });
        Assert.True(activation >= 0);
        Assert.Equal([100], PlayerAttacks(first.Skip(activation)).Select(attack => attack.Damage));

        var second = Round(outcome, 2);
        Assert.DoesNotContain(second, battleEvent => battleEvent is SkillEvent { SkillId: "meteor" });
        Assert.Equal([100], PlayerAttacks(second).Select(attack => attack.Damage));

        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((CombatSide.Player, 400), (((AttackEvent)third[2]).Attacker, ((AttackEvent)third[2]).Damage));
        Assert.Equal([400, 100], PlayerAttacks(third).Select(attack => attack.Damage));
    }

    // 機率 100、冷卻 10 的攻擊技能，沒有出手清單：發動後照舊打普通攻擊
    private static EquippedSkill PlainAttack(int slot) =>
        new(new SkillDefinition("second", "第二招", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(10, effects: new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 1))])
            { Role = SkillRole.Attack }, 1, slot);

    // 常駐的普通攻擊命中後追加出手：照魔法傷害打 10%
    private static EquippedSkill Echo() =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [Magic(10)] }]) { Role = SkillRole.Support }, 1, 3);

    // 規格「The attack of the activation is not a normal attack」
    [Fact]
    public void The_attack_of_the_activation_is_not_a_normal_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)]), PlainAttack(slot: 2), Echo()], new ScriptedRandom(Fallback));

        var first = Round(outcome, 1);
        Assert.Equal([100], PlayerAttacks(first).Select(attack => attack.Damage));
        Assert.DoesNotContain(first, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.FollowUp } or SkillEvent { SkillId: "second" });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "second" });
    }

    // 第 1 回合發動、持續 5 回合：對怪物的持續傷害（魔法傷害的 10%）與自己的每回合回復（SP 上限的 10%）
    private static EquippedSkill[] DamageAndRestoreOverRounds() =>
    [
        Support("poison", 100, 10, new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.MagicDamage, 0.1)], Rounds: 5)) with { Slot = 2 },
        Support("regen", 100, 10, new RestoreOverTimeEffect(SkillResource.SkillPoints, Scaling: null, Rounds: 5) { PercentOfMaximum = 10 }) with { Slot = 3 },
    ];

    // 規格「Order at the beginning of the round」
    [Fact]
    public void Delayed_strikes_come_after_damage_and_restores_over_rounds()
    {
        var outcome = WogBattle.Run(Player(sp: 0), Monster(), [Delayed(2, [Magic(400)]), .. DamageAndRestoreOverRounds()], new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        var poison = third.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "poison", Lasting: true });
        var regen = third.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "regen" });
        var delayed = third.FindIndex(IsDelayed);
        Assert.Equal((1, 2, 3), (poison, regen, delayed));
    }

    // 規格 battle-turn-flow「Delayed strikes land after the restores」：持續傷害、每回合回復、延遲出手（技能事件與攻擊事件）都在補給之前
    [Fact]
    public void Delayed_strikes_land_after_the_restores_and_before_the_potion()
    {
        var supply = new SupplyState("item-potion", "藥水", HealthPoints: 0, ManaPoints: 10, Quantity: 9) { HealthPointsPercent = -1 };

        var outcome = WogBattle.Run(Player(sp: 0), Monster(), [Delayed(2, [Magic(400)]), .. DamageAndRestoreOverRounds()], supply, new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        Assert.Equal(
            ["RoundEvent", "SkillEvent:poison", "SkillEvent:regen", "SkillEvent:meteor", "AttackEvent", "PotionEvent"],
            third.Take(6).Select(battleEvent => battleEvent is SkillEvent skill ? $"SkillEvent:{skill.SkillId}" : battleEvent.GetType().Name));
        Assert.True(IsDelayed(third[3]));
    }

    // 規格 battle-turn-flow「The player's delayed strikes fall before the monster's」：雙方的延遲出手都會打倒對方；怪物 500 HP 在第 1、2 回合各吃 100
    [Fact]
    public void The_players_delayed_strikes_fall_before_the_monsters()
    {
        var monsterMeteor = Delayed(2, [Magic(10_000)], id: "monster-meteor");

        var outcome = WogBattle.Run(Player(), Monster(hp: 500, magic: 100), [Delayed(2, [Magic(400)])], supply: null, new ScriptedRandom(Fallback),
            pet: null, monsterSkills: [monsterMeteor]);

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, SkillId: "monster-meteor" });
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, TriggerKind: SkillTriggerKind.Delayed });
        Assert.Equal(new DefeatEvent(outcome.Events[^1].AtSeconds, CombatSide.Monster), outcome.Events[^1]);
        Assert.Equal((CombatSide.Player, 1000), (outcome.Winner!.Value, outcome.Player.HealthPoints));
    }

    // 規格「The landing can end the battle」：怪物 500 HP 在第 1、2 回合各吃 100，第 3 回合開頭剩 300
    [Fact]
    public void The_landing_can_end_the_battle()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 500), [Delayed(2, [Magic(400)])], new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        Assert.Equal(4, third.Count);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((400, 0), (((AttackEvent)third[2]).Damage, ((AttackEvent)third[2]).TargetHealthPointsAfter));
        Assert.Equal(CombatSide.Monster, ((DefeatEvent)third[3]).Loser);
    }

    // 規格「A battle that ends first drops the strikes」：怪物 150 HP，第 2 回合的普通攻擊打倒；下一場重新開始
    [Fact]
    public void A_battle_that_ends_first_drops_the_strikes()
    {
        var skills = new[] { Delayed(2, [Magic(400)]) };

        var first = WogBattle.Run(Player(), Monster(hp: 150), skills, new ScriptedRandom(Fallback));
        var next = WogBattle.Run(Player(), Monster(hp: 150), skills, new ScriptedRandom(Fallback));

        Assert.Equal(CombatSide.Monster, ((DefeatEvent)first.Events[^1]).Loser);
        Assert.DoesNotContain(first.Events.Concat(next.Events), IsDelayed);
    }

    // 規格「The values of the landing round are used」：魔法傷害 +50%（3 回合）的輔助技能第 1 回合沒擲中（亂數 0.99 → 100）、第 2 回合擲中（0.5 → 51）
    [Fact]
    public void The_landing_uses_the_values_of_that_round()
    {
        var focus = Support("focus", 60, 10, new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicDamage, Percent: 50, Amount: null, Scaling: null, Rounds: 3)) with { Slot = 2 };

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)]), focus], new ScriptedRandom(Fallback, 0.99));

        Assert.DoesNotContain(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { SkillId: "focus" });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "focus" });
        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(600, ((AttackEvent)third[2]).Damage);
    }

    // 規格「An effect in its last round still counts at the landing」：怪物第 1 回合發動的減傷 50%（2 回合）對第 3 回合開頭落下的一下仍有效
    [Fact]
    public void An_effect_in_its_last_round_still_counts_at_the_landing()
    {
        var guard = Support("guard", 100, 10, new DamageReductionEffect(SkillAttackKind.Any, 50, Rounds: 2));

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [guard]);

        Assert.Equal([200, 100], PlayerAttacks(Round(outcome, 3)).Select(attack => attack.Damage));
    }

    // 規格「The SP paid at the activation is used」：發動時付 50 SP、每 1 SP 加 1%；第 2 回合另一招又花掉 20 SP
    [Fact]
    public void The_skill_points_paid_at_the_activation_are_used()
    {
        var growing = Magic(100) with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamagePerSkillPointSpent, Percent: 1, Amount: null, Chance: null)] };
        var spender = new EquippedSkill(new SkillDefinition("spender", "spender", SkillType.Active, SkillTiming.BeforeAttack, "",
            [Level(10, [new SkillCondition(SkillConditionKind.Chance, 60)], [new SkillCost(SkillCostKind.SkillPoints, 20)],
                new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 1))]), 1, 2);

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [growing], costs: [new SkillCost(SkillCostKind.SkillPoints, 50)]), spender],
            new ScriptedRandom(Fallback, 0.99));

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "spender", ManaPointsAfter: 30 });
        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(150, ((AttackEvent)third[2]).Damage);
    }

    // 常駐：普通攻擊打中時攻擊技能的冷卻減 amount
    private static EquippedSkill Swordplay(int amount) =>
        new(new SkillDefinition("swordplay", "劍意", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ReduceCooldownEffect(SkillRole.Attack, amount) { Trigger = SkillEffectTrigger.NormalAttackHit }])]), 1, 4);

    private static bool IsActivation(BattleEvent battleEvent, string id) => battleEvent is SkillEvent { Triggered: false } skill && skill.SkillId == id;

    // 規格「The same skill waits for its strikes to land」：冷卻 3、延遲 3、普通攻擊命中減冷卻 5（第 2 回合命中就把冷卻減完）
    [Fact]
    public void Skill_does_not_activate_again_while_its_strikes_are_pending()
    {
        var meteor = Delayed(3, [Magic(400)], cooldown: 3, costs: [new SkillCost(SkillCostKind.SkillPoints, 10)]);

        var outcome = WogBattle.Run(Player(), Monster(), [meteor, Swordplay(5)], new ScriptedRandom(Fallback));

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "swordplay" });
        var third = Round(outcome, 3);
        Assert.DoesNotContain(third, battleEvent => battleEvent is SkillEvent { SkillId: "meteor" });
        Assert.Equal([100], PlayerAttacks(third).Select(attack => attack.Damage));
        Assert.Equal(90, outcome.Events.OfType<SkillEvent>().First(battleEvent => IsActivation(battleEvent, "meteor")).ManaPointsAfter);
        var fourth = Round(outcome, 4);
        Assert.True(IsDelayed(fourth[1]));
        Assert.DoesNotContain(fourth, battleEvent => IsActivation(battleEvent, "meteor"));
        Assert.Contains(Round(outcome, 5), battleEvent => IsActivation(battleEvent, "meteor"));
    }

    // 規格「Two skills due in the same round」：第 1 回合骰子 先攻 0.5、怪物命中 0.5、第 1 欄的 Chance 60 擲 0.99（沒過），第 2 欄延遲 3 發動；
    // 第 2 回合第 1 欄擲 0.5（過）、延遲 2：兩份都在第 4 回合落下，先發動的先落下
    [Fact]
    public void Two_skills_due_in_the_same_round_land_in_the_order_they_were_activated()
    {
        var slowFirst = new EquippedSkill(Delayed(2, [Magic(100)], id: "first").Skill with
        {
            Levels = [Level(10, [new SkillCondition(SkillConditionKind.Chance, 60)]) with { Strikes = [Magic(100)], StrikeDelayRounds = 2 }],
        }, 1, 1);
        var second = Delayed(3, [Magic(200)], id: "second", slot: 2);

        var outcome = WogBattle.Run(Player(), Monster(), [slowFirst, second], new ScriptedRandom(Fallback, 0.5, 0.5, 0.99));

        Assert.Contains(Round(outcome, 1), battleEvent => IsActivation(battleEvent, "second"));
        Assert.Contains(Round(outcome, 2), battleEvent => IsActivation(battleEvent, "first"));
        var fourth = Round(outcome, 4);
        Assert.Equal(
            ["second", "200", "first", "100"],
            fourth.Skip(1).Take(4).Select(battleEvent => battleEvent is SkillEvent skill ? skill.SkillId : ((AttackEvent)battleEvent).Damage.ToString()));
        Assert.True(IsDelayed(fourth[1]) && IsDelayed(fourth[3]));
    }

    // 規格「A reflection of the landing can fell the caster」：主角 250 HP，第 1、2 回合的普通攻擊各被反射 100，第 3 回合開頭剩 50
    [Fact]
    public void A_reflection_of_the_landing_can_fell_the_caster()
    {
        var mirror = Support("mirror", 100, 10, new ReflectEffect(100, Rounds: 5));
        var physical = new SkillStrike(StrikeSource.MagicDamage, 400, 1, DamageType.Physical, JudgedAs: null);

        var outcome = WogBattle.Run(Player(hp: 250), Monster(hp: 1000), [Delayed(2, [physical])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [mirror]);

        var third = Round(outcome, 3);
        Assert.Equal(5, third.Count);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((CombatSide.Player, 400), (((AttackEvent)third[2]).Attacker, ((AttackEvent)third[2]).Damage));
        Assert.Equal((CombatSide.Monster, SkillTriggerKind.Reflected, 400, 0), (((SkillEvent)third[3]).Caster, ((SkillEvent)third[3]).TriggerKind!.Value, ((SkillEvent)third[3]).Damage, ((SkillEvent)third[3]).OpponentHealthPointsAfter!.Value));
        Assert.Equal(CombatSide.Player, ((DefeatEvent)third[4]).Loser);
    }

    private static readonly BattleRatings PetRatings = new(Hit: 100, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    // 登場率 100、每回合活力擲 0.5：HP 過半就有動
    private static BattlePet Pet(int hp, int evasion = 0, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(hp, hp, 0, 0, Damage.Fixed(10), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
            { EntryRatings = PetRatings with { Evasion = evasion } }, skills, EntryPercent: 100);

    private static BattleOutcome WithPet(BattlePet pet, IReadOnlyList<EquippedSkill> monsterSkills, double fallback = Fallback) =>
        WogBattle.Run(Player(), Monster(magic: 100), [], supply: null, new ScriptedRandom(fallback), pet, monsterSkills: monsterSkills);

    // 規格「A monster's landing that fells the pet」：第 1 回合寵物登場、有動，怪物的延遲出手（2 下、各 200 魔法）以寵物為目標；
    // 寵物迴避高，怪物的普通攻擊打不中牠，第 3 回合開頭第一下打到 0 HP，第二下仍打牠，之後才倒下、戰鬥繼續
    [Fact]
    public void A_monsters_landing_that_fells_the_pet_is_finished_on_the_pet()
    {
        var outcome = WithPet(Pet(hp: 100, evasion: 100), [Delayed(2, [Magic(200, hits: 2)], id: "monster-meteor")]);

        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((CombatSide.Pet, 0), (((AttackEvent)third[2]).Target, ((AttackEvent)third[2]).TargetHealthPointsAfter));
        Assert.Equal((CombatSide.Pet, 0), (((AttackEvent)third[3]).Target, ((AttackEvent)third[3]).TargetHealthPointsAfter));
        Assert.IsType<PetDefeatEvent>(third[4]);
        Assert.Contains(third.Skip(5), battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.True(outcome.Rounds > 3);
    }

    // 規格「The monster's target」：怪物第 1 回合以寵物為目標發動；寵物 100 HP 時被那一次出手的普通攻擊（70% 命中、擲 0.5）打倒
    [Theory]
    [InlineData(10_000, CombatSide.Pet)]
    [InlineData(100, CombatSide.Player)]
    public void A_monsters_delayed_strikes_go_to_its_target_of_the_activation_round(int petHealthPoints, CombatSide thrownAt)
    {
        var outcome = WithPet(Pet(petHealthPoints), [Delayed(2, [Magic(100)], id: "monster-meteor")]);

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { SkillId: "monster-meteor", Triggered: false });
        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(thrownAt, ((AttackEvent)third[2]).Target);
    }

    // 規格「A pet that falls loses its pending strikes」：亂數一律 0.0（主角先攻、寵物每回合有動、怪物的物理必中）；寵物 150 HP 被怪物各打 100，第 2 回合倒下
    [Fact]
    public void A_pet_that_falls_loses_its_pending_strikes()
    {
        var outcome = WithPet(Pet(150, 0, Delayed(2, [Magic(100)], id: "pet-meteor")), [], fallback: 0.0);

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "pet-meteor", Triggered: false });
        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is PetDefeatEvent);
        Assert.DoesNotContain(outcome.Events, IsDelayed);
    }

    // 規格「A stunned or silenced caster's strikes still land」：怪物的輔助技能（Chance 60）第 1 回合擲 0.99 沒過、第 2 回合擲 0.5 過，
    // 對主角掛上 2 回合的暈眩或封鎖（主角的異常狀態抵抗 0）；第 3 回合開頭照樣落下
    public static TheoryData<string> CasterStates => new() { "stunned", "silenced", "neither" };

    [Theory]
    [MemberData(nameof(CasterStates))]
    public void A_stunned_or_silenced_casters_strikes_still_land(string state)
    {
        SkillEffect[] effects = state switch
        {
            "stunned" => [new StunEffect(Chance: 100, Rounds: 2)],
            "silenced" => [new SilenceEffect(Chance: 100, Rounds: 2)],
            _ => [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 2)],
        };
        var hex = Support("hex", 60, 10, effects);
        var player = Player() with { EntryRatings = PlayerRatings with { StatusResistance = 0 } };

        var outcome = WogBattle.Run(player, Monster(), [Delayed(2, [Magic(400)])], supply: null, new ScriptedRandom(Fallback, 0.99), pet: null, monsterSkills: [hex]);

        Assert.Contains(Round(outcome, 2), battleEvent => battleEvent is SkillEvent { SkillId: "hex" });
        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(400, ((AttackEvent)third[2]).Damage);
        Assert.Equal(state == "stunned", third.OfType<AttackEvent>().Any(attack => attack is { Attacker: CombatSide.Player, Stunned: true }));
    }

    // 普通攻擊是物理的主角：命中值 0 對上怪物迴避 100（命中率 10%，擲 0.5 落空）
    private static CombatantState Swordsman() =>
        new(1000, 1000, 100, 100, Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20)
        {
            EntryRatings = PlayerRatings with { Hit = 0 },
        };

    // 常駐：必定先手；迴避後下一次行動必定命中、必定暴擊
    private static EquippedSkill Duelist() =>
        new(new SkillDefinition("duelist", "決鬥", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ActsFirstEffect(), new GuaranteedStrikeEffect(AlwaysHit: true, AlwaysCritical: true) { Trigger = SkillEffectTrigger.Evaded }])]), 1, 4);

    // 規格「A guaranteed strike is neither applied nor used up」：主角必定先手，怪物每回合在主角之後打、落空（迴避），所以第 2 回合結束時必定命中、暴擊等著第 3 回合的行動
    [Fact]
    public void A_guaranteed_strike_is_neither_applied_to_nor_used_up_by_a_delayed_hit()
    {
        var physical = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null);
        var monster = Monster() with { EntryRatings = MonsterRatings with { Evasion = 100 } };

        var outcome = WogBattle.Run(Swordsman(), monster, [Delayed(2, [physical]), Duelist()], new ScriptedRandom(Fallback));

        var third = PlayerAttacks(Round(outcome, 3));
        Assert.Equal(2, third.Count);
        Assert.False(third[0].Parts.Single().Hit);
        Assert.Equal((true, true), (third[1].Parts.Single().Hit, third[1].Parts.Single().Critical));
    }

    // 規格「No skill follows a delayed hit」
    [Fact]
    public void No_skill_follows_a_delayed_hit()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [Magic(400)]), Echo()], new ScriptedRandom(Fallback));

        var third = Round(outcome, 3);
        var playerAction = third.FindIndex(2, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player });
        Assert.True(IsDelayed(third[1]));
        Assert.DoesNotContain(third.Take(playerAction), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.FollowUp });
        Assert.Contains(third.Skip(playerAction), battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.FollowUp });
    }

    // 規格「Effects that wait are decided at the landing」：等出手打完的對手物理護甲 −20%（2 回合）從落下的第 3 回合起算。
    // 怪物物理護甲 100、物理的主角（必中）每回合一下 100：護甲 100 時 50、80 時 56
    [Fact]
    public void Effects_that_wait_are_decided_at_the_landing()
    {
        var weaken = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalArmor, Percent: -20, Amount: null, Scaling: null, Rounds: 2) { When = SkillEffectWhen.AnyStrikeHit };
        var meteor = new EquippedSkill(Delayed(2, [Magic(400)]).Skill with { Levels = [Level(10, effects: weaken) with { Strikes = [Magic(400)], StrikeDelayRounds = 2 }] }, 1, 1);
        var monster = Monster() with { PhysicalArmor = 100 };
        var player = Swordsman() with { MagicDamage = Damage.Fixed(100), NormalAttack = NormalAttack.Physical, EntryRatings = PlayerRatings };

        var outcome = WogBattle.Run(player, monster, [meteor], new ScriptedRandom(Fallback));

        int Normal(int round) => PlayerAttacks(Round(outcome, round)).Last().Damage;
        Assert.Equal([50, 50, 56, 56, 50], Enumerable.Range(1, 5).Select(Normal));
    }

    // 規格「An effect on hit of a delayed entry」：一筆 2 下、打中時對手魔法護甲 −20%（1 回合）；怪物魔法護甲 100，主角的魔法每下 100：護甲 100 時 50、80 時 56
    [Fact]
    public void An_effect_on_hit_of_a_delayed_entry()
    {
        var lower = new StatChangeEffect(SkillTarget.Opponent, SkillStat.MagicArmor, Percent: -20, Amount: null, Scaling: null, Rounds: 1);
        var outcome = WogBattle.Run(Player(), Monster() with { MagicArmor = 100 }, [Delayed(2, [Magic(100, hits: 2) with { OnHit = [lower] }])], new ScriptedRandom(Fallback));

        Assert.Equal([50, 56, 56], PlayerAttacks(Round(outcome, 3)).Select(attack => attack.Damage));
        Assert.Equal([50], PlayerAttacks(Round(outcome, 4)).Select(attack => attack.Damage));
    }

    // 規格「A delayed hit sets off the opponent's rescue」：怪物 HP 上限 1000、開場 500，第 1、2 回合各吃 100，落下時 300；兩下各 100
    [Fact]
    public void A_delayed_hit_sets_off_the_opponents_rescue()
    {
        var grace = new EquippedSkill(new SkillDefinition("grace", "神恩", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1)])]), 1, 1);
        var monster = Monster(hp: 1000) with { HealthPoints = 500 };

        var outcome = WogBattle.Run(Player(), monster, [Delayed(2, [Magic(100, hits: 2)])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [grace]);

        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal(200, ((AttackEvent)third[2]).TargetHealthPointsAfter);
        Assert.Equal((CombatSide.Monster, SkillTriggerKind.Rescued, 400), (((SkillEvent)third[3]).Caster, ((SkillEvent)third[3]).TriggerKind!.Value, ((SkillEvent)third[3]).Heal));
        Assert.Equal(500, ((AttackEvent)third[4]).TargetHealthPointsAfter);
    }

    // 規格「A level's strikes can be delayed」：落下時開始的效果從落下的那一回合起算。延遲的一下打中時封鎖怪物 1 回合（怪物的異常狀態抵抗 0），
    // 怪物每回合都發動的輔助技能在落下的第 3 回合不發動、第 4 回合照常
    [Fact]
    public void A_silence_from_the_landing_lasts_through_the_landing_round()
    {
        var roar = Support("roar", 100, 0, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 1));
        var silencing = Magic(400) with { OnHit = [new SilenceEffect(Chance: 100, Rounds: 1)] };

        var outcome = WogBattle.Run(Player(), Monster(), [Delayed(2, [silencing])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [roar]);

        bool Roars(int round) => Round(outcome, round).Any(battleEvent => battleEvent is SkillEvent { SkillId: "roar" });
        Assert.Equal([true, true, false, true], Enumerable.Range(1, 4).Select(Roars));
    }

    // 同上，落下的一下帶出的技能（魔法命中後、自己物理傷害 +50%、1 回合）：物理的普通攻擊第 3 回合 150、第 4 回合回到 100
    [Fact]
    public void A_skill_set_off_by_the_landing_lasts_through_the_landing_round()
    {
        var spark = new EquippedSkill(new SkillDefinition("spark", "spark", SkillType.Active, SkillTiming.AfterMagicHit, "",
            [Level(0, effects: new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 50, Amount: null, Scaling: null, Rounds: 1))]), 1, 2);
        var player = Swordsman() with { MagicDamage = Damage.Fixed(100), NormalAttack = NormalAttack.Physical, EntryRatings = PlayerRatings };

        var outcome = WogBattle.Run(player, Monster(), [Delayed(2, [Magic(400)]), spark], new ScriptedRandom(Fallback));

        int Normal(int round) => PlayerAttacks(Round(outcome, round)).Last().Damage;
        Assert.Equal([100, 100, 150, 100], Enumerable.Range(1, 4).Select(Normal));
    }

    // 規格「A level's strikes can be delayed」：延後的一級從發動起持續到「發動時生效的效果」與「延後回合 + 落下後的持續」較長的那個。
    // 發動時對手魔法護甲 −20%（3 回合）、延後 2、冷卻 2：第 1 回合發動、第 3 回合落下，第 4 回合就能再發動
    [Fact]
    public void A_delayed_level_lasts_for_its_activation_effects_or_until_after_the_landing()
    {
        var lower = new StatChangeEffect(SkillTarget.Opponent, SkillStat.MagicArmor, Percent: -20, Amount: null, Scaling: null, Rounds: 3);
        var meteor = new EquippedSkill(Delayed(2, [Magic(400)]).Skill with { Levels = [Level(2, effects: lower) with { Strikes = [Magic(400)], StrikeDelayRounds = 2 }] }, 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(), [meteor], new ScriptedRandom(Fallback));

        bool Activates(int round) => Round(outcome, round).Any(battleEvent => IsActivation(battleEvent, "meteor"));
        Assert.Equal([true, false, false, true], Enumerable.Range(1, 4).Select(Activates));
    }

    // 怪物 SP 1000、第 1 回合發動改扣 SP 50%（10 回合）
    private static EquippedSkill ManaShield() => Support("mana-shield", 100, 10, new DamageToSkillPointsEffect(50, Rounds: 10));

    private static CombatantState ShieldedMonster() => Monster() with { ManaPoints = 1000, MaxManaPoints = 1000 };

    // 規格 skill-effects「Taking part of the damage from SP」：延遲的一下打在改扣 SP 生效中的一方，400 的一下 HP 200、SP 200
    [Fact]
    public void A_delayed_hit_on_a_shielded_side_takes_its_share_from_skill_points()
    {
        var outcome = WogBattle.Run(Player(), ShieldedMonster(), [Delayed(2, [Magic(400)])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [ManaShield()]);

        var third = Round(outcome, 3);
        Assert.True(IsDelayed(third[1]));
        Assert.Equal((200, 200), (((AttackEvent)third[2]).Damage, ((AttackEvent)third[2]).TargetManaPointsLoss));
    }

    // 同上，追加出手（迴響：魔法傷害的 10%）的一下 10：HP 5、SP 5
    [Fact]
    public void A_follow_up_hit_on_a_shielded_side_takes_its_share_from_skill_points()
    {
        var outcome = WogBattle.Run(Player(), ShieldedMonster(), [Echo()], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [ManaShield()]);

        var first = Round(outcome, 1);
        var followUp = first.FindIndex(battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.FollowUp });
        var echo = Assert.IsType<AttackEvent>(first[followUp + 1]);
        Assert.Equal((5, 5), (echo.Damage, echo.TargetManaPointsLoss));
    }

    // 寵物自己的延遲出手照樣落下：第 1 回合發動（照物理傷害 400%，寵物的物理 10），第 3 回合開頭打怪物 40
    [Fact]
    public void A_pets_delayed_strikes_land_on_the_monster()
    {
        var physical = new SkillStrike(StrikeSource.PhysicalDamage, 400, 1, DamageType.Physical, JudgedAs: null);

        var outcome = WithPet(Pet(10_000, 0, Delayed(2, [physical], id: "pet-meteor")), []);

        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, SkillId: "pet-meteor", Triggered: false });
        var third = Round(outcome, 3);
        var landing = third.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Pet, TriggerKind: SkillTriggerKind.Delayed });
        Assert.True(landing >= 0);
        var hit = Assert.IsType<AttackEvent>(third[landing + 1]);
        Assert.Equal((CombatSide.Pet, CombatSide.Monster, 40), (hit.Attacker, hit.Target, hit.Damage));
    }

    // 怪物 HP 上限 1000、開場 500，常駐低血回復（低於 25%、一次、回復 40%）；第 1、2 回合各吃 100，落下時 300
    private static readonly EquippedSkill MonsterGrace = new(new SkillDefinition("grace", "神恩", SkillType.Passive, SkillTiming.BeforeAttack, "",
        [new SkillLevel(1, 0, 0, [], [], [new RescueEffect(HitPointsBelow: 25, PercentOfMaximumHitPoints: 40, Uses: 1)])]), 1, 1);

    // design「和祈禱師、吟遊詩人零件的關係」：延遲出手命中後的封鎖機率加成讀那一下、低血回復之後的 HP。
    // 150 的一下打到 150（15%）→ 回復到 550（55%）；封鎖機率 1、對手 HP 高於 50% 時 +99：讀回復後的 HP 才封得住每回合發動的輔助技能
    [Fact]
    public void A_silence_bonus_of_a_delayed_hit_reads_the_health_points_after_the_rescue()
    {
        var roar = Support("roar", 100, 0, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 10, Amount: null, Scaling: null, Rounds: 1));
        var silencing = Magic(150) with { OnHit = [new SilenceEffect(Chance: 1, Rounds: 1) { ChanceBonus = new SilenceChanceBonus(OpponentHitPointsAbove: 50, Amount: 99) }] };
        var monster = Monster(hp: 1000) with { HealthPoints = 500 };

        var outcome = WogBattle.Run(Player(), monster, [Delayed(2, [silencing])], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [roar, MonsterGrace with { Slot = 2 }]);

        var third = Round(outcome, 3);
        Assert.Equal((150, SkillTriggerKind.Rescued), (((AttackEvent)third[2]).TargetHealthPointsAfter, ((SkillEvent)third[3]).TriggerKind!.Value));
        Assert.DoesNotContain(third, battleEvent => battleEvent is SkillEvent { SkillId: "roar" });
    }

    // design 同上：延遲出手被反射時，施放者的低血回復每一下之後檢查。主角 HP 上限 1000、開場 460，第 1、2 回合的普通攻擊各被反射 100，落下時 260；
    // 兩下各 100 都被反射：第一下後 160 → 回復 400 到 560，第二下後 460
    [Fact]
    public void A_reflected_delayed_hit_sets_off_the_casters_rescue_after_each_hit()
    {
        var mirror = Support("mirror", 100, 10, new ReflectEffect(100, Rounds: 5));
        var grace = new EquippedSkill(MonsterGrace.Skill, 1, 4);

        var outcome = WogBattle.Run(Player(hp: 460), Monster(), [Delayed(2, [Magic(100, hits: 2)]), grace], supply: null, new ScriptedRandom(Fallback), pet: null, monsterSkills: [mirror]);

        string Describe(BattleEvent battleEvent) => battleEvent switch
        {
            SkillEvent { TriggerKind: { } kind } skill => $"{skill.Caster} {kind}",
            AttackEvent attack => $"{attack.Attacker} hit",
            _ => battleEvent.GetType().Name,
        };
        Assert.Equal(["Player Delayed", "Player hit", "Monster Reflected", "Player Rescued", "Player hit", "Monster Reflected"], Round(outcome, 3).Skip(1).Take(6).Select(Describe));
        Assert.Equal(460, ((SkillEvent)Round(outcome, 3)[6]).OpponentHealthPointsAfter);
    }

    // design 同上：等出手打完、照傷害回復的效果用落下的各下傷害合計：兩下各 100、回復 50% → 100
    [Fact]
    public void A_restore_by_damage_waiting_for_a_landing_uses_the_damage_of_all_its_hits()
    {
        var drain = new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 50, Rounds: 0) { When = SkillEffectWhen.AnyStrikeHit };
        var meteor = new EquippedSkill(Delayed(2, [Magic(100, hits: 2)]).Skill with { Levels = [Level(10, effects: drain) with { Strikes = [Magic(100, hits: 2)], StrikeDelayRounds = 2 }] }, 1, 1);

        var outcome = WogBattle.Run(Player(hp: 500), Monster(), [meteor], new ScriptedRandom(Fallback));

        Assert.Equal([100], Round(outcome, 3).OfType<SkillEvent>().Where(skill => skill is { SkillId: "meteor", TriggerKind: null } && skill.Heal > 0).Select(skill => skill.Heal));
    }
}
