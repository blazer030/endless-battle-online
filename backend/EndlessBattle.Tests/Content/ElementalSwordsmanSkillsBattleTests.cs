using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-two-elemental-swordsman 的戰鬥情境（正式內容）。雙方暴擊值 0、護甲 0、魔法抵抗 0：攻擊事件的各份就是護甲前的傷害；
// 主角一定打中，怪物打不中（另外寫明的除外）
public class ElementalSwordsmanSkillsBattleTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private const int Water = 2;

    private static BattleRatings Ratings(int hit, int evasion) => new(Hit: hit, Evasion: evasion, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 0, StatusResistance: 0);

    private static CombatantState Swordsman(int physical, int? magic = null, int element = 0, int manaPoints = 200) =>
        new(100_000, 100_000, manaPoints, 200, Damage.Fixed(physical), magic is null ? null : Damage.Fixed(magic.Value), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: element, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit: 100, evasion: 0), NormalAttack = magic is null ? NormalAttack.Physical : NormalAttack.Both };

    // 怪物沒有傷害、打不中；physical 給了就是一定打中、物理一下 physical 的怪物
    private static CombatantState Monster(int element = Water, int physicalArmor = 0, int physical = 0) =>
        new(1_000_000, 1_000_000, 0, 0, Damage.Fixed(physical), null, PhysicalArmor: physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: element, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit: physical > 0 ? 1000 : 0, evasion: 0) };

    // 每一下照回合記下來：(回合, 攻擊事件)
    private static List<(int Round, AttackEvent Attack)> HitsByRound(BattleOutcome outcome, CombatSide side)
    {
        var round = 0;
        var hits = new List<(int, AttackEvent)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is AttackEvent { Stunned: false } attack && attack.Attacker == side)
            {
                hits.Add((round, attack));
            }
        }

        return hits;
    }

    private static int[] PartsOf(AttackEvent attack) => [.. attack.Parts.Select(part => part.Damage)];

    private static EquippedSkill Equip(string skillId, int level, int slot) => new(Content.GetSkill(skillId), level, slot);

    private static IEnumerable<AttackEvent> PlayerHits(BattleOutcome outcome) =>
        outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player && !attack.Stunned);

    // 規格「元素共鳴」的「Damage is raised and the attack takes an element」：物理 100 × 1.2 = 120，擲到攻擊屬性 1（地）剋制怪物的 2（水）→ 144、倍率 1.2
    [Fact]
    public void Damage_is_raised_and_the_attack_takes_an_element()
    {
        var outcome = WogBattle.Run(Swordsman(100), Monster(), [Equip("skill-613", 1, slot: 4)], new ElementRolls(0.5, 1));

        var hit = PlayerHits(outcome).First();
        Assert.Equal((144, 1.2), (hit.Damage, hit.ElementMultiplier));
    }

    // 同一條的「The disadvantaged element is never rolled」：每回合五選一（沒有被水剋的 3（火）），整場沒有一下的屬性倍率低於 1
    [Fact]
    public void The_disadvantaged_element_is_never_rolled()
    {
        var rolls = new RecordingRandom(new SeededRandom(18));

        var outcome = WogBattle.Run(Swordsman(100), Monster(), [Equip("skill-613", 1, slot: 4)], rolls);

        var hits = PlayerHits(outcome).ToList();
        Assert.True(hits.Count > 10, $"只打了 {hits.Count} 下");
        Assert.All(hits, hit => Assert.True(hit.ElementMultiplier >= 1, $"{hit.ElementMultiplier}"));
        Assert.Contains(hits, hit => hit.ElementMultiplier > 1);
        Assert.NotEmpty(rolls.ElementCandidates);
        Assert.All(rolls.ElementCandidates, candidates => Assert.Equal(5, candidates));
    }

    // 同一條的「It works on any job」：練滿元素劍士的戰士（職業換算出的戰鬥者，傷害固定 100 方便比對）裝上元素共鳴，擲骰與加成和元素劍士相同
    [Fact]
    public void The_mastery_works_on_any_job()
    {
        var warrior = CombatBridge.ToCombatant(TestCharacters.Default(1, "戰士", 1, 1, DateTimeOffset.UnixEpoch), Content.GetJob("job-6"), []);
        warrior = warrior with { PhysicalDamage = Damage.Fixed(100), MagicDamage = null, PhysicalArmor = 0, EntryRatings = Ratings(hit: 100, evasion: 0) };
        var rolls = new ElementRolls(0.5, 1);

        var outcome = WogBattle.Run(warrior, Monster(), [Equip("skill-613", 1, slot: 4)], rolls);

        var hit = PlayerHits(outcome).First();
        Assert.Equal((144, 1.2), (hit.Damage, hit.ElementMultiplier));
        Assert.Equal(5, rolls.Candidates[0]);
    }

    // 規格「元素斬」的「One hit with a physical and a magic part」：物理 200、魔法 100、Lv 1（90%）→ 一下兩份 180、90，這次出手不再打普通攻擊
    [Fact]
    public void One_hit_with_a_physical_and_a_magic_part()
    {
        var outcome = WogBattle.Run(Swordsman(200, 100), Monster(element: 0), [Equip("skill-791", 1, slot: 1)], new ScriptedRandom(0.5));

        var first = HitsByRound(outcome, CombatSide.Player).Where(hit => hit.Round == 1).Select(hit => hit.Attack).ToList();
        var attack = Assert.Single(first);
        Assert.Equal([(AttackKind.Physical, 180), (AttackKind.Magic, 90)], attack.Parts.Select(part => (part.Kind, part.Damage)));
    }

    // 同一條的「The element advantage is raised from level 5」：Lv 5（108%）物理 216、魔法 108；剋制時 1.2 × 1.2、被剋時照樣 0.8
    [Theory]
    [InlineData(0, 216, 108)]
    [InlineData(1, 311, 156)]
    [InlineData(3, 173, 86)]
    public void The_element_advantage_is_raised_from_level_5(int attackElement, int physical, int magic)
    {
        var outcome = WogBattle.Run(Swordsman(200, 100, element: attackElement), Monster(), [Equip("skill-791", 5, slot: 1)], new ScriptedRandom(0.5));

        Assert.Equal([physical, magic], PartsOf(HitsByRound(outcome, CombatSide.Player)[0].Attack));
    }

    // 同一條的「Level 10 turns part of each part into true damage」：Lv 10（130%）物理 260、魔法 130，各三成不看護甲；
    // 物理護甲 182 把 182 減成 91 → 78 + 91 = 169，魔法護甲 0 → 39 + 91 = 130
    [Fact]
    public void Level_10_turns_part_of_each_part_into_true_damage()
    {
        var outcome = WogBattle.Run(Swordsman(200, 100), Monster(element: 0, physicalArmor: 182), [Equip("skill-791", 10, slot: 1)], new ScriptedRandom(0.5));

        Assert.Equal([169, 130], PartsOf(HitsByRound(outcome, CombatSide.Player)[0].Attack));
    }

    // 規格「元素汲取」的「It is used only when SP is low」：Lv 1、最大 SP 200；低於一半才發動，回復最大值的 10%
    [Theory]
    [InlineData(100, null)]
    [InlineData(99, 119)]
    [InlineData(0, 20)]
    public void It_is_used_only_when_skill_points_are_low(int skillPoints, int? after)
    {
        var outcome = WogBattle.Run(Swordsman(100, manaPoints: skillPoints), Monster(), [Equip("skill-792", 1, slot: 1)], new ScriptedRandom(0.5));

        var casts = outcome.Events.OfType<SkillEvent>().Where(cast => cast.SkillId == "skill-792").ToList();
        if (after is null)
        {
            Assert.Empty(casts);
            return;
        }

        Assert.Equal(after, casts[0].ManaPointsAfter);
    }

    // 同一條的「Both parts of 元素斬 take the boost」：物理、魔法都 100；同一回合先元素汲取 Lv 5、再元素斬 Lv 5（108%）→ 兩份各 108 × 1.3 = 140；
    // 下一回合的普通攻擊（兩面）不再加成
    [Fact]
    public void Both_parts_of_the_slash_take_the_boost()
    {
        var outcome = WogBattle.Run(Swordsman(100, 100, manaPoints: 90), Monster(element: 0),
            [Equip("skill-792", 5, slot: 2), Equip("skill-791", 5, slot: 1)], new ScriptedRandom(0.5));

        var hits = HitsByRound(outcome, CombatSide.Player);
        Assert.Contains(outcome.Events.OfType<SkillEvent>(), cast => cast.SkillId == "skill-792");
        Assert.Equal([140, 140], PartsOf(hits.Single(hit => hit.Round == 1).Attack));
        Assert.Equal([100, 100], PartsOf(hits.Single(hit => hit.Round == 2).Attack));
    }

    // 同一條的「Level 10 makes the next hit critical」：暴擊傷害物理 150、魔法 140，怪物不會被暴擊；
    // 元素汲取 Lv 10 之後的普通攻擊兩份都暴擊：100 × 1.3 × 1.5 = 195、100 × 1.3 × 1.4 = 182
    [Fact]
    public void Level_10_makes_the_next_hit_critical()
    {
        var swordsman = Swordsman(100, 100, manaPoints: 90) with { PhysicalCriticalDamage = 150, MagicCriticalDamage = 140 };

        var outcome = WogBattle.Run(swordsman, Monster(element: 0), [Equip("skill-792", 10, slot: 1)], new ScriptedRandom(0.5));

        var attack = HitsByRound(outcome, CombatSide.Player)[0].Attack;
        Assert.Equal([(true, 195), (true, 182)], attack.Parts.Select(part => (part.Critical, part.Damage)));
    }

    // 規格「元素護體」的「The element of the round decides how hard the monster hits」：Lv 1（減傷 5%），水屬性怪物物理一下 100；
    // 擲到火被剋 1.2 → 114、地剋水 0.8 → 76、風不相干 → 95
    [Theory]
    [InlineData(3, 114)]
    [InlineData(1, 76)]
    [InlineData(5, 95)]
    public void The_element_of_the_round_decides_how_hard_the_monster_hits(int rolledElement, int taken)
    {
        var outcome = WogBattle.Run(Swordsman(0), Monster(physical: 100), [Equip("skill-793", 1, slot: 4)], new ElementRolls(0.5, rolledElement));

        Assert.Equal(taken, HitsByRound(outcome, CombatSide.Monster)[0].Attack.Damage);
    }

    // 同一條的「Level 5 never takes the disadvantaged element」：每回合五選一（沒有被水剋的火），整場怪物沒有一下的屬性倍率高於 1
    [Fact]
    public void Level_5_never_takes_the_disadvantaged_element()
    {
        var rolls = new RecordingRandom(new SeededRandom(18));

        var outcome = WogBattle.Run(Swordsman(0), Monster(physical: 100), [Equip("skill-793", 5, slot: 4)], rolls);

        var hits = HitsByRound(outcome, CombatSide.Monster).Select(hit => hit.Attack).ToList();
        Assert.True(hits.Count > 10, $"只打了 {hits.Count} 下");
        Assert.All(hits, hit => Assert.True(hit.ElementMultiplier <= 1, $"{hit.ElementMultiplier}"));
        Assert.Contains(hits, hit => hit.ElementMultiplier < 1);
        Assert.NotEmpty(rolls.ElementCandidates);
        Assert.All(rolls.ElementCandidates, candidates => Assert.Equal(5, candidates));
    }

    // 轉給真正的亂數來源，記下每次屬性擲骰的候選數（NextInt(5 或 6)）
    private sealed class RecordingRandom(IRandomSource inner) : IRandomSource
    {
        public List<int> ElementCandidates { get; } = [];

        public double NextDouble() => inner.NextDouble();

        public int NextInt(int maxExclusive)
        {
            if (maxExclusive is 5 or 6)
            {
                ElementCandidates.Add(maxExclusive);
            }

            return inner.NextInt(maxExclusive);
        }
    }
}
