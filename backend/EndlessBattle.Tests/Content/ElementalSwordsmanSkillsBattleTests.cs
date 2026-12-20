using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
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

    private static CombatantState Swordsman(int physical, int? magic = null) =>
        new(100_000, 100_000, 200, 200, Damage.Fixed(physical), magic is null ? null : Damage.Fixed(magic.Value), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10,
            Element: 0, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit: 100, evasion: 0) };

    private static CombatantState Monster(int element = Water) =>
        new(1_000_000, 1_000_000, 0, 0, Damage.Fixed(0), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: element, Strength: 20, Intelligence: 20)
            { EntryRatings = Ratings(hit: 0, evasion: 0) };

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
