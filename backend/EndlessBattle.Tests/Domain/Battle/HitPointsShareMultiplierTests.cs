using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A damage adjustment can depend on the two sides' HP shares」。擲 0.5 時怪物先攻、雙方都打中、不暴擊、魔法不被抵抗；
// 雙方護甲 0 時傷害不減；怪物先攻的一下即使沒有傷害也打掉 1
public class HitPointsShareMultiplierTests
{
    private static CombatantState Player(int hp, int maxHp = 1000, int physical = 100, int magic = 100) =>
        new(hp, maxHp, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(physical), MagicDamage: Damage.Fixed(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 100, Intelligence: 10);

    private static CombatantState Monster(int hp, int maxHp = 1000, int at = 0) =>
        new(hp, maxHp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static StrikeModifier ShareAboveOwn(double percent) =>
        new(StrikeModifierKind.DamageMultiplier, percent, Amount: null, Chance: null) { OpponentHitPointsShareAboveOwn = true };

    // 機率 100、冷卻 10 的攻擊技能，一筆出手
    private static EquippedSkill Strike(StrikeSource source, double percent, int hits, DamageType type, StrikeModifier modifier, string id = "holy-light") =>
        new(new SkillDefinition(id, "聖光", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(source, percent, hits, type, JudgedAs: null) { Modifiers = [modifier] }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static List<AttackEvent> AttacksBy(BattleOutcome outcome, CombatSide attacker) =>
        [.. outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == attacker)];

    // 規格「The multiplier counts only against a healthier opponent」：自己 400／1000（怪物先攻打掉 1，從 401 開始）、魔法 200%、對手 HP 比例高於自己時 ×1.25
    [Theory]
    [InlineData(4000, 10000, 200)]
    [InlineData(4001, 10000, 250)]
    [InlineData(300, 1000, 200)]
    [InlineData(1000, 1000, 250)]
    public void DamageMultiplier_OpponentShareAboveOwn_AppliesOnlyAgainstHealthierOpponent(int monsterHealthPoints, int monsterMaxHealthPoints, int damage)
    {
        var outcome = WogBattle.Run(Player(401), Monster(monsterHealthPoints, monsterMaxHealthPoints),
            [Strike(StrikeSource.MagicDamage, 200, 1, DamageType.Magic, ShareAboveOwn(125))], new ScriptedRandom(0.5));

        Assert.Equal(damage, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格「Each hit is judged on its own」：自己 500／1000（從 501 開始）、物理 100% 打 2 下 ×1.5、對手 600／1000 →
    // 第一下 150（剩 450），第二下時對手 450／1000 低於自己的 500／1000，100
    [Fact]
    public void Each_hit_is_judged_on_its_own()
    {
        var outcome = WogBattle.Run(Player(501), Monster(600), [Strike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, ShareAboveOwn(150))], new ScriptedRandom(0.5));

        Assert.Equal([150, 100], AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Damage));
    }

    // 規格「A monster's skill uses the same rule」：怪物 500／1000、角色 600／1000，怪物先攻的那一下 100 × 1.5
    [Fact]
    public void A_monsters_skill_uses_the_same_rule()
    {
        var outcome = WogBattle.Run(Player(600), Monster(500, at: 100), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Strike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, ShareAboveOwn(150), "monster-strike")]);

        Assert.Equal(150, AttacksBy(outcome, CombatSide.Monster)[0].Damage);
    }

    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, 10);

    // 三方戰鬥值相同（命中 70、暴擊 20），怪物敏捷高、一定先攻；寵物登場率 100、每場從滿 HP 開始
    private static CombatantState Hero(int hp, int at = 10) =>
        new(hp, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Fast(int hp, int at) =>
        new(hp, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(params EquippedSkill[] skills) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    // 規格「A monster's hit reads the combatant it is aimed at」：怪物 500／1000 每回合都放 400 的一下（冷卻 0）。
    // 第 1 回合寵物登場、是目標：寵物 1000／1000 高於怪物 → 600，寵物剩 400；
    // 第 2 回合寵物活力 40% 擲 0.5 沒過、待機，目標是主角 300／1000，低於怪物 → 400
    [Fact]
    public void A_monsters_hit_reads_the_combatant_it_is_aimed_at()
    {
        var skill = Strike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, ShareAboveOwn(150), "monster-strike");
        var everyRound = skill with { Skill = skill.Skill with { Levels = [skill.Skill.Levels[0] with { Cooldown = 0 }] } };

        var outcome = WogBattle.Run(Hero(300), Fast(500, at: 400), [], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [everyRound]);

        var hits = AttacksBy(outcome, CombatSide.Monster).Take(2).ToList();
        Assert.Equal([(CombatSide.Pet, 600), (CombatSide.Player, 400)], hits.Select(hit => (hit.Target, hit.Damage)));
    }

    // 規格「A pet's skill compares the pet with the monster」：怪物先攻的普通攻擊 700 把寵物打到 300／1000；主角 900／1000 打怪物 10（剩 490）；
    // 寵物的技能拿寵物的 300／1000 和怪物的 490／1000 比 → 10 × 1.5 = 15（讀主角的 900／1000 就不會加）
    [Fact]
    public void A_pets_skill_compares_the_pet_with_the_monster()
    {
        var pet = Pet(Strike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, ShareAboveOwn(150), "pet-strike"));

        var outcome = WogBattle.Run(Hero(900), Fast(500, at: 700), [], null, new ScriptedRandom(0.5), pet);

        Assert.Equal(15, AttacksBy(outcome, CombatSide.Pet)[0].Damage);
    }
}
