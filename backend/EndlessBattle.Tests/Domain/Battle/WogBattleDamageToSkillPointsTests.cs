using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Taking a share of damage from SP」。雙方護甲 0；擲 0.5 時輔助技能發動、怪物先攻、物理打中、不暴擊
//（怪物力量 20 對玩家力量 100：暴擊率 0）、不被魔法抵抗
public class WogBattleDamageToSkillPointsTests
{
    private static CombatantState Holder(int hp = 1000, int sp = 200, int maxSp = 1000) =>
        new(hp, 1000, sp, maxSp, PhysicalDamage: Damage.Fixed(1), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int physical = 300, int hp = 1, int maxHp = 1, int sp = 0) =>
        new(hp, maxHp, sp, MaxManaPoints: sp, Damage.Part(physical), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 機率 100、冷卻 10 的輔助技能
    private static EquippedSkill Support(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, 1);

    private static EquippedSkill AlwaysOn(string id, SkillEffect effect, int slot) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, slot);

    private static EquippedSkill Shield(double percent = 50) => Support("mana-shield", new DamageToSkillPointsEffect(percent, Rounds: 4));

    // 怪物的攻擊技能：機率 100、冷卻 10
    private static EquippedSkill MonsterAttack(params SkillStrike[] strikes) =>
        new(new SkillDefinition("monster-attack", "猛擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = strikes }]) { Role = SkillRole.Attack }, 1, 1);

    private static AttackEvent FirstAttackBy(BattleOutcome outcome, CombatSide attacker) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == attacker);

    // 怪物先打持有者一下，持有者再把 1 HP 的怪物打倒：整場只有怪物那一下
    private static BattleOutcome OneHit(CombatantState holder, IReadOnlyList<EquippedSkill> holderSkills, CombatantState? monster = null, IReadOnlyList<EquippedSkill>? monsterSkills = null) =>
        WogBattle.Run(holder, monster ?? Monster(), holderSkills, null, new ScriptedRandom(0.5), null, monsterSkills: monsterSkills);

    // 規格「A share of a hit is taken from SP」的第一列：50%、SP 200 受到 300 → HP −150、SP −150
    [Fact]
    public void Half_of_a_hit_is_taken_from_skill_points()
    {
        var outcome = OneHit(Holder(sp: 200), [Shield()]);

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((150, 150, 850), (hit.Damage, hit.TargetManaPointsLoss, hit.TargetHealthPointsAfter));
        Assert.Equal((850, 50), (outcome.Player.HealthPoints, outcome.Player.ManaPoints));
    }

    // 同一個情境的例表：無條件捨去、SP 不夠、SP 是 0
    [Theory]
    [InlineData(300, 200, 150, 150)]
    [InlineData(301, 200, 151, 150)]
    [InlineData(1, 200, 1, 0)]
    [InlineData(300, 40, 260, 40)]
    [InlineData(300, 0, 300, 0)]
    public void A_share_of_a_hit_is_taken_from_skill_points(int damage, int skillPoints, int healthPointsLost, int skillPointsLost)
    {
        var outcome = OneHit(Holder(sp: skillPoints), [Shield()], Monster(physical: damage));

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((healthPointsLost, skillPointsLost), (hit.Damage, hit.TargetManaPointsLoss));
        Assert.Equal((1000 - healthPointsLost, skillPoints - skillPointsLost), (outcome.Player.HealthPoints, outcome.Player.ManaPoints));
    }

    // 規格「Two parts」：物理 200、魔法 100 的一下，改扣的 150 先從魔法那一份扣 → 物理 150、魔法 0
    [Fact]
    public void The_share_comes_off_the_magic_part_first()
    {
        var twoSided = new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100 };
        var monster = Monster(physical: 200) with { MagicDamage = Damage.Fixed(100) };

        var outcome = OneHit(Holder(sp: 500), [Shield()], monster, [MonsterAttack(twoSided)]);

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal([(AttackKind.Physical, 150), (AttackKind.Magic, 0)], hit.Parts.Select(part => (part.Kind, part.Damage)));
        Assert.Equal((150, 150), (hit.Damage, hit.TargetManaPointsLoss));
    }

    // 規格「Damage over time is split」：怪物的毒每跳 100 真實傷害（力量 100 × 1，持有者的狀態抵抗 0）→ HP −50、SP −50
    [Fact]
    public void A_tick_of_damage_over_time_is_split()
    {
        var poison = Support("poison", new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));
        var holder = Holder(sp: 500) with { EntryRatings = new BattleRatings(20, 20, 20, 10, 20, 10, 10, StatusResistance: 0) };

        var outcome = WogBattle.Run(holder, Monster(physical: 0, hp: 100_000, maxHp: 100_000) with { Strength = 100 }, [Shield()], null, new ScriptedRandom(0.99, 0.0, 0.0),
            null, monsterSkills: [poison]);

        var tick = outcome.Events.OfType<SkillEvent>().First(skill => skill is { Caster: CombatSide.Monster, Lasting: true });
        Assert.Equal((50, 50), (tick.Damage, tick.OpponentManaPointsLoss));
    }

    // 規格「The cap comes first」：單次傷害上限 25%（250）先算，再分 → HP −125、SP −125
    [Fact]
    public void The_cap_comes_first()
    {
        var outcome = OneHit(Holder(sp: 500), [Shield(), AlwaysOn("cap", new DamageCapEffect(25), slot: 2)], Monster(physical: 800));

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((125, 125), (hit.Damage, hit.TargetManaPointsLoss));
    }

    // 規格「A blow that the SP share makes survivable」：100 HP 受到 150 → HP 那一份 75，剩 25，不撐住
    [Fact]
    public void A_blow_that_the_skill_point_share_makes_survivable()
    {
        var outcome = OneHit(Holder(hp: 100, sp: 500), [Shield(), AlwaysOn("unyielding", new EndureEffect(1), slot: 2)], Monster(physical: 150));

        Assert.Equal(25, FirstAttackBy(outcome, CombatSide.Monster).TargetHealthPointsAfter);
        Assert.DoesNotContain(outcome.Events, battleEvent => battleEvent is SkillEvent { TriggerKind: SkillTriggerKind.Endured });
    }

    // 規格「An execution is not split」：怪物（最大 HP 1000、300 HP、500 SP）帶改扣 SP 50%；玩家必定暴擊的 200 × 160% = 320 →
    // HP 那一份 160，剩 140，低於斬殺門檻 15%（150）→ 斬殺扣 140 HP、不扣 SP
    [Fact]
    public void An_execution_is_not_split()
    {
        var player = Holder() with { PhysicalDamage = Damage.Fixed(200), PhysicalCriticalDamage = 160 };
        var snipe = new EquippedSkill(new SkillDefinition("snipe", "要害狙擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] }],
            }]) { Role = SkillRole.Attack }, 1, 1);
        var execution = AlwaysOn("assassinate", new ExecuteEffect(15) { Trigger = SkillEffectTrigger.CriticalHit }, slot: 2);

        var outcome = WogBattle.Run(player, Monster(physical: 0, hp: 300, maxHp: 1000, sp: 500), [snipe, execution], null, new ScriptedRandom(0.5), null, monsterSkills: [Shield()]);

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((160, 160, 140), (hit.Damage, hit.TargetManaPointsLoss, hit.TargetHealthPointsAfter));
        var executed = outcome.Events.OfType<SkillEvent>().Single(skill => skill.TriggerKind == SkillTriggerKind.Executed);
        Assert.Equal((140, 0), (executed.Damage, executed.OpponentManaPointsLoss));
        Assert.Equal((0, 340), (outcome.Monster.HealthPoints, outcome.Monster.ManaPoints));
    }

    // 規格「Percents add up」：50 與 70 相加、最多 99 → 200 的一下 HP −2、SP −198
    [Fact]
    public void Percents_add_up_to_ninety_nine()
    {
        var outcome = OneHit(Holder(sp: 500), [Shield(50), Support("deep-shield", new DamageToSkillPointsEffect(70, Rounds: 4)) with { Slot = 2 }], Monster(physical: 200));

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((2, 198), (hit.Damage, hit.TargetManaPointsLoss));
    }

    // 規格「Only the HP share counts as damage dealt」：怪物帶改扣 SP 50%、500 SP；玩家整場只打中第 1 回合 300 的一下 → 逾時事件的累計傷害 150。
    // 擲骰：怪物發動 → 先攻 0.0（玩家先）→ 命中 0.0、暴擊 0.5、傷害；之後全 0.99（全部落空）
    [Fact]
    public void Only_the_health_point_share_counts_as_damage_dealt()
    {
        var player = Holder() with { PhysicalDamage = Damage.Fixed(300) };

        var outcome = WogBattle.Run(player, Monster(physical: 0, hp: 100_000, maxHp: 100_000, sp: 500), [], null, new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0), null,
            monsterSkills: [Shield()]);

        Assert.Equal(150, outcome.Events.OfType<TimeoutEvent>().Single().DamageDealt);
        Assert.Equal(150, outcome.DamageDealtToMonster);
    }

    // 規格「A skill that also removes SP」：100 SP 的持有者，怪物一招削減 80 SP 與目前 HP 的 10%（100）：先扣削減的 80，
    // 改扣的那一份以剩下的 20 為限 → HP −80、SP −100，技能事件 damage 80、opponentManaPointsLoss 100
    [Fact]
    public void A_skill_that_also_removes_skill_points()
    {
        var drain = Support("drain", new ReduceSkillPointsEffect(80, null, Rounds: 0), new PercentDamageEffect(10, Rounds: 0));

        var outcome = OneHit(Holder(sp: 100, maxSp: 100), [Shield()], Monster(physical: 0), [drain]);

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.Caster == CombatSide.Monster);
        Assert.Equal((80, 100, (int?)920), (cast.Damage, cast.OpponentManaPointsLoss, cast.OpponentHealthPointsAfter));
    }

    // 多段的時機：一次行動連打兩下（各 300），第二下用第一下扣過之後的 SP：SP 100 → 第一下 SP −100、HP −200，第二下 HP −300
    [Fact]
    public void The_second_hit_of_an_action_uses_the_skill_points_left()
    {
        var twoHits = new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null);

        var outcome = OneHit(Holder(sp: 100), [Shield()], monsterSkills: [MonsterAttack(twoHits)]);

        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(2);
        Assert.Equal([(200, 100), (300, 0)], hits.Select(hit => (hit.Damage, hit.TargetManaPointsLoss)));
    }

    // 多段的時機：持有者打出的一下引出反射，反射回來的那一筆各自分、用當下的 SP：反射 50% × 200 = 100，SP 只剩 30 → HP −70、SP −30
    [Fact]
    public void A_reflection_back_to_the_holder_is_split_with_its_skill_points_then()
    {
        var reflect = Support("reflect", new ReflectEffect(50, Rounds: 40));
        var player = Holder(sp: 30) with { PhysicalDamage = Damage.Fixed(200) };

        var outcome = WogBattle.Run(player, Monster(physical: 0, hp: 100_000, maxHp: 100_000), [Shield()], null, new ScriptedRandom(0.5), null, monsterSkills: [reflect]);

        var reflected = outcome.Events.OfType<SkillEvent>().First(skill => skill.TriggerKind == SkillTriggerKind.Reflected);
        Assert.Equal((70, 30), (reflected.Damage, reflected.OpponentManaPointsLoss));
    }

    // 對手照造成的傷害回復用 HP 那一份：怪物打 300、持有者改扣 150 → 怪物的嗜血（傷害的 50%）回復 75
    [Fact]
    public void The_attackers_drain_uses_the_health_point_share()
    {
        var drain = new EquippedSkill(new SkillDefinition("drain", "嗜血", SkillType.Active, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)])]), 1, 1);

        var outcome = OneHit(Holder(sp: 500), [Shield()], Monster(physical: 300, hp: 500, maxHp: 1000), [drain]);

        Assert.Equal(75, outcome.Events.OfType<SkillEvent>().First(skill => skill.Caster == CombatSide.Monster).Heal);
    }

    // 規格「The mage parts work for both sides」的「A monster pays part of the damage with its SP」：怪物 100 SP、自己的輔助技能改扣 50%，
    // 主角護甲後 300 的一下 → 怪物 HP −200、SP −100。主角力量 20 對怪物力量 100：暴擊率 0
    [Fact]
    public void A_monster_pays_part_of_the_damage_with_its_skill_points()
    {
        var player = Holder(sp: 0) with { PhysicalDamage = Damage.Fixed(300), Strength = 20, HealthPoints = 100_000, MaxHealthPoints = 100_000 };
        var monster = Monster(physical: 1, hp: 10_000, maxHp: 10_000, sp: 100) with { Strength = 100 };

        var outcome = OneHit(player, [], monster, [Shield()]);

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((200, 100, 9800), (hit.Damage, hit.TargetManaPointsLoss, hit.TargetHealthPointsAfter));
    }

    // 規格「A pet's shield covers the pet only」：寵物帶改扣 50% 的輔助技能，主角沒有。三方戰鬥值相同，擲 0.5 都打中、不暴擊（設定同 PetEffectOwnershipTests）。
    // 寵物 HP 400：第 1、2 回合有動、怪物打牠（各 −100 HP），第 3 回合 HP 50% 沒動，怪物改打主角；
    // 打在寵物身上的一下由寵物的 SP 分擔，打在主角身上的一下全扣 HP
    [Fact]
    public void A_pets_shield_covers_the_pet_only()
    {
        var ratings = new BattleRatings(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);
        var hero = new CombatantState(10_000, 10_000, 500, MaxManaPoints: 500, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = ratings };
        var monster = new CombatantState(100_000, 100_000, 0, MaxManaPoints: 0, Damage.Fixed(200), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 200, Intelligence: 10)
            { EntryRatings = ratings };
        var pet = new BattlePet("小白",
            new CombatantState(400, 400, 1000, MaxManaPoints: 1000, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
                { EntryRatings = ratings }, [Support("pet-shield", new DamageToSkillPointsEffect(50, Rounds: 10))], EntryPercent: 100);

        var outcome = WogBattle.Run(hero, monster, [], null, new ScriptedRandom(0.5), pet);

        var monsterHits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(10).ToList();
        var onPet = monsterHits.First(attack => attack.Target == CombatSide.Pet);
        var onPlayer = monsterHits.First(attack => attack.Target == CombatSide.Player);
        Assert.Equal((100, 100), (onPet.Damage, onPet.TargetManaPointsLoss));
        Assert.Equal((200, 0), (onPlayer.Damage, onPlayer.TargetManaPointsLoss));
        Assert.Equal(500, outcome.Player.ManaPoints);
    }
}
