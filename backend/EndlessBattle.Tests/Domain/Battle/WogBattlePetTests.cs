using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// ScriptedRandom 的換算同 WogBattleTests；寵物出擊率固定 35：rand(1,100) = 1 出擊、100 不出擊。
// 雙方只有物理那一份、護甲預設 0；敏捷 10 對 10 → 命中 96.2（擲 0.99 落空）、暴擊率 20
public class WogBattlePetTests
{
    private const string PetName = "小雪";
    // 沒有技能的第 1 回合：雙方出手在 1.0、1.5，寵物接在後面
    private const double PetAttackInFirstRound = 2.0;

    private static CombatantState Player(int hp = 100, int at = 10, int df = 0, int agi = 10, int au = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), MagicDamage: null, df, MagicArmor: 0, agi, au, Element: 0, Strength: at, Intelligence: 0);

    private static CombatantState Monster(int hp = 1000, int at = 0, int df = 0, int mdf = 0, int agi = 10, int au = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), MagicDamage: null, df, mdf, agi, au, Element: 0, Strength: at, Intelligence: 0);

    // 對上測試雪精的數值：df 6、mdf 4、agi 9、au 6，另給迴避 1000：敏捷 12 的玩家命中 12×125÷(12＋300) = 4.8，擲 0.99 落空；
    // 怪物命中 9×125÷(9＋3.6) = 89.3，擲 0.99 也落空
    private static CombatantState Sprite(int hp = 1000) =>
        Monster(hp, at: 0, df: 6, mdf: 4, agi: 9, au: 6) with { EntryRatings = new BattleRatings(9, Evasion: 1000, 9, 6, 9, 6, 6, 6) };

    private static PetCombatant Pet(int guard = 500) => new(PetName, Attack: 30, Magic: 20, guard, Activation: 35);

    private static BattleOutcome Run(CombatantState player, CombatantState monster, PetCombatant? pet, IRandomSource random) =>
        WogBattle.Run(player, monster, skills: [], supply: null, random, pet);

    // agi 相同 → 30% 先攻。擲骰：先攻 0.99 怪物先；命中 0.0；暴擊 0.99 不中；傷害吃掉 0.5 → 100；
    // 代擋 0.0 → 1 < 35 → 寵物承受 100，代擋量 500 → 400；玩家命中 0.99 落空；寵物出擊 0.99 不出擊
    [Fact]
    public void Battle_PetGuardAbsorbsHit()
    {
        var outcome = Run(Player(), Monster(at: 100), Pet(guard: 500), new ScriptedRandom(0.99, 0.99, 0.0, 0.99, 0.5, 0.0, 0.99, 0.99));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                new PetGuardEvent(1.0, PetName, Damage: 100, GuardAfter: 400, Retired: false),
                TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 1000),
                new RoundEvent(2.0, 2),
            },
            outcome.Events.Take(4));
        Assert.Equal(100, outcome.Player.HealthPoints);
    }

    // 怪物沒打中時不擲代擋：先攻 0.99 怪物先；命中 0.99 未命中；下一顆 0.0 是玩家的命中（若誤擲代擋就會被吃掉、玩家改擲 0.99 落空）；
    // 暴擊 0.99 不中；傷害吃掉 0.5 → 100
    [Fact]
    public void Battle_PetDoesNotGuardMisses()
    {
        var outcome = Run(Player(at: 100), Monster(at: 100), Pet(), new ScriptedRandom(0.99, 0.99, 0.99, 0.0, 0.99, 0.5));

        Assert.Empty(outcome.Events.OfType<PetGuardEvent>());
        Assert.Equal(
            TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
            outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player));
    }

    // 怪物物理 10。
    // 第 1 回合：先攻 0.99 怪物先；命中 0.0；暴擊 0.99 不中；傷害 0.5；代擋 0.0 成功 → 5 − 10 ≤ 0 退場；玩家命中 0.99 落空；退場後不擲出擊。
    // 第 2 回合：先攻 0.99 怪物先；命中 0.0；暴擊 0.99；傷害 0.5 → 10 打在玩家身上（100 → 90）；
    //           下一顆 0.0 是玩家的命中（若誤擲代擋會被代擋吃掉）。之後一律 0.0：寵物若還在就會出擊
    [Fact]
    public void Battle_PetRetiresWhenGuardDepleted()
    {
        var outcome = Run(Player(), Monster(at: 10), Pet(guard: 5),
            new ScriptedRandom(0.0, 0.99, 0.0, 0.99, 0.5, 0.0, 0.99, 0.99, 0.0, 0.99, 0.5, 0.0));

        Assert.Equal(new PetGuardEvent(1.0, PetName, Damage: 10, GuardAfter: 0, Retired: true), outcome.Events.OfType<PetGuardEvent>().Single());
        Assert.Contains(
            TestAttacks.One(2.0, CombatSide.Monster, AttackKind.Physical, hit: true, critical: false, damage: 10, elementMultiplier: 1.0, targetHealthPointsAfter: 90),
            outcome.Events);
        Assert.Empty(outcome.Events.OfType<PetAttackEvent>());
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }

    // 擲骰同 Battle_PetRetiresWhenGuardDepleted，代擋量 10 剛好被一下 10 打光 → 代擋量 0 也算退場：
    // 之後不再擲代擋（第 2 回合那下打在玩家身上），也不再擲出擊
    [Fact]
    public void Battle_PetRetiresWhenGuardHitsExactlyZero()
    {
        var outcome = Run(Player(), Monster(at: 10), Pet(guard: 10),
            new ScriptedRandom(0.0, 0.99, 0.0, 0.99, 0.5, 0.0, 0.99, 0.99, 0.0, 0.99, 0.5, 0.0));

        Assert.Equal(new PetGuardEvent(1.0, PetName, Damage: 10, GuardAfter: 0, Retired: true), outcome.Events.OfType<PetGuardEvent>().Single());
        Assert.Contains(
            TestAttacks.One(2.0, CombatSide.Monster, AttackKind.Physical, hit: true, critical: false, damage: 10, elementMultiplier: 1.0, targetHealthPointsAfter: 90),
            outcome.Events);
        Assert.Empty(outcome.Events.OfType<PetAttackEvent>());
    }

    // 開打時代擋量 0 的寵物不在場：不代擋、不出手、不擲任何骰，事件與耗用的亂數都和沒有寵物時相同
    [Fact]
    public void Battle_PetWithZeroGuardNeverRolls()
    {
        var seeded = new SeededRandom(42);
        var script = Enumerable.Range(0, 5000).Select(_ => seeded.NextDouble()).ToArray();
        var player = Player(hp: 300, at: 40, df: 20, agi: 12);
        var monster = Monster(hp: 300, at: 40, df: 20, agi: 11);
        var withoutPet = new ScriptedRandom(0.5, script);
        var zeroGuard = new ScriptedRandom(0.5, script);

        var expected = Run(player, monster, pet: null, withoutPet);
        var actual = Run(player, monster, Pet(guard: 0) with { Activation = 100 }, zeroGuard);

        Assert.Contains(expected.Events, battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster, Hit: true });
        Assert.Equivalent(expected.Events, actual.Events, strict: true);
        Assert.Equal(withoutPet.Consumed, zeroGuard.Consumed);
    }

    // 出擊是嚴格小於：擲到 35（0.345）等於出擊率 35 → 不代擋也不出手。
    // 擲骰同 Battle_PetGuardAbsorbsHit，代擋與出擊兩顆都換成 0.345；玩家 1000 血，這下 100 打在玩家身上
    [Fact]
    public void Battle_PetActivationRollEqualToActivationFails()
    {
        var outcome = Run(Player(hp: 1000), Monster(at: 100), Pet(), new ScriptedRandom(0.99, 0.99, 0.0, 0.99, 0.5, 0.345, 0.99, 0.345));

        Assert.Empty(outcome.Events.OfType<PetGuardEvent>());
        Assert.Empty(outcome.Events.OfType<PetAttackEvent>());
        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Monster, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
            outcome.Events.OfType<AttackEvent>().First());
    }

    // 寵物的暴擊比雙方的敏捷＋精神；技能只改戰鬥值、不改能力（規格 combat-stat-weights「Skills change battle ratings, not base stats」）：
    // 欄位 1 物理暴擊 +5%、欄位 2 對手物理暴擊抵抗 −5%，（敏捷＋精神）仍是 110 對 110 → 機率 20。
    // 擲骰：兩個技能各擲發動 0.0；先攻 0.0 玩家先；玩家命中 100×125÷(100＋30) = 96.2，擲 0.99 落空；怪物命中 95.1，擲 0.99 落空；
    // 寵物出擊 0.0、物理 0.0、命中 0.0、暴擊 0.205 → 20.5 ≥ 20 不暴擊 → 30 對 df 6 → 25。時間：兩個技能 1.0、1.5，雙方出手 2.0、2.5，寵物 3.0
    [Fact]
    public void Battle_PetCriticalIgnoresRatingChanges()
    {
        var focus = TestSkills.Battle("focus", "物暴提升", SkillPreset.PhysicalCriticalRatingUp);
        var expose = TestSkills.Battle("expose", "降敵物暴抗", SkillPreset.EnemyPhysicalCriticalResistanceDown);
        EquippedSkill[] skills = [new(focus, Level: 5, Slot: 1), new(expose, Level: 5, Slot: 2)];
        var player = new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 50, MagicArmor: 50, Agility: 100, Spirit: 10, Element: 0, Strength: 10, Intelligence: 0);
        var monster = Monster(at: 0, df: 6, mdf: 4, agi: 100, au: 10);

        var outcome = WogBattle.Run(player, monster, skills, supply: null,
            new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, 0.99, 0.0, 0.0, 0.0, 0.205), Pet());

        Assert.Equal(2, outcome.Events.OfType<SkillEvent>().Count(cast => cast.Caster == CombatSide.Player));
        var pet = outcome.Events.OfType<PetAttackEvent>().First();
        Assert.Equal((3.0, AttackKind.Physical, true, false, 25), (pet.AtSeconds, pet.Kind, pet.Hit, pet.Critical, pet.Damage));
    }

    // 規格 combat-formulas：寵物暴擊傷害固定 150%（物理、魔法都是），不看主人職業的暴擊傷害（這裡 200／180）。
    // 擲骰同 Battle_PetAttackIsReducedByArmor，暴擊擲 0.0 → 暴擊：物理 30×150% = 45 對 df 6 → 39.7 → 40；魔法 20×150% = 30 對 mdf 4 → 26.47 → 26
    [Theory]
    [InlineData(0.0, AttackKind.Physical, 40)]
    [InlineData(0.5, AttackKind.Magic, 26)]
    public void Battle_PetCriticalDamageStaysAt150(double kindRoll, AttackKind kind, int damage)
    {
        var player = Player(agi: 12) with { PhysicalCriticalDamage = 200, MagicCriticalDamage = 180 };

        var outcome = Run(player, Sprite(), Pet(), new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, kindRoll, 0.0, 0.0));

        var attack = outcome.Events.OfType<PetAttackEvent>().Single();
        Assert.Equal((kind, true, true, damage), (attack.Kind, attack.Hit, attack.Critical, attack.Damage));
    }

    // 擲骰：先攻 0.0 玩家先；玩家命中 0.99 落空；怪物只有物理（不擲方式）命中 0.99 落空；
    // 寵物：出擊 0.0 → 1 < 35；方式 rand(1,2) 依參數；命中 rand(1,3) 0.0 → 1 < 3；暴擊 0.99 不中；不擲浮動。
    // 物理 Attack 30 對 df 6：減 6/36 → 25；魔法 Magic 20 對 mdf 4：減 4/24 → 16.7 → 17
    [Theory]
    [InlineData(0.0, AttackKind.Physical, 25)]
    [InlineData(0.5, AttackKind.Magic, 17)]
    public void Battle_PetAttackIsReducedByArmor(double kindRoll, AttackKind kind, int damage)
    {
        var outcome = Run(Player(agi: 12), Sprite(), Pet(), new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, kindRoll, 0.0, 0.99));

        Assert.Equal(
            new PetAttackEvent(PetAttackInFirstRound, PetName, kind, Hit: true, Critical: false, damage, TargetHealthPointsAfter: 1000 - damage),
            outcome.Events.OfType<PetAttackEvent>().Single());
        Assert.Equal(1000 - damage, outcome.Monster.HealthPoints);
        Assert.Equal(damage, outcome.DamageDealtToMonster);
    }

    // 同上，命中擲 0.99 → rand(1,3) = 3 → 落空，傷害 0、不擲暴擊與傷害
    [Fact]
    public void Battle_PetMissesOneInThree()
    {
        var outcome = Run(Player(agi: 12), Sprite(), Pet(), new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, 0.0, 0.99));

        Assert.Equal(
            new PetAttackEvent(PetAttackInFirstRound, PetName, AttackKind.Physical, Hit: false, Critical: false, Damage: 0, TargetHealthPointsAfter: 1000),
            outcome.Events.OfType<PetAttackEvent>().Single());
        Assert.Equal(0, outcome.DamageDealtToMonster);
    }

    // 暴擊比（敏捷＋精神）：玩家 12＋10 = 22 對雪精 9＋6 = 15 → 20×5^((22÷15−1)÷2) = 29.12%。
    // 0.291 → 29.1 暴擊：30 × 150% = 45 對 df 6 → 39.7 → 40；0.292 → 29.2 不暴擊 → 25
    [Theory]
    [InlineData(0.291, true, 40)]
    [InlineData(0.292, false, 25)]
    public void Battle_PetCriticalComparesAgilityPlusSpirit(double criticalRoll, bool critical, int damage)
    {
        var outcome = Run(Player(agi: 12, au: 10), Sprite(), Pet(), new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, 0.0, 0.0, criticalRoll));

        var attack = outcome.Events.OfType<PetAttackEvent>().Single();
        Assert.Equal((true, critical, damage), (attack.Hit, attack.Critical, attack.Damage));
    }

    // 擲骰同 Battle_PetAttackIsReducedByArmor（物理）：雪精只剩 5 HP，寵物 25 擊倒 → 玩家勝，傷害計入
    [Fact]
    public void Battle_PetKillWinsTheFight()
    {
        var outcome = Run(Player(agi: 12), Sprite(hp: 5), Pet(), new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, 0.0, 0.0, 0.99));

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 5),
                TestAttacks.One(1.5, CombatSide.Monster, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 100),
                new PetAttackEvent(PetAttackInFirstRound, PetName, AttackKind.Physical, Hit: true, Critical: false, Damage: 25, TargetHealthPointsAfter: 0),
                new DefeatEvent(PetAttackInFirstRound, CombatSide.Monster),
            },
            outcome.Events);
        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(1, outcome.Rounds);
        Assert.Equal(25, outcome.DamageDealtToMonster);
        Assert.Equal(0, outcome.Monster.HealthPoints);
    }

    // 沒有寵物時新多載不擲任何多的骰：同一串亂數（取自 SeededRandom）跑舊多載與新多載，事件與用掉的亂數數相同
    [Fact]
    public void Battle_WithoutPetKeepsRandomSequence()
    {
        var seeded = new SeededRandom(42);
        var script = Enumerable.Range(0, 5000).Select(_ => seeded.NextDouble()).ToArray();
        var player = Player(hp: 300, at: 40, df: 20, agi: 12);
        var monster = Monster(hp: 300, at: 40, df: 20, agi: 11);
        var before = new ScriptedRandom(0.5, script);
        var after = new ScriptedRandom(0.5, script);

        var expected = WogBattle.Run(player, monster, skills: [], supply: null, before);
        var actual = WogBattle.Run(player, monster, skills: [], supply: null, after, pet: null);

        Assert.Equivalent(expected.Events, actual.Events, strict: true);
        Assert.Equal(
            (expected.Winner, expected.Rounds, expected.DamageDealtToMonster, expected.Player, expected.Monster),
            (actual.Winner, actual.Rounds, actual.DamageDealtToMonster, actual.Player, actual.Monster));
        Assert.Equal(before.Consumed, after.Consumed);
        Assert.True(before.Consumed > 10);
    }

    // 寵物出手佔一個動作，接在雙方出手之後，下一回合再晚 0.5 秒。局面同 Battle_PetAttackIsReducedByArmor（物理），雪精 1000 血打不倒
    [Fact]
    public void Pet_attack_follows_the_last_attack_by_half_a_second()
    {
        var outcome = Run(Player(agi: 12), Sprite(), Pet(), new ScriptedRandom(0.99, 0.0, 0.99, 0.99, 0.0, 0.0, 0.0, 0.99));

        Assert.Equal(
            [(typeof(RoundEvent), 1.0), (typeof(AttackEvent), 1.0), (typeof(AttackEvent), 1.5), (typeof(PetAttackEvent), 2.0), (typeof(RoundEvent), 2.5)],
            outcome.Events.Take(5).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 代擋就是怪物的那一下，不另外多佔時間。局面同 Battle_PetGuardAbsorbsHit
    [Fact]
    public void Pet_guard_takes_the_place_of_the_monster_hit()
    {
        var outcome = Run(Player(), Monster(at: 100), Pet(guard: 500), new ScriptedRandom(0.99, 0.99, 0.0, 0.99, 0.5, 0.0, 0.99, 0.99));

        Assert.Equal(
            [(typeof(RoundEvent), 1.0), (typeof(PetGuardEvent), 1.0), (typeof(AttackEvent), 1.5), (typeof(RoundEvent), 2.0)],
            outcome.Events.Take(4).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }
}
