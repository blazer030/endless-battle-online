using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Capping the damage of a single blow」。擲骰換算同 WogBattleSkillTests：擲 0.5 時怪物先攻、雙方都打中、
// 不暴擊、魔法不被抵抗；擲 0.99 時物理都落空。雙方護甲 0 時傷害不減
public class WogBattleDamageCapTests
{
    private static CombatantState Player(int hp, int maxHp) =>
        new(hp, maxHp, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int at = 0, int mat = 0, int strength = 20) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), Damage.Part(mat), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10);

    // 常駐的單次傷害上限
    private static EquippedSkill Cap(double percent, int slot = 1) =>
        new(new SkillDefinition("cap", "聖盾", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new DamageCapEffect(percent)])]), 1, slot);

    private static EquippedSkill MonsterSkill(SkillRole role, SkillEffect[] effects, IReadOnlyList<SkillStrike>? strikes = null) =>
        new(new SkillDefinition("monster-skill", "怪招", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects) { Strikes = strikes ?? [] }]) { Role = role }, 1, 1);

    private static List<AttackEvent> MonsterHits(BattleOutcome outcome) =>
        outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();

    // 規格「A blow is cut down to the cap」：最大 HP 2000、上限 25% → 500
    [Theory]
    [InlineData(300, 300)]
    [InlineData(500, 500)]
    [InlineData(501, 500)]
    [InlineData(1800, 500)]
    public void A_blow_is_cut_down_to_the_cap(int damage, int taken)
    {
        var outcome = WogBattle.Run(Player(2000, 2000), Monster(at: damage), [Cap(25)], new ScriptedRandom(0.5));

        var hit = MonsterHits(outcome)[0];
        Assert.Equal((taken, 2000 - taken), (hit.Damage, hit.TargetHealthPointsAfter));
        Assert.Equal(taken, hit.Parts.Sum(part => part.Damage));
    }

    // 規格「The pet guards a capped blow」：最大 HP 2000、上限 25%，護甲後 1800 的一下由寵物代擋 → 代擋量 500
    [Fact]
    public void The_pet_guards_a_capped_blow()
    {
        var pet = new PetCombatant("小狗", Attack: 10, Magic: 10, Guard: 100_000, Activation: 100);

        var outcome = WogBattle.Run(Player(2000, 2000), Monster(at: 1800), [Cap(25)], null, new ScriptedRandom(0.5), pet);

        var guard = outcome.Events.OfType<PetGuardEvent>().First();
        Assert.Equal((500, 100_000 - 500), (guard.Damage, guard.GuardAfter));
    }

    // 規格「Every hit is capped on its own」：3 下各 900，每下 500，剩 500 HP
    [Fact]
    public void Every_hit_is_capped_on_its_own()
    {
        var outcome = WogBattle.Run(Player(2000, 2000), Monster(at: 900), [Cap(25)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterSkill(SkillRole.Attack, [], [new SkillStrike(StrikeSource.PhysicalDamage, 100, 3, DamageType.Physical, JudgedAs: null)])]);

        Assert.Equal([1500, 1000, 500], MonsterHits(outcome).Take(3).Select(attack => attack.TargetHealthPointsAfter));
    }

    // 規格「Damage over time is capped」：最大 HP 400、上限 25% → 一跳 180 只扣 100（怪物力量 20 × 9；異常狀態抵抗 0；擲 0.99 出手都落空）
    [Fact]
    public void Damage_over_time_is_capped()
    {
        var poison = MonsterSkill(SkillRole.Support, [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 9)], Rounds: 3)]);
        var player = Player(400, 400) with { EntryRatings = BattleRatings.Zero };

        var outcome = WogBattle.Run(player, Monster(at: 100), [Cap(25)], null, new ScriptedRandom(0.99), null, monsterSkills: [poison]);

        // 戰鬥值全為 0 時迴避也是 0，怪物的普通攻擊會打中；那一跳之前的 HP 看最後一下普通攻擊
        var events = outcome.Events.ToList();
        var tickIndex = events.FindIndex(battleEvent => battleEvent is SkillEvent { Lasting: true, Caster: CombatSide.Monster });
        var before = events.Take(tickIndex).OfType<AttackEvent>().LastOrDefault(attack => attack.Attacker == CombatSide.Monster)?.TargetHealthPointsAfter ?? 400;
        var tick = (SkillEvent)events[tickIndex];
        Assert.Equal((100, (int?)(before - 100)), (tick.Damage, tick.OpponentHealthPointsAfter));
    }

    // 規格「Capping the damage of a single blow」：技能削減目前 HP 也受上限（削 100% 只扣 250）
    [Fact]
    public void A_cut_of_current_health_points_is_capped()
    {
        var cut = MonsterSkill(SkillRole.Support, [new PercentDamageEffect(100, Rounds: 0)]);

        var outcome = WogBattle.Run(Player(1000, 1000), Monster(), [Cap(25)], null, new ScriptedRandom(0.99), null, monsterSkills: [cut]);

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "monster-skill");
        Assert.Equal((250, (int?)750), (cast.Damage, cast.OpponentHealthPointsAfter));
    }

    // 規格「Two parts」：最大 HP 1000、上限 250；物理 200、魔法 150 的一下先扣魔法那一份 → 物理 200、魔法 50、合計 250
    [Fact]
    public void The_magic_part_is_cut_first()
    {
        var twoSided = new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100 };

        var outcome = WogBattle.Run(Player(1000, 1000), Monster(at: 200, mat: 150), [Cap(25)], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterSkill(SkillRole.Attack, [], [twoSided])]);

        var hit = MonsterHits(outcome)[0];
        Assert.Equal([200, 50], hit.Parts.Select(part => part.Damage));
        Assert.Equal(250, hit.Damage);
    }

    // 機率 100、冷卻 40 的反射，整場持續
    private static EquippedSkill Reflector(double percent, int slot = 2) =>
        new(new SkillDefinition("reflect", "反擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ReflectEffect(percent, Rounds: 40)])]), 1, slot);

    // 規格「The reflected share is not capped by the holder's own cap」：最大 HP 1000、上限 25%、反射 50%；
    // 怪物 800 的一下只扣 250，反射照護甲前的 800 算，怪物受到 400
    [Fact]
    public void The_reflected_share_is_not_capped_by_the_holders_own_cap()
    {
        var outcome = WogBattle.Run(Player(1000, 1000), Monster(at: 800), [Cap(25, slot: 1), Reflector(50)], new ScriptedRandom(0.5));

        var events = outcome.Events.ToList();
        var hitIndex = events.FindIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster });
        Assert.Equal(250, ((AttackEvent)events[hitIndex]).Damage);
        Assert.Equal(400, ((SkillEvent)events[hitIndex + 1]).Damage);
    }

    // 規格「Reflecting damage back」：攻擊方的上限會限制它受到的反射（怪物最大 HP 1000、上限 10% → 反射 400 只扣 100）
    [Fact]
    public void The_attackers_cap_limits_the_reflection()
    {
        var monster = Monster(at: 800) with { HealthPoints = 1000, MaxHealthPoints = 1000 };
        var monsterCap = new EquippedSkill(new SkillDefinition("monster-cap", "聖盾", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new DamageCapEffect(10)])]), 1, 1);

        var outcome = WogBattle.Run(Player(100_000, 100_000), monster, [Reflector(50)], null, new ScriptedRandom(0.5), null, monsterSkills: [monsterCap]);

        var reflected = outcome.Events.OfType<SkillEvent>().First(skill => skill.TriggerKind == SkillTriggerKind.Reflected);
        Assert.Equal((100, (int?)900), (reflected.Damage, reflected.OpponentHealthPointsAfter));
    }

    // 規格 skill-effects「A monster's cap」：最大 HP 1000、常駐上限 25% 的怪物，角色 900 的一下與寵物 400 的一下都只扣 250
    [Fact]
    public void A_monsters_cap_also_limits_the_pet()
    {
        var player = Player(100_000, 100_000) with { PhysicalDamage = Damage.Fixed(900) };
        var monster = Monster() with { HealthPoints = 1000, MaxHealthPoints = 1000 };
        var monsterCap = new EquippedSkill(new SkillDefinition("monster-cap", "聖盾", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new DamageCapEffect(25)])]), 1, 1);
        var pet = new BattlePet("小狗", Player(1000, 1000) with { PhysicalDamage = Damage.Fixed(400) }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(player, monster, [], null, new ScriptedRandom(0.5), pet: null, monsterSkills: [monsterCap], battlePet: pet);

        Assert.Equal(250, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
        Assert.Equal(250, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Pet && attack.Parts.Any(part => part.Hit)).Damage);
    }

    // 規格「Capping the damage of a single blow」：同時有好幾個上限時取最低的
    [Fact]
    public void The_lowest_cap_applies()
    {
        var outcome = WogBattle.Run(Player(2000, 2000), Monster(at: 1800), [Cap(25, slot: 1), Cap(10, slot: 2)], new ScriptedRandom(0.5));

        Assert.Equal(200, MonsterHits(outcome)[0].Damage);
    }
}
