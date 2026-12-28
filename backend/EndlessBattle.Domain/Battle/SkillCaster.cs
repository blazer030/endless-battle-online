using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// Heal、ManaPointsGain 是實際回復的 HP 與 SP（已扣掉超過上限的部分）；OpponentDamage、OpponentManaPointsLoss 是這次發動對對手造成的傷害與削減的 SP
// HealthPointsCost、ManaPointsCost、MoneyCost 是這次發動扣掉的消耗
// ManaPointsCost 是實際扣掉的 SP；SkillPointsSpent 是這次發動算出的 SP 消耗量（不耗 SP 生效時也照算），給依 SP 消耗量加傷害的調整
public sealed record SkillCast(
    EquippedSkill Equipped, int HealthPointsAfter, int ManaPointsAfter, int Heal, int OpponentDamage = 0, int OpponentManaPointsLoss = 0,
    int HealthPointsCost = 0, int ManaPointsCost = 0, int MoneyCost = 0, int ManaPointsGain = 0, int SkillPointsSpent = 0)
{
    // 這次生效的效果裡有落在對手身上的持續效果（對手的能力增減、暈眩、持續傷害；沒擲中的不算）
    public bool AfflictsOpponent { get; init; }

    // 要解除施放者身上幾個減益；沒有解除減益的效果時為 0
    public int Cleanses { get; init; }

    // 對象是我方的淨化要解除幾個減益（同一級的加總、全部給同一個對象）；只有主角的才由戰鬥選對象，其他施放者解自己的
    public int AllyCleanses { get; init; }

    // 減冷卻的效果這次減了哪些技能，照欄位順序；沒有時空的
    public IReadOnlyList<CooldownReduction> CooldownReductions { get; init; } = [];

    // 這次發動擲中施放時放大的技能（欄位順序、每個技能一筆）；沒有時空的
    public IReadOnlyList<EquippedSkill> AmplifiedBy { get; init; } = [];

    // 這次生效的寵物登場（每個一筆，true 是要擲登場率）；只有主角的才由戰鬥處理
    public IReadOnlyList<bool> PetEntries { get; init; } = [];

    // 這次要替寵物回復最大 HP 的百分比；只有主角的才由戰鬥處理
    public double PetRestorePercent { get; init; }

    // 對象是我方、選到寵物的 HP 回復量（已算到寵物的最大 HP 為止）；只有主角的才由戰鬥處理
    public int PetHeal { get; init; }

    // 這次擲中、要上在對手身上的暈眩與沉默（規格 skill-effects「Stun, silence and damage over time are applied once」）
    public IReadOnlyList<AppliedAilment> Stuns { get; init; } = [];

    public IReadOnlyList<AppliedAilment> Silences { get; init; } = [];

    // 對手要被沉默的回合數（含目前回合），取最長的；沒擲中或沒有沉默效果時為 0
    public int SilenceRounds => Silences.Select(silence => silence.Rounds).DefaultIfEmpty(0).Max();
}

// 一個擲中的暈眩或沉默：Rounds 是持續幾回合，Order 同 Affliction 的 Order
public sealed record AppliedAilment(int Rounds, int Order)
{
    // 是哪一個效果上的
    public SkillEffect? Effect { get; init; }
}

// 攻擊技能打中後延長的暈眩或沉默：哪一招的第幾個效果（從 0 起）多了幾回合，上在誰身上
public sealed record ExtendedAilment(EquippedSkill Skill, int Order, int Rounds, CombatSide? On);

// 主角帶的寵物此刻的狀態，給寵物的發動條件看；EntryChance 是此刻的登場率（含技能的點數）
public sealed record PetStatus(bool OnField, bool Fallen, int HealthPoints, int MaxHealthPoints, double EntryChance);

// 對手的技能落在某一方身上、可以被解除的減益（規格 skill-effects「Removing harmful effects from the caster」）：
// Rank 是種類的順序（暈眩 0、沉默 1、持續傷害 2、能力降低 3），Order 是效果在那一級清單裡的順序（觸發的效果接在清單之後、照觸發的先後）
public sealed record Affliction(EquippedSkill Skill, int Rank, int RemainingRounds, int Order);

// 一招這一回合的持續傷害：Amount 還沒乘抵抗率；疊層的帶層數
public sealed record DamageOverTimeTick(EquippedSkill Skill, double Amount, int? Layers);

// 等著落下的延遲出手（規格 skill-strikes「A level's strikes can be delayed」）：DueRound 是落下的回合，SkillPointsSpent 是發動時算出的 SP 消耗量，
// Target 是發動那一回合效果落在的一方（怪物的延遲出手打這一方）
public sealed record PendingStrikes(EquippedSkill Skill, int DueRound, int SkillPointsSpent, CombatSide? Target);

// 技能的施放與持續（研究 §3.3），玩家與怪物共用。主動與被動規則相同，只看每級的條件、消耗與效果：
// 沒有發動條件的技能常駐：裝上就生效、不擲骰、不扣消耗；攻擊後時機的常駐技能（嗜血）每次命中都觸發。
// 有條件的技能在條件全部成立、消耗夠時發動，扣消耗，效果持續各自的 rounds；修正值每次都從裸狀態依欄位順序重套
// 常駐與仍生效的技能（快照＋重套），而持續中的技能不會再施放，所以同一技能不會疊加
public sealed partial class SkillCaster
{
    // 裝備的技能每一筆都是不同的物件；比較參考，不用每次把整個技能定義算雜湊
    private static readonly IEqualityComparer<EquippedSkill> ByReference = ReferenceEqualityComparer.Instance;

    private readonly CombatantState caster;

    // 對手的基本能力，給「能力比對手高」的條件比較；沒有對手時都當 0
    private readonly CombatantState? opponentStats;
    private readonly IReadOnlyList<EquippedSkill> skills;
    private readonly Dictionary<EquippedSkill, int> remainingRounds = new(ByReference);

    // 對象是我方的持續回復發動時選到寵物的技能：之後每跳回寵物，寵物倒下就結束
    private readonly HashSet<EquippedSkill> restoringPet = new(ByReference);

    // 寵物倒下時結束了對寵物的持續回復、但還有其他效果在生效的技能：之後每回合開頭沒有效果在生效就不再算持續中
    private readonly HashSet<EquippedSkill> endedOnPet = new(ByReference);

    // 隨機屬性效果擲到的屬性，留到那個效果下一次擲之前；以效果的參照為鍵（同一筆定義在不同技能裡也分開記）
    private readonly Dictionary<EquippedSkill, Dictionary<SkillEffect, int>> rolledElements = new(ByReference);

    // 發動過、還沒用掉的「下一擊」效果；takenNextHits 是正在進行的這次出手吃到的那些
    private readonly Dictionary<EquippedSkill, IReadOnlyList<NextHitEffect>> nextHits = new(ByReference);
    private readonly Dictionary<EquippedSkill, IReadOnlyList<NextHitEffect>> takenNextHits = new(ByReference);

    // 冷卻中的技能：值是還要經過幾個回合開頭才能再發動。每場戰鬥建立新的 SkillCaster，冷卻自然歸零
    private readonly Dictionary<EquippedSkill, int> cooldowns = new(ByReference);

    // 各技能最近一次進入冷卻是哪一回合
    private readonly Dictionary<EquippedSkill, int> cooldownStarted = new(ByReference);

    // 持續中的技能已經過幾個回合開頭（發動回合為 0）；每個效果在 age < max(1, rounds) 時生效
    private readonly Dictionary<EquippedSkill, int> ages = new(ByReference);

    // 這次發動以來各效果（第幾個效果）延長了幾回合
    private readonly Dictionary<EquippedSkill, Dictionary<int, int>> extendedRounds = new(ByReference);

    // 發動時自己的機率沒擲中的效果（第幾個效果），這次持續期間不生效
    private readonly Dictionary<EquippedSkill, HashSet<int>> missedEffects = new(ByReference);

    // 被對手解除的效果（第幾個效果），這次持續期間不再生效；技能的持續不變
    private readonly Dictionary<EquippedSkill, HashSet<int>> liftedEffects = new(ByReference);

    // 身上的暈眩：誰的哪一招上的，從第幾回合暈到第幾回合。重複上不疊加，各自到各自的結束回合，合起來就是較晚的那個
    private readonly List<(CombatSide From, EquippedSkill Skill, int Order, int First, int Last, SkillEffect? Effect, long Application)> stuns = [];

    // 身上的沉默，記法同暈眩：到最晚的那個結束為止不發動技能、不判斷條件
    private readonly List<(CombatSide From, EquippedSkill Skill, int Order, int Last, SkillEffect? Effect, long Application)> silences = [];

    // 最近一次輪到自己出手（被暈掉的、寵物整回合跳過的也算）在第幾回合；開戰前是 0，所以開場的暈眩從第 1 回合起算
    private int actedRound;

    // 這次出手發動的攻擊技能；出手結束時它作用在自己身上的效果失效
    private EquippedSkill? attacking;

    // 這次出手發動的攻擊技能算出的 SP 消耗量（規格 skill-strikes「Damage can grow with the skill points spent」）
    private int attackSkillPointsSpent;

    // 出手已經結束的攻擊技能：只剩作用在對手身上的效果照回合數持續
    private readonly HashSet<EquippedSkill> attacksDone = new(ByReference);

    // 這次發動裡已經觸發過命中後效果的筆（第幾筆）
    private readonly Dictionary<EquippedSkill, HashSet<int>> triggeredEntries = new(ByReference);

    // 觸發後生效中的效果（沒擲中自己機率的不算）、它落在哪一方與從第幾回合起算：照各自的回合數持續，出手結束也不失效
    private readonly Dictionary<EquippedSkill, List<(SkillEffect Effect, CombatSide? Afflicted, int Started, long Application)>> triggeredEffects = new(ByReference);

    // 命中後施加的持續傷害：每招、每個受害對象各一筆，照各自的回合數持續（和其他觸發的效果分開存）
    private readonly Dictionary<EquippedSkill, List<DamageOverTimeOnTarget>> damageOverTime = new(ByReference);

    // 這一回合的延遲出手正在落下（規格 skill-strikes「A level's strikes can be delayed」）：回合開頭還沒倒數，
    // 這時開始的效果、技能持續、冷卻與封鎖都從落下的那一回合起算
    private bool landing;

    // 落下時開始的回合數多記的一回合：接著的倒數扣掉後，和那一回合發動的一樣
    private int LandingOffset => landing ? 1 : 0;

    // 這次發動的效果落在哪一方（發動當下的 Target）；常駐技能沒有發動，不屬於哪一方
    private readonly Dictionary<EquippedSkill, CombatSide?> afflicted = new(ByReference);

    // 依對手取的修正值，重算時清空
    private readonly Dictionary<CombatSide, BattleModifiers> against = [];

    // 技能這次發動是這一場的第幾次發動，給反射照生效的順序排
    private readonly Dictionary<EquippedSkill, long> activations = new(ByReference);

    // 這一次發動擲中施放時放大的倍率（1 + 成功的百分比 ÷ 100）；沒擲中或沒擲時不在裡面
    private readonly Dictionary<EquippedSkill, double> castAmplify = new(ByReference);
    private long activationCount;

    // 每個帶累加的效果各自的層數（規格 skill-effects「Ignoring armor as a standing effect」），以常駐那一級的效果本身當鍵；每場從 0 起
    private readonly Dictionary<SkillEffect, int> layers = new(ReferenceEqualityComparer.Instance);

    // 每個帶累加的效果最後一次命中在第幾回合（落下時是落下的那一回合）；stacking.rounds 從這一回合起算
    private readonly Dictionary<SkillEffect, int> lastLandedRounds = new(ReferenceEqualityComparer.Instance);

    // 帶累加的效果與它的累加設定，照技能欄位與效果的順序
    private readonly IReadOnlyList<(SkillEffect Effect, EffectStacking Stacking)> stackingEffects;

    // money 是施放者身上的錢；null 表示不限（怪物），金錢消耗不扣
    public SkillCaster(CombatantState caster, IReadOnlyList<EquippedSkill> skills, CombatantState? opponent = null, long? money = null)
    {
        this.caster = caster;
        opponentStats = opponent;
        Money = money;
        this.skills = [.. skills.OrderBy(skill => skill.Slot)];
        healthPoints = caster.HealthPoints;
        sharesWithCompanion = this.skills.Any(skill => skill.Skill.Levels.Any(level => level.Effects.Any(effect => effect is StatChangeEffect { Target: SkillTarget.OwnSide })));
        changesPet = this.skills.Any(skill => skill.Skill.Levels.Any(level => level.Effects.Any(effect => effect is StatChangeEffect { Target: SkillTarget.Pet })));
        hasEvasionTriggers = this.skills.Any(skill => skill.Skill.LevelAt(skill.Level).Effects.Any(effect => effect.Trigger == SkillEffectTrigger.Evaded));
        hasHealthPointThresholds = this.skills.Any(skill => skill.Skill.Levels.Any(level => level.Effects.Any(effect => effect.WhileHitPointsBelow is not null)));
        hasOpeningRounds = this.skills.Any(skill => skill.Skill.LevelAt(skill.Level).Effects.Any(effect => effect.OpeningRounds is not null));
        stackingEffects = [.. this.skills.SelectMany(skill => skill.Skill.LevelAt(skill.Level).Effects)
            .SelectMany(effect => effect switch
            {
                ArmorIgnoreEffect { Stacking: { } stacking } => new[] { (effect, stacking) },
                StatChangeEffect { Stacking: { } stacking } => [(effect, stacking)],
                _ => [],
            })];
        rescues = [.. this.skills.Where(equipped => equipped.Skill.IsAlwaysOn)
            .SelectMany(equipped => equipped.Skill.LevelAt(equipped.Level).Effects
                .Select((effect, index) => (equipped, effect, index))
                .Where(entry => entry.effect is RescueEffect)
                .Select(entry => (entry.equipped, (RescueEffect)entry.effect, entry.index)))];
        Recompute();
    }

    public BattleModifiers Current { get; private set; } = new();

    // 對手的效果這時開始會落在哪一方，由戰鬥指定；null 表示不分（直接建立的施放者），之後對哪一方都算
    public CombatSide? Target { get; set; }

    // 對手落在這一方的技能發動機率增減（倍率），擲 Chance 條件時當下取；由戰鬥指定，直接建立的施放者沒有
    public Func<double> OpponentSkillActivationChance { get; set; } = () => 1;

    // 夥伴對象是我方的技能發動機率增減（倍率），擲 Chance 條件時當下取；由戰鬥指定，沒有夥伴時是 1
    public Func<double> CompanionSkillActivationChance { get; set; } = () => 1;

    // 主角帶的寵物（規格 skill-effects「The tamer parts act only for a hero with a pet」）：只有帶著寵物的主角有；怪物、寵物、沒帶寵物的主角是 null
    public Func<PetStatus?> PetStatus { get; set; } = () => null;

    // 面對 side 時的修正值：自己身上的效果全部算，落在對手身上的效果只算落在 side 的（以及不屬於哪一方的）
    public BattleModifiers Against(CombatSide side)
    {
        if (!against.TryGetValue(side, out var modifiers))
        {
            against[side] = modifiers = Composed(side);
        }

        return modifiers;
    }

    // 施放者的一下攻擊打中（普通攻擊或技能出手；寵物、持續傷害、反射不算），在那一下結算之後：累加的效果加一層。
    // 層數有變、修正要重新套用時回傳 true（規格 skill-effects「Ignoring armor as a standing effect」）
    public bool AttackHitLanded()
    {
        var changed = false;
        foreach (var (effect, stacking) in stackingEffects)
        {
            lastLandedRounds[effect] = round + LandingOffset;
            var current = LayersOf(effect);
            if (current < stacking.Maximum)
            {
                layers[effect] = current + 1;
                changed = true;
            }
        }

        if (changed)
        {
            Recompute();
        }

        return changed;
    }

    // 施放者的一下沒有任何一份命中：帶 resetOnMiss 的效果層數歸零（同一次出手後面的下從 0 層算）。回傳層數有沒有變
    public bool AttackHitMissed()
    {
        var changed = false;
        foreach (var (effect, stacking) in stackingEffects)
        {
            if (stacking.ResetOnMiss && LayersOf(effect) > 0)
            {
                layers[effect] = 0;
                changed = true;
            }
        }

        if (changed)
        {
            Recompute();
        }

        return changed;
    }

    // 回合開頭的倒數：帶 rounds 的效果，最後一次命中那一回合起算的回合數過了就歸零
    private bool ExpireLayers()
    {
        var expired = false;
        foreach (var (effect, stacking) in stackingEffects)
        {
            if (stacking.Rounds is { } rounds && LayersOf(effect) > 0 && round - lastLandedRounds.GetValueOrDefault(effect) >= rounds)
            {
                layers[effect] = 0;
                expired = true;
            }
        }

        return expired;
    }

    private int LayersOf(SkillEffect effect) => layers.GetValueOrDefault(effect);

    // 這次出手發動的攻擊技能那一級的出手清單；沒有發動攻擊技能、技能沒有出手設定、或出手延後落下時是空清單（規格 skill-strikes）
    public IReadOnlyList<SkillStrike> AttackStrikes =>
        attacking is { } skill && skill.Skill.LevelAt(skill.Level) is { StrikeDelayRounds: null } level ? level.Strikes : [];

    // 等著落下的延遲出手，照發動的先後
    private readonly List<PendingStrikes> pendingStrikes = [];

    // 一份延遲出手開始落下：命中後效果照這次落下重新記哪幾筆觸發過
    public void BeginLanding(PendingStrikes pending) => triggeredEntries[pending.Skill] = [];

    // 這一回合的延遲出手開始與結束落下；戰鬥對每一方都呼叫，被打的一方在落下時開始的效果也從落下的那一回合起算
    public void BeginLandings() => landing = true;

    public void EndLandings() => landing = false;

    // 等著落下、打 from 的延遲出手改打 to（怪物瞄準的寵物倒下時改打主角，寵物回場後也不變）
    public void AimPendingStrikes(CombatSide from, CombatSide to)
    {
        for (var index = 0; index < pendingStrikes.Count; index++)
        {
            if (pendingStrikes[index].Target == from)
            {
                pendingStrikes[index] = pendingStrikes[index] with { Target = to };
            }
        }
    }

    // 這一回合（開頭還沒倒數，所以是 round + 1）要落下的延遲出手，照發動的先後；拿走後就不再等
    public IReadOnlyList<PendingStrikes> TakeDueStrikes()
    {
        if (pendingStrikes.Count == 0)
        {
            return [];
        }

        var due = pendingStrikes.Where(IsDue).ToList();
        pendingStrikes.RemoveAll(IsDue);
        return due;

        bool IsDue(PendingStrikes pending) => pending.DueRound == round + 1;
    }

    // 這次出手發動了攻擊技能（有沒有出手清單都算）；這時打中的不是普通攻擊
    public bool IsAttacking => attacking is not null;

    // 這次出手發動的攻擊技能那一級的寵物補一下（規格 skill-effects「The pet strikes along with an attack skill」）；沒有時 null
    public PetAssistEffect? AttackPetAssist =>
        attacking is { } equipped ? equipped.Skill.LevelAt(equipped.Level).Effects.OfType<PetAssistEffect>().FirstOrDefault(effect => effect.When is null) : null;

    // 這次出手的每一下是哪一招打的；沒有發動攻擊技能、或那一招的出手延後才落下（這次照打普通攻擊）時 null
    public string? AttackSkillId =>
        attacking is { } equipped && equipped.Skill.LevelAt(equipped.Level).StrikeDelayRounds is null ? equipped.Skill.Id : null;

    // 這次出手的攻擊技能算出的 SP 消耗量；沒有發動攻擊技能時是 0
    public int AttackSkillPointsSpent => attacking is null ? 0 : attackSkillPointsSpent;

    // 扣完金錢消耗後身上剩下的錢；不限時為 null
    public long? Money { get; private set; }

    // 發動當下（扣消耗前）的 SP，給以 SP 為基準的效果用
    private readonly Dictionary<EquippedSkill, int> castSkillPoints = new(ByReference);

    // 目前是第幾回合（回合開頭加一）；開戰前是 0，開場回合的效果那時也算有效
    private int round;

    // 有沒有只在開場幾回合有效的效果；沒有時回合開頭不必為它重算
    private readonly bool hasOpeningRounds;

    // 再過 countdowns 次倒數之後還在冷卻的技能，照欄位順序；只列第 1～5 欄，武器給的技能不回報
    public IReadOnlyList<SkillCooldown> CooldownsAfter(int countdowns) =>
        [.. cooldowns.Where(entry => entry.Value > countdowns && entry.Key.Slot != SkillLoadout.WeaponSlot).OrderBy(entry => entry.Key.Slot)
            .Select(entry => new SkillCooldown(entry.Key.Slot, entry.Key.Skill.Id, entry.Value - countdowns, entry.Key.Skill.LevelAt(entry.Key.Level).Cooldown))];

    // 持續 n 回合含施放回合：第 n + 1 回合開頭失效。每回合出手一次，所以冷卻也在回合開頭倒數
    public void ExpireAtRoundStart()
    {
        round++;
        stuns.RemoveAll(stun => stun.Last < round);
        silences.RemoveAll(silence => silence.Last < round);
        foreach (var skill in cooldowns.Keys.ToList())
        {
            if (--cooldowns[skill] <= 0)
            {
                cooldowns.Remove(skill);
            }
        }

        var expired = ExpireLayers() | (ages.Count > 0 || hasOpeningRounds);
        foreach (var target in damageOverTime.Values.SelectMany(targets => targets))
        {
            if (target.Layered is { } layered && round - target.LayeredStarted >= layered.Rounds)
            {
                target.Layered = null;
                target.Layers = 0;
            }
        }

        foreach (var skill in ages.Keys.ToList())
        {
            ages[skill]++;
        }

        foreach (var skill in remainingRounds.Keys.ToList())
        {
            remainingRounds[skill]--;
            if (remainingRounds[skill] <= 0 || (endedOnPet.Contains(skill) && !ActiveEffects(skill).Any()))
            {
                remainingRounds.Remove(skill);
                endedOnPet.Remove(skill);
                ages.Remove(skill);
                missedEffects.Remove(skill);
                liftedEffects.Remove(skill);
                extendedRounds.Remove(skill);
                attacksDone.Remove(skill);
                triggeredEntries.Remove(skill);
                triggeredEffects.Remove(skill);
                ClearTicks(skill);
                afflicted.Remove(skill);
                expired = true;
            }
        }

        if (expired)
        {
            Recompute();
        }
    }

    // 迴避後生效的效果正在生效：從迴避到自己下一次出手結束
    private bool evaded;

    // 迴避觸發、生效中的必定命中與必定暴擊；迴避的當下決定，持續到自己下一次出手結束（技能的持續先結束也一樣）
    private (bool Hit, bool Critical)? guaranteedStrike;

    // 給了上面這個效果、有期限的技能，快照列狀態用
    private IReadOnlyList<(EquippedSkill Skill, long Application)> guaranteedBy = [];

    // 有沒有迴避後生效的效果；沒有時迴避不必重算
    private readonly bool hasEvasionTriggers;

    // 有沒有對象是我方的能力增減；沒有時夥伴的修正值不必重算
    private readonly bool sharesWithCompanion;

    // 夥伴（主角的是在場的寵物，寵物的是主角）的修正值加上這一方正在生效的我方能力增減（規格 skill-effects「A stat change can reach the caster's whole side」）：
    // 值是這一方身上生效中的、含這一方的放大，和夥伴自己的增減照不同技能的規則合併
    public BattleModifiers SharedWith(BattleModifiers companion) =>
        sharesWithCompanion ? skills.Where(IsInEffect).Aggregate(companion, (modifiers, equipped) => ApplyComposed(modifiers, equipped, facing: null, Composing.Companion)) : companion;

    // 有沒有對象是寵物的能力增減；沒有時寵物的修正值不必重算
    private readonly bool changesPet;

    // 寵物的修正值加上這一方正在生效、對象是寵物的能力增減（規格 skill-effects「Stat changes on the caster's pet」）：照自己的增減那樣合併，不放大。
    // 只有主角帶的寵物會被問到
    public BattleModifiers OnPet(BattleModifiers pet) =>
        changesPet ? skills.Where(IsInEffect).Aggregate(pet, (modifiers, equipped) => ApplyComposed(modifiers, equipped, facing: null, Composing.Pet)) : pet;

    // 對手照物理判定的一下沒打中自己（規格 skill-effects「An effect can start when the caster evades」）；修正值因此改變時回傳 true。
    // 暈眩中的迴避不啟動任何效果（同規格「A stunned combatant does nothing」）
    public bool Evaded()
    {
        if (!hasEvasionTriggers || IsStunned)
        {
            return false;
        }

        var guaranteed = guaranteedStrike ?? GuaranteedStrikeOnEvasion();
        if (evaded && guaranteed == guaranteedStrike)
        {
            return false;
        }

        evaded = true;
        guaranteedStrike = guaranteed;
        guaranteedBy = [.. GuaranteeingSkills().Where(equipped => !equipped.Skill.IsAlwaysOn).Select(equipped => (equipped, ++activationCount))];
        Recompute();
        return true;
    }

    // 這次迴避觸發的必定命中與必定暴擊：常駐技能裡的都算；有條件的輔助技能只在這次發動還在持續（同一級另有效果生效中）時算。沒有時 null
    private (bool Hit, bool Critical)? GuaranteedStrikeOnEvasion()
    {
        var effects = GuaranteeingSkills()
            .SelectMany(equipped => equipped.Skill.LevelAt(equipped.Level).Effects.OfType<GuaranteedStrikeEffect>())
            .Where(effect => effect.Trigger == SkillEffectTrigger.Evaded)
            .ToList();
        return effects.Count == 0 ? null : (effects.Any(effect => effect.AlwaysHit), effects.Any(effect => effect.AlwaysCritical));
    }

    // 迴避時能給必定命中、必定暴擊的技能
    private IEnumerable<EquippedSkill> GuaranteeingSkills() => skills.Where(equipped =>
        (equipped.Skill.IsAlwaysOn || (remainingRounds.ContainsKey(equipped) && ActiveEffects(equipped).Any(effect => effect is not GuaranteedStrikeEffect)))
        && equipped.Skill.LevelAt(equipped.Level).Effects.Any(effect => effect is GuaranteedStrikeEffect { Trigger: SkillEffectTrigger.Evaded }));

    // 自己這一次出手結束（被暈眩的那一次也算）：攻擊技能作用在自己身上的效果失效，作用在對手身上的照回合數持續；迴避後生效的效果失效
    public void EndAttack()
    {
        if (attacking is null && !evaded)
        {
            return;
        }

        if (attacking is not null)
        {
            attacksDone.Add(attacking);
            attacking = null;
        }

        evaded = false;
        guaranteedStrike = null;
        guaranteedBy = [];
        Recompute();
    }

    // 施放者目前的 HP，給只在 HP 低時生效的效果判斷；每一下結算前由戰鬥更新
    private int healthPoints;

    // 有沒有只在 HP 低時生效的效果；沒有時更新 HP 不必重算
    private readonly bool hasHealthPointThresholds;

    // 每一下結算前更新施放者的 HP（規格 skill-effects「An effect can require the caster's HP to be low」）；修正值因此改變時回傳 true
    public bool UpdateHealthPoints(int healthPoints)
    {
        this.healthPoints = healthPoints;
        if (!hasHealthPointThresholds)
        {
            return false;
        }

        var before = Current;
        Recompute();
        return Current != before;
    }

    // 照 current 這個 HP 判斷「只在 HP 低時生效」的效果來讀，讀完還原：給快照看事件之後的樣子，不影響戰鬥
    public T AtHealthPoints<T>(int current, Func<T> read)
    {
        if (!hasHealthPointThresholds || current == healthPoints)
        {
            return read();
        }

        var known = healthPoints;
        healthPoints = current;
        Recompute();
        var result = read();
        healthPoints = known;
        Recompute();
        return result;
    }

    // 目前這一回合；延遲出手落下時回合開頭還沒倒數，算落下的那一回合
    private int CurrentRound => round + LandingOffset;

    // 這一回合暈眩中
    public bool IsStunned => stuns.Any(stun => stun.First <= CurrentRound && CurrentRound <= stun.Last);

    // 這一回合被沉默
    private bool IsSilenced => silences.Any(silence => CurrentRound <= silence.Last);

    // 這一回合輪到自己出手了；之後才上的暈眩從下一回合起算
    public void MarkActed() => actedRound = CurrentRound;

    // 上了一個暈眩（已經擲中）：這一回合的出手還沒到就從這一回合算起，否則從下一回合（規格 skill-effects「Stun, silence and damage over time are applied once」）
    public void Stun(CombatSide from, EquippedSkill skill, AppliedAilment stun)
    {
        var first = actedRound == CurrentRound ? CurrentRound + 1 : CurrentRound;
        stuns.Add((from, skill, stun.Order, first, first + stun.Rounds - 1, stun.Effect, ++activationCount));
    }

    // 對手的暈眩或沉默效果延長了：最近一次上的那個晚幾回合結束；已經結束的不再生效
    public void ExtendAilment(CombatSide from, ExtendedAilment extended)
    {
        var index = stuns.FindLastIndex(stun => stun.From == from && ReferenceEquals(stun.Skill, extended.Skill) && stun.Order == extended.Order);
        if (index >= 0 && stuns[index] is var latest && latest.Last >= CurrentRound)
        {
            stuns[index] = latest with { Last = latest.Last + extended.Rounds };
        }

        index = silences.FindLastIndex(silence => silence.From == from && ReferenceEquals(silence.Skill, extended.Skill) && silence.Order == extended.Order);
        if (index >= 0 && silences[index] is var silenced && silenced.Last >= CurrentRound)
        {
            silences[index] = silenced with { Last = silenced.Last + extended.Rounds };
        }
    }

    // 開戰時擲常駐技能的開場暈眩，照技能欄位與效果的順序；回傳擲中的（規格 skill-effects「Effects limited to the opening rounds」）
    public IReadOnlyList<(EquippedSkill Skill, AppliedAilment Stun)> RollOpeningStuns(IRandomSource random, double opponentResistance) =>
        [.. skills.Where(equipped => equipped.Skill.IsAlwaysOn)
            .SelectMany(equipped => equipped.Skill.LevelAt(equipped.Level).Effects.Select((effect, index) => (equipped, effect, index)))
            .Where(entry => entry.effect is StunEffect { OpeningRounds: not null } stun && CombatFormulas.Roll(CombatFormulas.Resist(stun.Chance, opponentResistance), random))
            .Select(entry => (entry.equipped, new AppliedAilment(entry.effect.OpeningRounds!.Value, entry.index) { Effect = entry.effect }))];

    // 身上還沒結束、有發動條件的技能上的暈眩與沉默，給淨化挑
    public IReadOnlyList<(CombatSide From, Affliction Affliction)> Ailments() =>
        [.. stuns.Where(stun => stun.Last >= CurrentRound && !stun.Skill.Skill.IsAlwaysOn)
            .Select(stun => (stun.From, new Affliction(stun.Skill, StunRank, stun.Last - Math.Max(stun.First, CurrentRound) + 1, stun.Order)))
            .Concat(silences.Where(silence => silence.Last >= CurrentRound && !silence.Skill.Skill.IsAlwaysOn)
                .Select(silence => (silence.From, new Affliction(silence.Skill, SilenceRank, silence.Last - CurrentRound + 1, silence.Order))))];

    // 淨化解掉身上的一個暈眩或沉默
    public void EndAilment(CombatSide from, Affliction ailment)
    {
        if (ailment.Rank == StunRank)
        {
            stuns.RemoveAll(stun => stun.From == from && ReferenceEquals(stun.Skill, ailment.Skill) && stun.Order == ailment.Order);
        }
        else
        {
            silences.RemoveAll(silence => silence.From == from && ReferenceEquals(silence.Skill, ailment.Skill) && silence.Order == ailment.Order);
        }
    }

    // from 倒下（寵物）：牠上的暈眩跟著牠其他的持續效果一起結束
    public void EndStunsFrom(CombatSide from) => stuns.RemoveAll(stun => stun.From == from);

    // 上了一個沉默（已經擲中）：從目前回合起算，這一方的技能都不發動
    public void Silence(CombatSide from, EquippedSkill skill, AppliedAilment silence) =>
        silences.Add((from, skill, silence.Order, CurrentRound + silence.Rounds - 1, silence.Effect, ++activationCount));

    // 這一方倒下（寵物）：對手上的暈眩與封鎖跟著對手落在牠身上的其他效果一起結束
    public void EndAilments()
    {
        stuns.Clear();
        silences.Clear();
    }

    private readonly Dictionary<EquippedSkill, int> enduredUses = new(ByReference);

    // HP 會歸零時：生效中、這場還有次數的撐住用掉一次並回傳那一招；沒有時 null
    // 主角帶的寵物倒下：照欄位順序找還有次數的寵物回場，用掉一次，回傳那一招與回場的 HP 比例；沒有時 null（規格 skill-effects「Returning a fallen pet」）
    public (EquippedSkill Skill, double PercentOfMaximumHitPoints)? RevivePet()
    {
        foreach (var equipped in skills.Where(IsInEffect))
        {
            var revives = ActiveEffects(equipped).OfType<PetReviveEffect>().ToList();
            var used = petRevivedUses.GetValueOrDefault(equipped);
            if (used < revives.Sum(effect => effect.Uses))
            {
                petRevivedUses[equipped] = used + 1;
                return (equipped, revives[0].PercentOfMaximumHitPoints);
            }
        }

        return null;
    }

    // 每招寵物回場用過的次數；每場從 0 起
    private readonly Dictionary<EquippedSkill, int> petRevivedUses = new(ByReference);

    public EquippedSkill? Endure()
    {
        foreach (var equipped in skills.Where(IsInEffect))
        {
            var uses = ActiveEffects(equipped).OfType<EndureEffect>().Sum(effect => effect.Uses);
            var used = enduredUses.GetValueOrDefault(equipped);
            if (used < uses)
            {
                enduredUses[equipped] = used + 1;
                return equipped;
            }
        }

        return null;
    }

    // 低血回復這場已經用了幾次：技能、效果在清單裡的順序
    private readonly Dictionary<EquippedSkill, Dictionary<int, int>> rescueUses = new(ByReference);

    // 低血回復（規格 skill-effects「Restoring once when HP falls low」）：常駐技能裡的 Rescue，照技能欄位順序；Index 是效果在清單裡的順序。
    // 不受封鎖影響
    public IReadOnlyList<(EquippedSkill Skill, RescueEffect Effect, int Index)> Rescues() => rescues;

    // 技能在建構時已照欄位排好、整場不變，低血回復的清單算一次
    private readonly IReadOnlyList<(EquippedSkill Skill, RescueEffect Effect, int Index)> rescues;

    // 用掉那一個低血回復一次；這場已經用完時回傳 false
    public bool UseRescue(EquippedSkill equipped, int index)
    {
        var uses = rescueUses.TryGetValue(equipped, out var byIndex) ? byIndex : rescueUses[equipped] = [];
        var used = uses.GetValueOrDefault(index);
        if (used >= ((RescueEffect)equipped.Skill.LevelAt(equipped.Level).Effects[index]).Uses)
        {
            return false;
        }

        uses[index] = used + 1;
        return true;
    }

    // 暴擊後的斬殺（規格 skill-effects「Executing a weakened opponent on a critical hit」）：常駐技能裡門檻最高的一個；被封鎖或沒有時 null
    // 門檻相同時取先裝的那一個
    public (EquippedSkill Skill, ExecuteEffect Effect)? Execution()
    {
        if (IsSilenced)
        {
            return null;
        }

        (EquippedSkill Skill, ExecuteEffect Effect)? highest = null;
        foreach (var equipped in skills.Where(equipped => equipped.Skill.IsAlwaysOn))
        {
            foreach (var effect in equipped.Skill.LevelAt(equipped.Level).Effects.OfType<ExecuteEffect>())
            {
                if (effect.Trigger == SkillEffectTrigger.CriticalHit
                    && (highest is not { } current || effect.OpponentHitPointsBelow > current.Effect.OpponentHitPointsBelow))
                {
                    highest = (equipped, effect);
                }
            }
        }

        return highest;
    }

    // 生效中的反射，照生效的順序（規格 skill-effects「Reflecting damage back」）
    public IReadOnlyList<(EquippedSkill Skill, ReflectEffect Effect)> Reflects() =>
        [.. skills.Where(IsInEffect).OrderBy(equipped => activations.GetValueOrDefault(equipped))
            .SelectMany(equipped => ActiveEffects(equipped).OfType<ReflectEffect>().Select(effect => (equipped, effect)))];

    // 落在 side 身上、還在持續回合內的減益（規格 skill-effects「Removing harmful effects from the caster」）：有發動條件的技能
    // 這次發動、命中後或出手打完施加、持續至少 1 回合的持續傷害與數值為負的對手能力增減；常駐的、沒擲中的、已解除的不算
    public IReadOnlyList<Affliction> AfflictionsOn(CombatSide side)
    {
        List<Affliction> afflictions = [];
        // 疊層的持續傷害不佔技能的持續，技能不在持續中也要看
        foreach (var equipped in skills.Where(equipped => !equipped.Skill.IsAlwaysOn && (remainingRounds.ContainsKey(equipped) || damageOverTime.ContainsKey(equipped))))
        {
            var age = ages.GetValueOrDefault(equipped);
            var effects = equipped.Skill.LevelAt(equipped.Level).Effects;
            if (remainingRounds.ContainsKey(equipped) && afflicted.GetValueOrDefault(equipped) == side)
            {
                var missed = missedEffects.GetValueOrDefault(equipped);
                var lifted = liftedEffects.GetValueOrDefault(equipped);
                var extended = extendedRounds.GetValueOrDefault(equipped);
                for (var index = 0; index < effects.Count; index++)
                {
                    var effect = effects[index];
                    var remaining = effect.Rounds + (extended?.GetValueOrDefault(index) ?? 0) - age;
                    if (effect.When is null && effect.Rounds >= 1 && remaining > 0 && missed?.Contains(index) != true && lifted?.Contains(index) != true
                        && (effect.OpeningRounds is not { } opening || round <= opening) && AfflictionRank(effect, equipped) is { } rank)
                    {
                        afflictions.Add(new Affliction(equipped, rank, remaining, index));
                    }
                }
            }

            var triggered = triggeredEffects.GetValueOrDefault(equipped, []);
            for (var index = 0; index < triggered.Count; index++)
            {
                var (effect, on, started, _) = triggered[index];
                var remaining = effect.Rounds - (round - started);
                if (on == side && effect.Rounds >= 1 && remaining > 0 && AfflictionRank(effect, equipped) is { } rank)
                {
                    afflictions.Add(new Affliction(equipped, rank, remaining, effects.Count + index));
                }
            }

            var order = effects.Count + triggered.Count;
            foreach (var target in damageOverTime.GetValueOrDefault(equipped, []))
            {
                foreach (var (effect, started, _) in target.Ticks)
                {
                    var remaining = effect.Rounds - (round - started);
                    if (target.Afflicted == side && effect.Rounds >= 1 && remaining > 0 && AfflictionRank(effect, equipped) is { } rank)
                    {
                        afflictions.Add(new Affliction(equipped, rank, remaining, order));
                    }

                    order++;
                }

                // 疊層的持續傷害不管幾層都是一個減益，剩餘回合照最後一次施加算（規格 skill-effects「The hexer parts beside …」的 Cleanse）
                if (target.Layered is { } layered)
                {
                    var remaining = layered.Rounds - (round - target.LayeredStarted);
                    if (target.Afflicted == side && remaining > 0)
                    {
                        afflictions.Add(new Affliction(equipped, AfflictionRank(layered, equipped)!.Value, remaining, order));
                    }

                    order++;
                }
            }
        }

        return afflictions;
    }

    // 暈眩與沉默記在被上的一方身上（Ailments），種類順序排最前
    private const int StunRank = 0;
    private const int SilenceRank = 1;

    // 減益的種類順序：持續傷害、數值為負的對手能力增減（scaling 照當下算出來的量）；其他效果不是這裡的減益
    private int? AfflictionRank(SkillEffect effect, EquippedSkill equipped) => effect switch
    {
        DamageOverTimeEffect => 2,
        StatChangeEffect { Target: SkillTarget.Opponent } change when (change.Percent ?? change.Amount ?? UnroundedScaled(change.Scaling!, equipped)) < 0 => 3,
        _ => null,
    };

    // 這一方施加的減益被解除：當場失效（持續傷害不再跳、能力恢復）；技能的持續與那一招其他的效果不變
    public void Lift(IEnumerable<Affliction> lifted)
    {
        // 觸發的效果從清單移除，由後往前才不會移動到還沒處理的位置
        foreach (var affliction in lifted.OrderByDescending(affliction => affliction.Order))
        {
            var levelEffects = affliction.Skill.Skill.LevelAt(affliction.Skill.Level).Effects.Count;
            if (affliction.Order < levelEffects)
            {
                (liftedEffects.TryGetValue(affliction.Skill, out var indexes) ? indexes : liftedEffects[affliction.Skill] = []).Add(affliction.Order);
            }
            else if (affliction.Order - levelEffects < triggeredEffects.GetValueOrDefault(affliction.Skill, []).Count)
            {
                triggeredEffects[affliction.Skill].RemoveAt(affliction.Order - levelEffects);
            }
            else
            {
                RemoveDamageOverTime(affliction.Skill, affliction.Order - levelEffects - triggeredEffects.GetValueOrDefault(affliction.Skill, []).Count);
            }
        }

        Recompute();
    }

    // 施放者倒下（寵物，規格 pet-combat「A pet at 0 HP leaves the fight」）：發動後還在持續的效果全部結束，含命中後施加、疊層的持續傷害與迴避觸發中的狀態；
    // 等著落下的延遲出手也取消（回場之後不會再落下）；冷卻、撐住用過的次數、累加的層數與常駐技能不變
    public void EndLastingEffects()
    {
        pendingStrikes.Clear();
        remainingRounds.Clear();
        endedOnPet.Clear();
        ages.Clear();
        missedEffects.Clear();
        liftedEffects.Clear();
        extendedRounds.Clear();
        attacksDone.Clear();
        triggeredEntries.Clear();
        triggeredEffects.Clear();
        damageOverTime.Clear();
        afflicted.Clear();
        evaded = false;
        guaranteedStrike = null;
        guaranteedBy = [];
        Recompute();
    }

    // side 倒下（寵物）：落在它身上的效果當場結束，含命中後施加、疊層的持續傷害；那一招作用在自己身上的效果、冷卻與「持續中不再發動」不變
    public void EndEffectsOn(CombatSide side)
    {
        foreach (var (equipped, on) in afflicted.Where(entry => entry.Value == side).ToList())
        {
            var effects = equipped.Skill.LevelAt(equipped.Level).Effects;
            var lifted = liftedEffects.TryGetValue(equipped, out var indexes) ? indexes : liftedEffects[equipped] = [];
            for (var index = 0; index < effects.Count; index++)
            {
                if (SkillPartRules.LandsOnOpponent(effects[index]))
                {
                    lifted.Add(index);
                }
            }
        }

        foreach (var triggered in triggeredEffects.Values)
        {
            triggered.RemoveAll(entry => entry.Afflicted == side && SkillPartRules.LandsOnOpponent(entry.Effect));
        }

        foreach (var targets in damageOverTime.Values)
        {
            targets.RemoveAll(target => target.Afflicted == side);
        }

        Recompute();
    }

    // 這一回合持續傷害的總量：仍在持續、沒有失手的 DamageOverTime 效果
    public int DamageOverTime() => DamageOverTimeBySkill().Sum(entry => BattleModifiers.Round(entry.Amount));

    public IReadOnlyList<DamageOverTimeTick> DamageOverTimeBySkill() => DamageOverTimeBySkill(facing: null);

    // 落在 side 身上的持續傷害
    public IReadOnlyList<DamageOverTimeTick> DamageOverTimeOn(CombatSide side) => DamageOverTimeBySkill(side);

    // 不疊層的照舊先把每個效果的量捨入成整數；疊層的是一層的量 × 層數，還沒捨入（規格 skill-effects「Damage over time can build up in layers」）
    private IReadOnlyList<DamageOverTimeTick> DamageOverTimeBySkill(CombatSide? facing) =>
        [.. skills.SelectMany(equipped =>
        {
            var plain = IsInEffect(equipped) ? ActiveEffects(equipped, facing).OfType<DamageOverTimeEffect>().Sum(effect => Scaled(effect.Scaling, equipped)) : 0;
            var layered = damageOverTime.GetValueOrDefault(equipped, [])
                .Where(target => target.Layered is not null && (facing is null || target.Afflicted is null || target.Afflicted == facing))
                .Select(target => new DamageOverTimeTick(equipped, target.LayerAmount * target.Layers, target.Layers));
            return (plain > 0 ? [new DamageOverTimeTick(equipped, plain, Layers: null)] : Enumerable.Empty<DamageOverTimeTick>()).Concat(layered);
        })];

    // 這一回合每回合回復的量（還沒扣掉超過上限的部分）：仍在持續的 RestoreOverTime 效果，依技能分開；增益放大在四捨五入前乘
    // companionBuffs：夥伴正在給這一方我方的正向增益（有增益時才回復的效果也算有增益）
    // PetHealthPoints 是對象是我方、發動時選到寵物的那一份（最大值的比例看寵物的最大 HP）
    public IReadOnlyList<(EquippedSkill Skill, int HealthPoints, int ManaPoints, int PetHealthPoints)> RestoreOverTimeBySkill(bool companionBuffs = false)
    {
        var buffed = new Lazy<bool>(() => companionBuffs || IsBuffed());
        bool OnPet(EquippedSkill equipped, RestoreOverTimeEffect effect) => ToAlly(effect) && restoringPet.Contains(equipped);
        return [.. skills.Where(IsInEffect)
            .Select(equipped => (equipped, ActiveEffects(equipped).OfType<RestoreOverTimeEffect>().Where(effect => !effect.WhileBuffed || buffed.Value).ToList()))
            .Where(entry => entry.Item2.Count > 0)
            .Select(entry => (entry.equipped,
                entry.Item2.Where(effect => effect.Resource == SkillResource.HitPoints && !OnPet(entry.equipped, effect)).Sum(effect => Restored(effect, entry.equipped, caster.MaxHealthPoints)),
                entry.Item2.Where(effect => effect.Resource == SkillResource.SkillPoints).Sum(effect => Restored(effect, entry.equipped, caster.MaxManaPoints)),
                entry.Item2.Where(effect => OnPet(entry.equipped, effect)).Sum(effect => Restored(effect, entry.equipped, PetOnField()?.MaxHealthPoints ?? 0))))];
    }

    // 身上有增益（規格 skill-effects「A restore over rounds can wait for a buff」）：自己有發動條件的技能（攻擊或輔助）裡，正在生效、作用在自己身上的正向效果——
    // 對自己或我方的正值能力增減、減傷、每回合回復、反射；逐個效果看（沿用判斷效果生效的方式），常駐技能不算
    public bool IsBuffed() =>
        skills.Where(equipped => !equipped.Skill.IsAlwaysOn && IsInEffect(equipped)).Any(equipped => ActiveEffects(equipped).Any(effect => effect switch
        {
            StatChangeEffect { Target: SkillTarget.Caster or SkillTarget.OwnSide } change => (change.Percent ?? change.Amount ?? UnroundedScaled(change.Scaling!, equipped)) > 0,
            DamageReductionEffect or RestoreOverTimeEffect or ReflectEffect => true,
            _ => false,
        }));

    // 正在給夥伴正值的我方能力增減；和 IsBuffed 一樣只看有發動條件的技能，常駐技能不算
    public bool BuffsCompanion() =>
        sharesWithCompanion && skills.Where(equipped => !equipped.Skill.IsAlwaysOn && IsInEffect(equipped)).Any(equipped =>
            ActiveEffects(equipped).Any(effect => effect is StatChangeEffect { Target: SkillTarget.OwnSide } change && (change.Percent ?? change.Amount) > 0));

    private int Restored(RestoreOverTimeEffect effect, EquippedSkill equipped, int maximum) =>
        BattleModifiers.Round((effect.Scaling is { } scaling ? UnroundedScaled(scaling, equipped) : maximum * effect.PercentOfMaximum!.Value / 100) * AmplifyOf(equipped));

    // 輔助階段：出手前時機的輔助技能依欄位順序全部嘗試；opponent* 是對手目前的 HP、SP 與 SP 上限，用在削減 HP、SP 的效果；
    // opponentResistance 是對手的異常狀態抵抗率（%），用在封鎖
    // 每回合擲隨機屬性（規格 skill-effects「Element effects can roll a random element each round」）：裝著的技能依欄位順序，先攻擊屬性、再防禦屬性，
    // 每個效果擲一次；opponentElement 是對手進戰鬥時的屬性（0 是無屬性，不排除任何候選）。被沉默照擲。沒有這種效果時不擲骰
    public void RollElements(IRandomSource random, int opponentElement)
    {
        var rolled = false;
        foreach (var attack in new[] { true, false })
        {
            foreach (var equipped in skills)
            {
                foreach (var effect in equipped.Skill.LevelAt(equipped.Level).Effects)
                {
                    var element = (attack, effect) switch
                    {
                        (true, AttackElementEffect { Element: RandomElement random1 }) => random1,
                        (false, DefenseElementEffect { Element: RandomElement random2 }) => random2,
                        _ => null,
                    };
                    if (element is null)
                    {
                        continue;
                    }

                    var candidates = ElementTable.Elements.Select(option => option.Id)
                        .Where(candidate => !element.ExcludeDisadvantaged || opponentElement == 0 || !Disadvantaged(attack, candidate, opponentElement)).ToList();
                    if (!rolledElements.TryGetValue(equipped, out var elements))
                    {
                        elements = new Dictionary<SkillEffect, int>(ReferenceEqualityComparer.Instance);
                        rolledElements[equipped] = elements;
                    }

                    elements[effect] = candidates[PhpRandom.Between(random, 1, candidates.Count) - 1];
                    rolled = true;
                }
            }
        }

        if (rolled)
        {
            Recompute();
        }

        // 攻擊屬性打對手是被剋的倍率、防禦屬性被對手打是剋制的倍率
        static bool Disadvantaged(bool attack, int candidate, int opponent) => attack
            ? ElementTable.Multiplier(candidate, opponent) == ElementTable.Disadvantage
            : ElementTable.Multiplier(opponent, candidate) == ElementTable.Advantage;
    }

    private int? RolledElement(EquippedSkill equipped, SkillEffect effect) =>
        rolledElements.TryGetValue(equipped, out var elements) && elements.TryGetValue(effect, out var element) ? element : null;

    // 出手丟出第一下：回傳生效中的下一擊（各技能的傷害百分比相加），整次出手都套用；沒有時 null。出手結束時要呼叫 EndNextHit
    public NextHitBoost? TakeNextHit()
    {
        if (nextHits.Count == 0)
        {
            return null;
        }

        foreach (var (equipped, effects) in nextHits)
        {
            takenNextHits[equipped] = effects;
        }

        var boosts = nextHits.Values.SelectMany(effects => effects).ToList();
        return new NextHitBoost(boosts.Sum(effect => effect.DamagePercent ?? 0), boosts.Any(effect => effect.AlwaysCritical));
    }

    // 出手結束：用掉這次吃到的下一擊；出手中途才發動的留給下一次出手
    public void EndNextHit()
    {
        foreach (var (equipped, effects) in takenNextHits)
        {
            if (ReferenceEquals(nextHits.GetValueOrDefault(equipped), effects))
            {
                nextHits.Remove(equipped);
            }
        }

        takenNextHits.Clear();
    }

    public IReadOnlyList<SkillCast> CastBeforeAttack(
        int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0, int opponentMaxManaPoints = 0, double opponentResistance = 0, int opponentMaxHealthPoints = 0) =>
        Cast(SkillTiming.BeforeAttack, healthPoints, manaPoints, random, damage: 0, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints),
            SkillRole.Support);

    // 同上，但施放者的 HP、SP 向 caster 取，每一招判定前向 opponent 取對手目前的樣子，發動的一招馬上交給 settle 結算，結算完才判定下一招
    public void CastBeforeAttack(Func<CasterResources> caster, IRandomSource random, Func<SkillOpponent> opponent, Action<SkillCast> settle) =>
        Cast(SkillTiming.BeforeAttack, caster, random, damage: 0, opponent, settle, SkillRole.Support);

    // 輪到自己出手：依欄位順序找第一招放得出來的攻擊技能，發動一招就停，後面的不判定、不擲骰
    public IReadOnlyList<SkillCast> CastAttack(
        int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0, int opponentMaxManaPoints = 0, double opponentResistance = 0, int opponentMaxHealthPoints = 0) =>
        Cast(SkillTiming.BeforeAttack, healthPoints, manaPoints, random, damage: 0, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints),
            SkillRole.Attack, firstOnly: true);

    // 同上，對手與結算的方式同 CastBeforeAttack 的逐招版本
    public void CastAttack(Func<CasterResources> caster, IRandomSource random, Func<SkillOpponent> opponent, Action<SkillCast> settle) =>
        Cast(SkillTiming.BeforeAttack, caster, random, damage: 0, opponent, settle, SkillRole.Attack, firstOnly: true);

    // 命中後（timing 是命中後的時機：物理命中後的嗜血、魔法命中後）；critical 是跟著的那一下有沒有暴擊。
    // 主動技能施放後本回合持續中，同一回合不會再發動
    public IReadOnlyList<SkillCast> CastAfterHit(
        SkillTiming timing, int damage, int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0, int opponentMaxManaPoints = 0,
        double opponentResistance = 0, bool critical = false, int opponentMaxHealthPoints = 0) =>
        Cast(timing, healthPoints, manaPoints, random, damage, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints), critical: critical);

    // 同上，對手與結算的方式同 CastBeforeAttack 的逐招版本
    public void CastAfterHit(
        SkillTiming timing, int damage, Func<CasterResources> caster, IRandomSource random, Func<SkillOpponent> opponent, Action<SkillCast> settle, bool critical = false) =>
        Cast(timing, caster, random, damage, opponent, settle, critical: critical);

    // 普通攻擊打中（規格 skill-effects「Reducing cooldowns when a normal attack lands」）：常駐技能裡 trigger 是 NormalAttackHit 的效果當場生效，
    // 回傳生效的技能（每個一筆，給觸發的技能事件）；沒有這種效果或被封鎖時是空清單
    public IReadOnlyList<SkillCast> NormalAttackLanded(int healthPoints, int manaPoints)
    {
        List<SkillCast> casts = [];
        if (IsSilenced)
        {
            return casts;
        }

        foreach (var equipped in skills.Where(skill => skill.Skill.IsAlwaysOn))
        {
            var reductions = equipped.Skill.LevelAt(equipped.Level).Effects.OfType<ReduceCooldownEffect>()
                .Where(effect => effect.Trigger == SkillEffectTrigger.NormalAttackHit).ToList();
            if (reductions.Count == 0)
            {
                continue;
            }

            casts.Add(new SkillCast(equipped, healthPoints, manaPoints, Heal: 0)
            {
                CooldownReductions = ReduceCooldowns(reductions),
            });
        }

        return casts;
    }

    // 每一招冷卻中的主動技能，剩餘冷卻減掉角色相同的各效果的 amount 合計；減到 0 以下就是沒有冷卻。
    // 回傳第 1～5 欄各技能實際減掉的回合數（照欄位順序）：剛發動的那一回合 cooldowns 多記發動回合，那一回合本來就不能再發動，不算減掉的；
    // 武器給的技能照樣減，但不回報（規格 battle-turn-flow「Battle events report the player's skill cooldowns」）
    private List<CooldownReduction> ReduceCooldowns(IReadOnlyList<ReduceCooldownEffect> reductions)
    {
        List<CooldownReduction> reduced = [];
        foreach (var skill in cooldowns.Keys.Where(skill => skill.Skill.Type == SkillType.Active).OrderBy(skill => skill.Slot).ToList())
        {
            var amount = reductions.Where(reduction => reduction.Role == skill.Skill.Role).Sum(reduction => reduction.Amount);
            if (amount == 0)
            {
                continue;
            }

            var remaining = cooldowns[skill] - Math.Max(0, cooldownStarted[skill] + 1 - round);
            if (remaining > 0 && skill.Slot != SkillLoadout.WeaponSlot)
            {
                reduced.Add(new CooldownReduction(skill.Slot, skill.Skill.Id, Math.Min(remaining, amount)));
            }

            cooldowns[skill] -= amount;
            if (cooldowns[skill] <= 0)
            {
                cooldowns.Remove(skill);
            }
        }

        return reduced;
    }

    // 攻擊技能出手的一下打中（規格 skill-effects「Lasting effects can be extended by attack skill hits」）：持續中、帶延長的效果各加回合，
    // 同一次發動累計到上限為止；技能的持續跟著拉長，所以延長期間也不能再發動。
    // 回傳延長的暈眩與沉默，由戰鬥加到對手身上（規格「An extension also lengthens the stun its effect has applied」與沉默的那一條）
    public IReadOnlyList<ExtendedAilment> AttackSkillHitLanded()
    {
        List<ExtendedAilment> extendedAilments = [];
        foreach (var equipped in remainingRounds.Keys.ToList())
        {
            var age = ages.GetValueOrDefault(equipped);
            var missed = missedEffects.GetValueOrDefault(equipped);
            var lifted = liftedEffects.GetValueOrDefault(equipped);
            var effects = equipped.Skill.LevelAt(equipped.Level).Effects;
            for (var index = 0; index < effects.Count; index++)
            {
                if (effects[index] is not { Extension: { Trigger: EffectExtensionTrigger.AttackSkillHit } extension } effect || missed?.Contains(index) == true
                    || lifted?.Contains(index) == true)
                {
                    continue;
                }

                var added = extendedRounds.GetValueOrDefault(equipped)?.GetValueOrDefault(index) ?? 0;
                if (age >= effect.Rounds + added || added >= extension.Maximum)
                {
                    continue;
                }

                var before = added;
                added = Math.Min(extension.Maximum, added + extension.Rounds);
                (extendedRounds.TryGetValue(equipped, out var extended) ? extended : extendedRounds[equipped] = [])[index] = added;
                remainingRounds[equipped] = Math.Max(remainingRounds[equipped], effect.Rounds + added - age);
                if (effect is StunEffect or SilenceEffect)
                {
                    extendedAilments.Add(new ExtendedAilment(equipped, index, added - before, afflicted.GetValueOrDefault(equipped)));
                }
            }
        }

        return extendedAilments;
    }

    // 普通攻擊打中、對手還站著時（規格 skill-strikes「Skills can follow the caster's normal attack」）：常駐的一定發動，有條件的照命中後的規則。
    // 回傳發動的技能，戰鬥接著打它那一級的出手清單
    public IReadOnlyList<SkillCast> CastFollowUp(
        int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0, int opponentMaxManaPoints = 0, double opponentResistance = 0, int opponentMaxHealthPoints = 0) =>
        Cast(SkillTiming.AfterNormalAttackHit, healthPoints, manaPoints, random, damage: 0, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints));

    // 同上，對手與結算的方式同 CastBeforeAttack 的逐招版本：settle 打完這一招的出手清單才判定下一招
    public void CastFollowUp(Func<CasterResources> caster, IRandomSource random, Func<SkillOpponent> opponent, Action<SkillCast> settle) =>
        Cast(SkillTiming.AfterNormalAttackHit, caster, random, damage: 0, opponent, settle);


    // 對手在一招判定當下的樣子：目前的 HP、SP、SP 上限、異常狀態抵抗率（%）與 HP 上限
    public readonly record struct SkillOpponent(int HealthPoints, int ManaPoints, int MaxManaPoints, double Resistance, int MaxHealthPoints);

    // 施放者在一招判定當下的 HP、SP
    public readonly record struct CasterResources(int HealthPoints, int ManaPoints);

    // 這次出手第 entry 筆（從 0 起）的一下打中了（命中、沒被寵物代擋），damage 是這一下的傷害。那一筆在這次發動裡第一次打中時，
    // 它的命中後效果馬上生效：擲自己的機率與封鎖、結算當下的效果（規格 skill-strikes「Strike entries can carry effects on hit」）。
    // skill 是追加出手的技能，沒給時是這次出手的攻擊技能。回傳結算結果；沒有觸發時 null
    public SkillCast? StrikeLanded(
        int entry, int damage, int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0, int opponentMaxManaPoints = 0,
        double opponentResistance = 0, EquippedSkill? skill = null, int opponentMaxHealthPoints = 0)
    {
        if ((skill ?? attacking) is not { } equipped)
        {
            return null;
        }

        var onHit = equipped.Skill.LevelAt(equipped.Level).Strikes[entry].OnHit;
        if (onHit.Count == 0 || !triggeredEntries[equipped].Add(entry))
        {
            return null;
        }

        return Trigger(equipped, onHit, damage, healthPoints, manaPoints, random, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints));
    }

    // 這次出手打完了：landed 是打中的下數、critical 是有沒有一下打中且暴擊、damage 是打中的每一下傷害的總和。
    // 這一級有 when 的效果依條件生效，像命中後效果觸發一樣（規格 skill-strikes「Level effects can wait for the strikes」）；
    // 不進入冷卻的效果成立時清掉這次發動開始的冷卻；skill 同 StrikeLanded。回傳結算結果，沒有效果生效時 null
    public SkillCast? StrikesDone(
        int landed, bool critical, int damage, int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0,
        int opponentMaxManaPoints = 0, double opponentResistance = 0, EquippedSkill? skill = null, int opponentMaxHealthPoints = 0)
    {
        if ((skill ?? attacking) is not { } equipped)
        {
            return null;
        }

        var level = equipped.Skill.LevelAt(equipped.Level);
        var allHits = level.Strikes.Sum(strike => strike.Hits);
        bool Holds(SkillEffectWhen when) => when switch
        {
            SkillEffectWhen.AnyStrikeHit => landed > 0,
            // 清單的每一下都打出去而且命中才成立，所以和整張清單的總下數比：一筆被略過（不管是等全部命中還是等全部暴擊）就有下數沒打出去，不成立
            SkillEffectWhen.AllStrikesHit => landed == allHits,
            SkillEffectWhen.AnyStrikeCritical => critical,
            _ => throw new ArgumentOutOfRangeException(nameof(when), when, "未知的生效時機"),
        };

        var holding = level.Effects.Where(effect => effect.When is { } when && Holds(when)).ToList();
        if (holding.Any(effect => effect is ResetCooldownEffect))
        {
            cooldowns.Remove(equipped);
        }

        // 縮短冷卻：剩下的冷卻再減「該級冷卻 − 縮短後的冷卻」，其他的冷卻增減照樣保留（規格 skill-strikes「An effect can shorten the skill's cooldown」）
        foreach (var shorten in holding.OfType<ShortenCooldownEffect>())
        {
            if (cooldowns.TryGetValue(equipped, out var remaining))
            {
                remaining -= level.Cooldown - BattleModifiers.Round(level.Cooldown * (100 - shorten.Percent) / 100);
                if (remaining <= 0)
                {
                    cooldowns.Remove(equipped);
                }
                else
                {
                    cooldowns[equipped] = remaining;
                }
            }
        }

        List<SkillEffect> waiting = [.. holding.Where(effect => effect is not (ResetCooldownEffect or ShortenCooldownEffect))];
        return waiting.Count == 0
            ? null
            : Trigger(equipped, waiting, damage, healthPoints, manaPoints, random, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints));
    }

    // 觸發的效果生效：沒擲中自己機率的不算；當下結算的效果馬上結算
    private SkillCast Trigger(EquippedSkill equipped, IReadOnlyList<SkillEffect> effects, int damage, int healthPoints, int manaPoints, IRandomSource random, SkillOpponent opponent)
    {
        var instant = Instant(equipped, effects, damage, healthPoints, manaPoints, opponent);
        var missed = RollEffectChances(effects, random);
        if (!triggeredEffects.TryGetValue(equipped, out var inForce))
        {
            triggeredEffects[equipped] = inForce = [];
        }

        var firstOrder = equipped.Skill.LevelAt(equipped.Level).Effects.Count + inForce.Count;
        var stuns = RollStuns(effects, missed, random, opponent, firstOrder);
        var silences = RollSilences(effects, missed, random, opponent, firstOrder);
        RollDamageOverTime(effects, missed, random, opponent);
        foreach (var effect in effects.Where((_, index) => !missed.Contains(index)))
        {
            if (effect is DamageOverTimeEffect { Layers: { } layers } layered)
            {
                var target = DamageOverTimeOn(equipped, Target);
                target.Layers = target.Layered is null ? layers.PerApplication : Math.Min(layers.Maximum, target.Layers + layers.PerApplication);
                target.Layered = layered;
                target.LayerAmount = UnroundedScaled(layered.Scaling, equipped);
                target.LayeredStarted = round + LandingOffset;
                target.LayeredApplication = ++activationCount;
            }
            else if (effect is DamageOverTimeEffect lingering)
            {
                DamageOverTimeOn(equipped, Target).Ticks.Add((lingering, round + LandingOffset, ++activationCount));
            }
            else
            {
                inForce.Add((effect, Target, round + LandingOffset, ++activationCount));
            }
        }

        Recompute();
        return new SkillCast(equipped, healthPoints + instant.Heal, manaPoints + instant.ManaPointsGain, instant.Heal, instant.OpponentDamage, instant.OpponentManaPointsLoss,
            ManaPointsGain: instant.ManaPointsGain)
        {
            AfflictsOpponent = effects.Where((_, index) => !missed.Contains(index)).Any(SkillPartRules.LandsOnOpponent),
            Stuns = stuns,
            Silences = silences,
            PetEntries = [.. effects.OfType<PetEntryEffect>().Select(entry => entry.Rolled)],
        };
    }

    // 回合結束時嘗試施放
    public IReadOnlyList<SkillCast> CastAtRoundEnd(
        int healthPoints, int manaPoints, IRandomSource random, int opponentHealthPoints = 0, int opponentManaPoints = 0, int opponentMaxManaPoints = 0, double opponentResistance = 0, int opponentMaxHealthPoints = 0) =>
        Cast(SkillTiming.RoundEnd, healthPoints, manaPoints, random, damage: 0, new SkillOpponent(opponentHealthPoints, opponentManaPoints, opponentMaxManaPoints, opponentResistance, opponentMaxHealthPoints));

    // 同上，對手與結算的方式同 CastBeforeAttack 的逐招版本
    public void CastAtRoundEnd(Func<CasterResources> caster, IRandomSource random, Func<SkillOpponent> opponent, Action<SkillCast> settle) =>
        Cast(SkillTiming.RoundEnd, caster, random, damage: 0, opponent, settle);

    // 一次算好整個時機的幾招：施放者照前面幾招結算後的 HP、SP，對手照前面幾招削減的量往下扣
    private List<SkillCast> Cast(
        SkillTiming timing, int healthPoints, int manaPoints, IRandomSource random, int damage, SkillOpponent opponent, SkillRole? role = null, bool firstOnly = false, bool critical = false)
    {
        var casts = new List<SkillCast>();
        Cast(timing, () => new CasterResources(healthPoints, manaPoints), random, damage, () => opponent, cast =>
        {
            (healthPoints, manaPoints) = (cast.HealthPointsAfter, cast.ManaPointsAfter);
            opponent = opponent with { HealthPoints = opponent.HealthPoints - cast.OpponentDamage, ManaPoints = opponent.ManaPoints - cast.OpponentManaPointsLoss };
            casts.Add(cast);
        }, role, firstOnly, critical);
        return casts;
    }

    // role 為 null 時不分類型（命中後與回合結束）。每一招判定前向 casterNow 取施放者的 HP、SP、向 opponentNow 取對手，
    // 發動的一招交給 settle 後才判定下一招（settle 可能動到施放者，例如追加出手被反射）
    private void Cast(
        SkillTiming timing, Func<CasterResources> casterNow, IRandomSource random, int damage, Func<SkillOpponent> opponentNow, Action<SkillCast> settle, SkillRole? role = null,
        bool firstOnly = false, bool critical = false)
    {
        var cast = 0;
        foreach (var equipped in skills.Where(skill => skill.Skill.Timing == timing && (role is null || skill.Skill.Role == role)))
        {
            if (firstOnly && cast > 0)
            {
                break;
            }

            // 暈眩中或被封鎖時連條件都不判斷
            if (IsStunned || IsSilenced)
            {
                break;
            }

            var (healthPoints, manaPoints) = casterNow();
            var opponent = opponentNow();

            var level = equipped.Skill.LevelAt(equipped.Level);

            // 冷卻中不擲骰也不觸發
            if (cooldowns.ContainsKey(equipped))
            {
                continue;
            }

            if (equipped.Skill.IsAlwaysOn && timing == SkillTiming.AfterNormalAttackHit)
            {
                // 常駐的追加出手每次都發動；命中後效果照這次發動重新算，觸發的效果照各自回合數、從這一回合算起
                remainingRounds[equipped] = LastingRounds(level) + LandingOffset;
                ages[equipped] = -LandingOffset;
                afflicted[equipped] = Target;
                extendedRounds.Remove(equipped);
                triggeredEntries[equipped] = [];
                triggeredEffects.Remove(equipped);
                ClearTicks(equipped);
                settle(new SkillCast(equipped, healthPoints, manaPoints, Heal: 0));
                cast++;
                continue;
            }

            if (equipped.Skill.IsAlwaysOn)
            {
                // 常駐不擲骰、不扣消耗；一次性效果（回復、削減）每到時機都生效，有作用才留下紀錄
                //（滿血時沒有事件、耗用的亂數也和沒有技能時相同）
                var passive = Instant(equipped, level.Effects, damage, healthPoints, manaPoints, opponent, critical);
                if (passive.Heal > 0 || passive.ManaPointsGain > 0 || passive.OpponentDamage > 0 || passive.OpponentManaPointsLoss > 0)
                {
                    healthPoints += passive.Heal;
                    manaPoints += passive.ManaPointsGain;
                    StartCooldown(equipped, level);
                    settle(new SkillCast(equipped, healthPoints, manaPoints, passive.Heal, passive.OpponentDamage, passive.OpponentManaPointsLoss, ManaPointsGain: passive.ManaPointsGain));
                    cast++;
                }

                continue;
            }

            // 持續中、不擲骰的條件不成立、消耗不夠或滿血時的回復技能都不擲 Chance：SP 只在住宿回復，不浪費在回復 0 上；
            // 這些情況耗用的亂數與沒有技能時相同
            // 不耗 SP 生效中：SP 夠不夠都能發動、不扣 SP，消耗量照算（給依 SP 消耗量加傷害的調整）
            var (healthPointsCost, manaPointsCost, moneyCost) = CostsOf(level, manaPoints);
            var freeSkillPoints = FreeSkillPoints();
            if (remainingRounds.ContainsKey(equipped) || !ConditionsWithoutRollHold(level, healthPoints, manaPoints, opponent.HealthPoints)
                || !CanPay(level, healthPoints, manaPoints, healthPointsCost, manaPointsCost, moneyCost, freeSkillPoints)
                || RestoresOnlyFullResources(level, healthPoints, manaPoints) || !ChanceConditionsHold(level, random))
            {
                continue;
            }

            // 效果的數值用扣消耗前的 SP 算，再扣消耗、套用效果
            castSkillPoints[equipped] = manaPoints;
            var manaPointsPaid = freeSkillPoints ? 0 : manaPointsCost;
            healthPoints -= healthPointsCost;
            manaPoints -= manaPointsPaid;
            Money -= Money is null ? null : moneyCost;

            // 等出手打完的效果（有 when）發動時不結算、不擲骰、不生效
            var atActivation = level.Effects.Where(effect => effect.When is null).ToList();
            // 下一擊：再發動時換成新的、不疊
            if (atActivation.OfType<NextHitEffect>().ToList() is { Count: > 0 } boosts)
            {
                nextHits[equipped] = boosts;
            }

            // 對象是我方的持續回復在發動時選一次對象（付完消耗、這次的回復之前）
            restoringPet.Remove(equipped);
            endedOnPet.Remove(equipped);
            if (atActivation.Any(effect => effect is RestoreOverTimeEffect over && ToAlly(over)) && PetIsLower(healthPoints))
            {
                restoringPet.Add(equipped);
            }

            var instant = Instant(equipped, atActivation, damage, healthPoints, manaPoints, opponent, critical);
            healthPoints += instant.Heal;
            manaPoints += instant.ManaPointsGain;
            // 出手延後的一級從發動起一直算持續中，到落下後再照落下時才生效的效果持續：等著落下時不能再發動（像冷卻中一樣跳過），
            // 落下的那一回合也不能；發動時生效的效果比較長時持續到它們結束（規格 skill-strikes「A level's strikes can be delayed」）
            remainingRounds[equipped] = (role == SkillRole.Attack && level.StrikeDelayRounds is { } delayRounds ? DelayedLastingRounds(level, delayRounds) : LastingRounds(level)) + LandingOffset;
            ages[equipped] = -LandingOffset;
            afflicted[equipped] = Target;
            activations[equipped] = ++activationCount;
            extendedRounds.Remove(equipped);
            attacksDone.Remove(equipped);
            triggeredEntries[equipped] = [];
            triggeredEffects.Remove(equipped);
            ClearTicks(equipped);
            if (role == SkillRole.Attack)
            {
                attacking = equipped;
                attackSkillPointsSpent = manaPointsCost;
                if (level is { StrikeDelayRounds: { } delay, Strikes.Count: > 0 })
                {
                    pendingStrikes.Add(new PendingStrikes(equipped, round + delay, manaPointsCost, Target));
                }
            }

            missedEffects[equipped] = RollEffectChances(level.Effects, random, rolled: effect => effect.When is null);
            liftedEffects.Remove(equipped);
            var stuns = RollStuns(level.Effects, missedEffects[equipped], random, opponent, rolled: effect => effect.When is null);
            var silences = RollSilences(level.Effects, missedEffects[equipped], random, opponent, rolled: effect => effect.When is null);
            RollDamageOverTime(level.Effects, missedEffects[equipped], random, opponent, rolled: effect => effect.When is null);
            var amplifiedBy = RollCastAmplify(equipped, atActivation, random);
            StartCooldown(equipped, level);
            // 結算這一招之前先把它開始的效果算進修正值：結算時（例如追加出手的出手清單）看得到自己這一招的效果
            Recompute();
            var missed = missedEffects[equipped];
            settle(new SkillCast(equipped, healthPoints, manaPoints, instant.Heal, instant.OpponentDamage, instant.OpponentManaPointsLoss,
                healthPointsCost, manaPointsPaid, Money is null ? 0 : moneyCost, instant.ManaPointsGain, SkillPointsSpent: manaPointsCost)
            {
                AfflictsOpponent = level.Effects.Where((effect, index) => effect.When is null && !missed.Contains(index)).Any(SkillPartRules.LandsOnOpponent),
                Stuns = stuns,
                Silences = silences,
                Cleanses = atActivation.OfType<CleanseEffect>().Where(effect => effect.Target is null).Sum(effect => effect.Count),
                AllyCleanses = atActivation.OfType<CleanseEffect>().Where(effect => effect.Target == AllyTarget.Ally).Sum(effect => effect.Count),
                AmplifiedBy = amplifiedBy,
                PetEntries = [.. atActivation.OfType<PetEntryEffect>().Select(entry => entry.Rolled)],
                PetRestorePercent = atActivation.OfType<PetRestoreEffect>().Sum(restore => restore.PercentOfMaximumHitPoints),
                PetHeal = instant.PetHeal,
            });
            cast++;
        }
    }

    // SP 低於看扣消耗前的 SP；最大 SP 0 時永遠不成立
    private bool ConditionsWithoutRollHold(SkillLevel level, int healthPoints, int manaPoints, int opponentHealthPoints) =>
        level.Conditions.All(condition => condition.Kind switch
        {
            SkillConditionKind.HitPointsBelow => (long)healthPoints * 100 < (long)condition.Percent * caster.MaxHealthPoints,
            SkillConditionKind.SkillPointsBelow => (long)manaPoints * 100 < (long)condition.Percent * caster.MaxManaPoints,
            SkillConditionKind.HitPointsBelowOpponent => healthPoints < opponentHealthPoints,
            SkillConditionKind.StatAbove => StatOf(condition.Stat!.Value, caster) > StatOf(condition.Stat.Value, opponentStats),
            // 寵物沒倒下，而且在場外、登場率大於 0，或在場、HP 低於門檻；沒有寵物（怪物、寵物自己、沒帶寵物的主角）永遠不成立
            SkillConditionKind.PetAbsentOrHitPointsBelow => PetStatus() is { Fallen: false } pet
                && (pet.OnField ? (long)pet.HealthPoints * 100 < (long)condition.Percent * pet.MaxHealthPoints : pet.EntryChance > 0),
            // 我方任一個 HP 低於門檻：自己，或在場、沒倒下的寵物（只有帶寵物的主角讀得到寵物）
            SkillConditionKind.AllyHitPointsBelow => (long)healthPoints * 100 < (long)condition.Percent * caster.MaxHealthPoints
                || PetOnField() is { } ally && (long)ally.HealthPoints * 100 < (long)condition.Percent * ally.MaxHealthPoints,
            _ => true,
        });

    // 依序擲每個 Chance 條件；前面的條件不成立就不擲
    // Chance 條件照樣擲；機率乘上自己與對手的技能發動機率增減，夾在 0～100（規格 skill-effects「Changing the activation chance of skills」）
    private bool ChanceConditionsHold(SkillLevel level, IRandomSource random) =>
        level.Conditions.Where(condition => condition.Kind == SkillConditionKind.Chance)
            .All(condition => PhpRandom.Between(random, 1, 100) <= ActivationChance(condition.Percent));

    private double ActivationChance(double percent) =>
        Math.Clamp(Math.Round(percent * Current.SkillActivationChance * CompanionSkillActivationChance() * OpponentSkillActivationChance(), 6), 0, 100);

    // Percent 以最大值為基準；All 是目前全部的 SP；PercentOfCurrent 以目前的 SP 為基準、不超過 Maximum
    private (int HealthPoints, int ManaPoints, int Money) CostsOf(SkillLevel level, int manaPoints)
    {
        int AmountOf(SkillCost cost, int maximum) =>
            cost.All ? manaPoints
            : cost.PercentOfCurrent is { } share ? Math.Min(BattleModifiers.Round(manaPoints * share / 100), cost.Maximum ?? int.MaxValue)
            : cost.Percent is { } percent ? BattleModifiers.Round(maximum * percent / 100) : cost.Amount;

        return (
            level.Costs.Where(cost => cost.Kind == SkillCostKind.HitPoints).Sum(cost => AmountOf(cost, caster.MaxHealthPoints)),
            level.Costs.Where(cost => cost.Kind == SkillCostKind.SkillPoints).Sum(cost => AmountOf(cost, caster.MaxManaPoints)),
            level.Costs.Where(cost => cost.Kind == SkillCostKind.Money).Sum(cost => cost.Amount));
    }

    // 不夠扣就不能發動：HP 扣完至少剩 1；SP、金錢要夠；「全部 SP」至少要有 1 點；「目前值的比例」算出 0 不發動。
    // freeSkillPoints：不耗 SP 生效中，SP 的檢查都通過（目前值的比例算出 0 仍不發動）
    private bool CanPay(SkillLevel level, int healthPoints, int manaPoints, int healthPointsCost, int manaPointsCost, int moneyCost, bool freeSkillPoints) =>
        (healthPointsCost == 0 || healthPoints > healthPointsCost) && (freeSkillPoints || manaPoints >= manaPointsCost && (manaPoints > 0 || !level.Costs.Any(cost => cost.All)))
        && !level.Costs.Any(cost => cost.PercentOfCurrent is not null && CostsOf(level, manaPoints).ManaPoints == 0)
        && (Money is null || Money >= moneyCost);

    // 持續中不重複發動：直到最長的效果結束（含有 when 的與每一筆的命中後效果，不看有沒有觸發）；只在發動回合生效的效果（出手也是）至少擋住同一回合
    private static int LastingRounds(SkillLevel level) => LongestRounds(level.Effects.Concat(level.Strikes.SelectMany(strike => strike.OnHit).Where(Lasts)));

    // 疊層的持續傷害不讓技能停在持續中（規格 skill-strikes「Triggered effects last their rounds」）
    private static bool Lasts(SkillEffect effect) => effect is not DamageOverTimeEffect { Layers: not null };

    // 出手延後 delay 回合的一級：發動時生效的效果（沒有 when 的）與「延後回合 + 落下時才生效的效果（有 when 的與命中後效果）」較長的那個
    private static int DelayedLastingRounds(SkillLevel level, int delay) =>
        Math.Max(LongestRounds(level.Effects.Where(effect => effect.When is null)),
            delay + LongestRounds(level.Effects.Where(effect => effect.When is not null).Concat(level.Strikes.SelectMany(strike => strike.OnHit).Where(Lasts))));

    private static int LongestRounds(IEnumerable<SkillEffect> effects) => effects.Select(effect => Math.Max(1, effect.Rounds)).Prepend(1).Max();

    private readonly record struct InstantResult(int Heal, int ManaPointsGain, int OpponentDamage, int OpponentManaPointsLoss, int PetHeal = 0);

    // 當下生效一次的效果：回復 HP／SP、削減對手 HP 與 SP；都不超過可回復或可削減的量
    // critical：跟著的那一下有沒有暴擊，暴擊時傷害比例的回復再乘 CriticalMultiplier（四捨五入前）；
    // healthPoints 是施放者結算當下（付完消耗、還沒加上這次回復）的 HP，低於 LowHitPoints 的門檻時回復量再乘它的倍率（四捨五入前）。
    // 對象是我方的 HP 回復在施放者自己的回復之後逐一選對象：比例較低的一個（相等給主角），最大值的比例與低血倍率看對象
    private InstantResult Instant(
        EquippedSkill equipped, IReadOnlyList<SkillEffect> effects, int damage, int healthPoints, int manaPoints, SkillOpponent opponent, bool critical = false)
    {
        double LowHitPointsMultiplier(RestoreEffect effect, int current, int maximum) =>
            effect.LowHitPoints is { } low && (long)current * 100 < (long)low.Below * maximum ? low.Multiplier : 1;

        int AmountOf(RestoreEffect effect, int maximum, int current, int maximumHealthPoints) =>
            BattleModifiers.Round(LowHitPointsMultiplier(effect, current, maximumHealthPoints) * (effect.Scaling is { } scaling ? UnroundedScaled(scaling, equipped)
                : effect.PercentOfMaximum is { } percent ? maximum * percent / 100
                : damage * effect.PercentOfDamage!.Value / 100 * (critical ? effect.CriticalMultiplier ?? 1 : 1)));

        int RestoreOf(SkillResource resource, int maximum) => effects.OfType<RestoreEffect>().Where(effect => effect.Resource == resource && !ToAlly(effect))
            .Sum(effect => AmountOf(effect, maximum, healthPoints, caster.MaxHealthPoints));

        var heal = Math.Min(RestoreOf(SkillResource.HitPoints, caster.MaxHealthPoints), caster.MaxHealthPoints - healthPoints);
        var petHeal = 0;
        foreach (var effect in effects.OfType<RestoreEffect>().Where(ToAlly))
        {
            var hero = healthPoints + heal;
            if (PetOnField() is { } pet && PetIsLower(hero, petHeal))
            {
                var current = pet.HealthPoints + petHeal;
                petHeal += Math.Min(AmountOf(effect, pet.MaxHealthPoints, current, pet.MaxHealthPoints), pet.MaxHealthPoints - current);
            }
            else
            {
                heal += Math.Min(AmountOf(effect, caster.MaxHealthPoints, hero, caster.MaxHealthPoints), caster.MaxHealthPoints - hero);
            }
        }

        var opponentDamage = effects.OfType<PercentDamageEffect>().Sum(effect => BattleModifiers.Round(opponent.HealthPoints * effect.Percent / 100));
        var opponentManaPointsLoss = effects.OfType<ReduceSkillPointsEffect>()
            .Sum(effect => effect.Amount ?? BattleModifiers.Round(opponent.MaxManaPoints * effect.PercentOfMaximum!.Value / 100));
        return new InstantResult(
            heal,
            Math.Max(0, Math.Min(RestoreOf(SkillResource.SkillPoints, caster.MaxManaPoints), caster.MaxManaPoints - manaPoints)),
            Math.Min(opponentDamage, Math.Max(0, opponent.HealthPoints)),
            Math.Min(opponentManaPointsLoss, Math.Max(0, opponent.ManaPoints)),
            petHeal);
    }

    private static bool ToAlly(RestoreEffect effect) => effect is { Resource: SkillResource.HitPoints, Target: AllyTarget.Ally };

    private static bool ToAlly(RestoreOverTimeEffect effect) => effect is { Resource: SkillResource.HitPoints, Target: AllyTarget.Ally };

    // 在場的寵物 HP 比例比主角（HP heroHealthPoints）低：交叉相乘精確比較，相等不算（給主角）；petHealed 是這次已經補給寵物的量
    private bool PetIsLower(int heroHealthPoints, int petHealed = 0) =>
        PetOnField() is { } pet && (long)(pet.HealthPoints + petHealed) * caster.MaxHealthPoints < (long)heroHealthPoints * pet.MaxHealthPoints;

    // 寵物倒下（含當場回場）：對象是寵物的持續回復結束；那一招沒有其他還在生效的效果時當場、否則等它們結束時不再算持續中，照冷卻可以再發動
    public void EndRestoresOnPet()
    {
        foreach (var equipped in restoringPet)
        {
            var effects = equipped.Skill.LevelAt(equipped.Level).Effects;
            var lifted = liftedEffects.TryGetValue(equipped, out var indexes) ? indexes : liftedEffects[equipped] = [];
            for (var index = 0; index < effects.Count; index++)
            {
                if (effects[index] is RestoreOverTimeEffect over && ToAlly(over))
                {
                    lifted.Add(index);
                }
            }

            if (ActiveEffects(equipped).Any())
            {
                endedOnPet.Add(equipped);
            }
            else
            {
                remainingRounds.Remove(equipped);
            }
        }

        restoringPet.Clear();
        Recompute();
    }

    // 我方裡的寵物：只有帶寵物的主角讀得到，而且要在場、沒倒下；其他時候 null（我方只有自己）
    private PetStatus? PetOnField() => PetStatus() is { OnField: true, Fallen: false } pet ? pet : null;

    // 有自己機率的效果依序擲（rolled 決定這次擲哪些，其餘不擲）；回傳沒擲中的效果
    private static HashSet<int> RollEffectChances(IReadOnlyList<SkillEffect> effects, IRandomSource random, Func<SkillEffect, bool>? rolled = null)
    {
        var missed = new HashSet<int>();
        for (var index = 0; index < effects.Count; index++)
        {
            if ((rolled?.Invoke(effects[index]) ?? true) && SkillPartRules.EffectChance(effects[index]) is { } percent && PhpRandom.Between(random, 1, 100) > percent)
            {
                missed.Add(index);
            }
        }

        return missed;
    }

    // 暈眩在效果自己的機率之後依序擲，機率乘（1−對手的抵抗率）；沒擲中的記進 missed。只在發動回合生效的也算 1 回合。
    // rolled 同 RollEffectChances；firstOrder 是 effects 第一個效果的 Order
    private static List<AppliedAilment> RollStuns(IReadOnlyList<SkillEffect> effects, HashSet<int> missed, IRandomSource random, SkillOpponent opponent, int firstOrder = 0,
        Func<SkillEffect, bool>? rolled = null) =>
        RollAilments<StunEffect>(effects, stun => stun.Chance, missed, random, opponent, firstOrder, rolled);

    // 沉默在暈眩之後依序擲，其他同暈眩。
    // 機率加成看擲的當下對手的 HP（規格 skill-effects「A silence can be likelier against a healthy opponent」），加完最多 100、再乘抵抗
    private static List<AppliedAilment> RollSilences(IReadOnlyList<SkillEffect> effects, HashSet<int> missed, IRandomSource random, SkillOpponent opponent, int firstOrder = 0,
        Func<SkillEffect, bool>? rolled = null) =>
        RollAilments<SilenceEffect>(effects, silence => SilenceChance(silence, opponent), missed, random, opponent, firstOrder, rolled);

    private static List<AppliedAilment> RollAilments<TEffect>(IReadOnlyList<SkillEffect> effects, Func<TEffect, double> chance, HashSet<int> missed, IRandomSource random,
        SkillOpponent opponent, int firstOrder, Func<SkillEffect, bool>? rolled)
        where TEffect : SkillEffect
    {
        List<AppliedAilment> applied = [];
        for (var index = 0; index < effects.Count; index++)
        {
            if (effects[index] is not TEffect effect || rolled?.Invoke(effect) == false)
            {
                continue;
            }

            if (CombatFormulas.Roll(CombatFormulas.Resist(chance(effect), opponent.Resistance), random))
            {
                applied.Add(new AppliedAilment(Math.Max(1, effect.Rounds), firstOrder + index) { Effect = effect });
            }
            else
            {
                missed.Add(index);
            }
        }

        return applied;
    }

    // 持續傷害最後依序擲：不管疊不疊層，機率都是 100 乘（1−對手的抵抗率）；沒擲中的記進 missed
    private static void RollDamageOverTime(IReadOnlyList<SkillEffect> effects, HashSet<int> missed, IRandomSource random, SkillOpponent opponent, Func<SkillEffect, bool>? rolled = null)
    {
        for (var index = 0; index < effects.Count; index++)
        {
            if (effects[index] is DamageOverTimeEffect && rolled?.Invoke(effects[index]) != false
                && !CombatFormulas.Roll(CombatFormulas.DamageOverTimeChance(opponent.Resistance), random))
            {
                missed.Add(index);
            }
        }
    }

    private static int SilenceChance(SilenceEffect silence, SkillOpponent opponent) =>
        silence.ChanceBonus is { } bonus && (long)opponent.HealthPoints * 100 > (long)bonus.OpponentHitPointsAbove * opponent.MaxHealthPoints
            ? Math.Min(100, silence.Chance + bonus.Amount)
            : silence.Chance;

    // 以 SP 為基準時用該技能發動當下（扣消耗前）的 SP；常駐技能用開戰時的 SP
    private int Scaled(IReadOnlyList<SkillScaling> scaling, EquippedSkill equipped) => BattleModifiers.Round(UnroundedScaled(scaling, equipped));

    private double UnroundedScaled(IReadOnlyList<SkillScaling> scaling, EquippedSkill equipped) =>
        scaling.Sum(term => term.Ratio * (term.Basis == SkillScalingBasis.SkillPoints
            ? castSkillPoints.GetValueOrDefault(equipped, caster.ManaPoints)
            : StatOf(term.Basis, caster)));

    // 沒有對手資料時一律當 0
    private static int StatOf(SkillScalingBasis basis, CombatantState? state) => state is null ? 0 : basis switch
    {
        SkillScalingBasis.Strength => state.Strength,
        SkillScalingBasis.Intelligence => state.Intelligence,
        SkillScalingBasis.Agility => state.Agility,
        SkillScalingBasis.Spirit => state.Spirit,
        SkillScalingBasis.Level => state.Level,
        SkillScalingBasis.PhysicalDamage => state.PhysicalMaximum,
        SkillScalingBasis.MagicDamage => state.MagicMaximum,
        SkillScalingBasis.PhysicalArmor => state.PhysicalArmor,
        SkillScalingBasis.SkillPoints => state.ManaPoints,
        _ => throw new ArgumentOutOfRangeException(nameof(basis), basis, "未知的能力基準"),
    };

    // 冷卻 n：接下來 n 次出手不能發動。倒數在每回合開頭，下一回合開頭就會先扣 1，所以存 n + 1
    private void StartCooldown(EquippedSkill equipped, SkillLevel level)
    {
        if (level.Cooldown > 0)
        {
            cooldowns[equipped] = level.Cooldown + 1 + LandingOffset;
            cooldownStarted[equipped] = CurrentRound;
        }
    }

    // 這一級的效果（含出手）全部是回復、而且要回復的資源都已滿時不發動；出手不是回復，所以有出手的一級照樣發動
    // 對象是我方的 HP 回復要主角與在場的寵物都滿才算滿
    private bool RestoresOnlyFullResources(SkillLevel level, int healthPoints, int manaPoints) =>
        level.Effects.Count(effect => effect is RestoreEffect restore
            && (restore.Resource == SkillResource.HitPoints
                ? healthPoints >= caster.MaxHealthPoints && !(ToAlly(restore) && PetOnField() is { } pet && pet.HealthPoints < pet.MaxHealthPoints)
                : manaPoints >= caster.MaxManaPoints)) == level.EffectCount;

    // 增益放大（規格 skill-effects「Amplifying buffs」）：算得到的技能是有條件、發動後持續中、本身沒有增益放大的輔助技能；
    // 有生效中的增益放大時，這些技能的增益 ×（1 + 招數 × 放大的百分比 ÷ 100），其他技能是 1
    // 施放時放大擲中的那一次發動再乘上它的倍率（兩者相乘）
    private double AmplifyOf(EquippedSkill equipped)
    {
        var cast = castAmplify.GetValueOrDefault(equipped, 1);
        if (!IsAmplified(equipped))
        {
            return cast;
        }

        var percent = skills.Where(IsInEffect).Sum(skill => ActiveEffects(skill).OfType<BuffAmplifyEffect>().Sum(effect => effect.Percent));
        return cast * (percent == 0 ? 1 : 1 + skills.Count(IsAmplified) * percent / 100);
    }

    // 施放時放大：發動的是有條件的輔助技能、這一級（沒有 when 的效果）有放大得到的數值時，持有的施放時放大依欄位、清單順序各擲一次，
    // 成功的百分比相加、記在這一次發動上（下次發動重擲）；回傳擲中的技能。是這一次發動的最後一次擲骰
    private IReadOnlyList<EquippedSkill> RollCastAmplify(EquippedSkill equipped, IReadOnlyList<SkillEffect> atActivation, IRandomSource random)
    {
        castAmplify.Remove(equipped);
        if (equipped.Skill.Role != SkillRole.Support || !atActivation.Any(effect => CastAmplifies(effect, equipped)))
        {
            return [];
        }

        var percent = 0.0;
        var amplifiedBy = new List<EquippedSkill>();
        foreach (var holder in skills.Where(skill => skill.Skill.IsAlwaysOn))
        {
            var succeeded = ActiveEffects(holder).OfType<CastAmplifyEffect>().Where(effect => CombatFormulas.Roll(effect.Chance, random)).ToList();
            if (succeeded.Count > 0)
            {
                percent += succeeded.Sum(effect => effect.Percent);
                amplifiedBy.Add(holder);
            }
        }

        if (percent > 0)
        {
            castAmplify[equipped] = 1 + percent / 100;
        }

        return amplifiedBy;
    }

    // 施放時放大與增益放大改得到的數值：對自己或我方的正值能力增減、減傷、每回合回復
    private bool CastAmplifies(SkillEffect effect, EquippedSkill equipped) => effect switch
    {
        StatChangeEffect { Target: SkillTarget.Caster or SkillTarget.OwnSide } change => (change.Percent ?? change.Amount ?? UnroundedScaled(change.Scaling!, equipped)) > 0,
        DamageReductionEffect or RestoreOverTimeEffect => true,
        _ => false,
    };

    // 常駐技能不算：常駐的追加出手（迴響）發動時也會進 remainingRounds，要另外排除。
    // 下一擊不是持續中的效果：效果只有下一擊的技能不算（規格 skill-effects「Strengthening the next hit」）；沒有效果、只有出手的照樣算。
    // 對寵物的效果不是施放者的增益：效果只有馴獸師零件的技能不算（規格 skill-effects「The tamer parts beside the parts of the other tier-two jobs」）
    private bool IsAmplified(EquippedSkill equipped) =>
        equipped.Skill.Role == SkillRole.Support && !equipped.Skill.IsAlwaysOn && remainingRounds.ContainsKey(equipped)
        && equipped.Skill.LevelAt(equipped.Level).Effects is var effects && !effects.Any(effect => effect is BuffAmplifyEffect)
        && !(effects.Count > 0 && effects.All(effect => effect is NextHitEffect))
        && !(effects.Count > 0 && effects.All(IsOnPet));

    private static bool IsOnPet(SkillEffect effect) =>
        effect is StatChangeEffect { Target: SkillTarget.Pet } or PetEntryEffect or PetRestoreEffect or PetAlwaysActsEffect or PetReviveEffect;

    // 我方在修正值裡算成自己（給夥伴的那一份也是夥伴的「自己」）；新增對象時要在這裡決定它算哪一邊
    private static SkillTarget SelfOrOpponent(SkillTarget target) => target switch
    {
        SkillTarget.Caster or SkillTarget.OwnSide or SkillTarget.Pet => SkillTarget.Caster,
        SkillTarget.Opponent => SkillTarget.Opponent,
        _ => throw new ArgumentOutOfRangeException(nameof(target), target, "沒有定義這個對象算自己還是對手"),
    };

    // 只放大作用在自己身上（含我方）的正值
    private static double Amplified(SkillTarget target, double value, double amplify) =>
        SelfOrOpponent(target) == SkillTarget.Caster && value > 0 ? value * amplify : value;

    // 有生效中的必定先手
    public bool ActsFirst => skills.Where(IsInEffect).Any(equipped => ActiveEffects(equipped).OfType<ActsFirstEffect>().Any());

    // 有生效中的不耗 SP 效果
    private bool FreeSkillPoints() => skills.Where(IsInEffect).Any(equipped => ActiveEffects(equipped).OfType<FreeSkillPointsEffect>().Any());

    // 這一招落在 afflicted 身上的持續傷害；第一次落在那個對象身上時建立
    private DamageOverTimeOnTarget DamageOverTimeOn(EquippedSkill equipped, CombatSide? afflicted)
    {
        if (!damageOverTime.TryGetValue(equipped, out var targets))
        {
            damageOverTime[equipped] = targets = [];
        }

        var found = targets.Find(target => target.Afflicted == afflicted);
        if (found is null)
        {
            found = new DamageOverTimeOnTarget(afflicted);
            targets.Add(found);
        }

        return found;
    }

    // 技能到期或重新發動：不疊層的命中後持續傷害跟著結束；疊層的照自己的回合數
    private void ClearTicks(EquippedSkill equipped)
    {
        foreach (var target in damageOverTime.GetValueOrDefault(equipped, []))
        {
            target.Ticks.Clear();
        }
    }

    // 移除這一招的第 index 份命中後持續傷害（各對象依建立順序、各自依施加順序接著編號）
    private void RemoveDamageOverTime(EquippedSkill equipped, int index)
    {
        foreach (var target in damageOverTime[equipped])
        {
            if (index < target.Ticks.Count)
            {
                target.Ticks.RemoveAt(index);
                return;
            }

            index -= target.Ticks.Count;
            if (target.Layered is not null)
            {
                // 解掉疊層的持續傷害：所有層與剩餘回合一起消失，之後再中從 0 層起算
                if (index == 0)
                {
                    (target.Layered, target.Layers) = (null, 0);
                    return;
                }

                index--;
            }
        }
    }

    // 一招落在一個對象身上的持續傷害
    private sealed class DamageOverTimeOnTarget(CombatSide? afflicted)
    {
        public CombatSide? Afflicted { get; } = afflicted;

        // 施加的不疊層持續傷害與從第幾回合起算
        public List<(DamageOverTimeEffect Effect, int Started, long Application)> Ticks { get; } = [];

        // 疊層的持續傷害：生效中的效果、層數與最後一次施加成功的回合；回合用完時 Layered 回到 null
        public DamageOverTimeEffect? Layered { get; set; }

        public int Layers { get; set; }

        // 一層的量（還沒捨入），施加成功時照當下的 SP 與能力定下；之後再發動但沒施加成功不改
        public double LayerAmount { get; set; }

        public int LayeredStarted { get; set; }

        public long LayeredApplication { get; set; }
    }

    private bool IsInEffect(EquippedSkill equipped) =>
        equipped.Skill.IsAlwaysOn || remainingRounds.ContainsKey(equipped);

    private void Recompute()
    {
        against.Clear();
        Current = Composed(facing: null);
    }

    // facing 為 null 時落在對手身上的效果全部算
    private BattleModifiers Composed(CombatSide? facing) =>
        skills.Where(IsInEffect).Aggregate(new BattleModifiers(), (modifiers, equipped) => ApplyComposed(modifiers, equipped, facing)) with
        {
            GuaranteedHit = guaranteedStrike?.Hit ?? false,
            GuaranteedCritical = guaranteedStrike?.Critical ?? false,
        };

    // 同一技能裡同一項能力的百分比相加後才乘進修正值；不同技能之間相乘；固定值與 scaling 一律相加
    // 正在生效的效果：常駐全部生效；持續中的照各自 rounds，發動時沒擲中機率的不算
    private IEnumerable<SkillEffect> ActiveEffects(EquippedSkill equipped) => ActiveEffects(equipped, facing: null);

    // facing 不為 null 時，落在對手身上、而且落在另一方的效果不算
    private IEnumerable<SkillEffect> ActiveEffects(EquippedSkill equipped, CombatSide? facing) => EffectsInForce(equipped, facing).Select(entry => entry.Effect);

    // 一個生效中的效果：還剩幾回合（含這一回合，null 是沒有期限）、是不是那一級本身的效果（不是觸發後才開始的）
    private readonly record struct EffectInForce(SkillEffect Effect, int? RemainingRounds, bool FromLevel, long Application, int? Stacks = null);

    // 從 started 那一回合起過了幾回合；落下時開始的還沒倒數，算 0
    private int Elapsed(int started) => Math.Max(0, round - started);

    private IEnumerable<EffectInForce> EffectsInForce(EquippedSkill equipped, CombatSide? facing)
    {
        var age = ages.GetValueOrDefault(equipped);
        var missed = missedEffects.GetValueOrDefault(equipped);
        var lifted = liftedEffects.GetValueOrDefault(equipped);
        var extended = extendedRounds.GetValueOrDefault(equipped);
        var attackDone = attacksDone.Contains(equipped);
        var activation = afflicted.GetValueOrDefault(equipped);
        bool Lands(SkillEffect effect, CombatSide? on) => facing is null || on is null || on == facing || !SkillPartRules.LandsOnOpponent(effect);
        var triggered = triggeredEffects.GetValueOrDefault(equipped, [])
            .Where(entry => round - entry.Started < Math.Max(1, entry.Effect.Rounds) && Lands(entry.Effect, entry.Afflicted))
            .Select(entry => new EffectInForce(entry.Effect, Math.Max(1, entry.Effect.Rounds) - Elapsed(entry.Started), false, entry.Application))
            .Concat(damageOverTime.GetValueOrDefault(equipped, []).SelectMany(target => target.Ticks
                .Where(entry => round - entry.Started < Math.Max(1, entry.Effect.Rounds) && Lands(entry.Effect, target.Afflicted))
                .Select(entry => new EffectInForce(entry.Effect, Math.Max(1, entry.Effect.Rounds) - Elapsed(entry.Started), false, entry.Application))));
        var application = activations.GetValueOrDefault(equipped);
        return equipped.Skill.LevelAt(equipped.Level).Effects
            .Select((effect, index) => (effect, index))
            .Where(entry => entry is var (effect, index) && effect.When is null && Lands(effect, activation) && HealthPointsAllow(effect) && (effect.OpeningRounds is not { } opening || round <= opening) && (effect.Trigger is null || (effect.Trigger == SkillEffectTrigger.Evaded && evaded)) && (equipped.Skill.IsAlwaysOn
                || (age < Math.Max(1, effect.Rounds) + (extended?.GetValueOrDefault(index) ?? 0) && missed?.Contains(index) != true && lifted?.Contains(index) != true && !(attackDone && SkillPartRules.ActsOnCaster(effect)))))
            .Select(entry => new EffectInForce(entry.effect, RemainingOf(entry.effect, entry.index), true, application))
            .Concat(triggered);

        int? RemainingOf(SkillEffect effect, int index) =>
            !equipped.Skill.IsAlwaysOn ? Math.Max(1, effect.Rounds) + (extended?.GetValueOrDefault(index) ?? 0) - Math.Max(0, age)
            : effect.OpeningRounds is { } opening ? opening - Math.Max(1, round) + 1 : null;
    }

    private bool HealthPointsAllow(SkillEffect effect) =>
        effect.WhileHitPointsBelow is not { } threshold || (long)healthPoints * 100 < (long)threshold * caster.MaxHealthPoints;

    // 生效中、對象是寵物的登場率點數合計（規格 pet-combat「The pet's entry is rolled once a round until it enters」）；寵物不在場時也算
    // 有持續中的寵物必定行動（規格 skill-effects「Keeping the pet active」）
    public bool KeepsPetActive() => skills.Where(IsInEffect).Any(equipped => ActiveEffects(equipped).OfType<PetAlwaysActsEffect>().Any());

    public double PetEntryRatePoints() =>
        changesPet ? skills.Where(IsInEffect).Sum(equipped => ActiveEffects(equipped).OfType<StatChangeEffect>()
            .Where(change => change is { Target: SkillTarget.Pet, Stat: SkillStat.EntryRate }).Sum(change => change.Amount ?? 0)) : 0;

    // 修正值算給誰：Own 是施放者自己（我方對自己就是對自己，對象是寵物的不算）；Companion 只套用對象是我方的能力增減，給夥伴用；
    // Pet 只套用對象是寵物的能力增減，給主角帶的寵物用
    private enum Composing { Own, Companion, Pet }

    private BattleModifiers ApplyComposed(BattleModifiers modifiers, EquippedSkill equipped, CombatSide? facing, Composing composing = Composing.Own)
    {
        var effects = ActiveEffects(equipped, facing).Where(effect => composing switch
        {
            Composing.Companion => effect is StatChangeEffect { Target: SkillTarget.OwnSide },
            Composing.Pet => effect is StatChangeEffect { Target: SkillTarget.Pet, Stat: not SkillStat.EntryRate },
            _ => effect is not StatChangeEffect { Target: SkillTarget.Pet },
        }).ToList();
        var amplify = composing == Composing.Pet ? 1 : AmplifyOf(equipped);
        var percents = new Dictionary<(SkillTarget, SkillStat), double>();
        var flats = new Dictionary<(SkillTarget, SkillStat), double>();
        var physicalReduction = 0.0;
        var magicReduction = 0.0;
        foreach (var effect in effects)
        {
            switch (effect)
            {
                case StatChangeEffect { Percent: { } percent } change:
                    var value = change.Stacking is null ? percent : percent * LayersOf(change);
                    percents[(SelfOrOpponent(change.Target), change.Stat)] = percents.GetValueOrDefault((SelfOrOpponent(change.Target), change.Stat)) + Amplified(change.Target, value, amplify);
                    break;
                case StatChangeEffect change:
                    flats[(SelfOrOpponent(change.Target), change.Stat)] = flats.GetValueOrDefault((SelfOrOpponent(change.Target), change.Stat))
                        + Amplified(change.Target, change.Amount ?? Scaled(change.Scaling!, equipped), amplify);
                    break;
                case BonusDamageEffect bonus:
                    var amount = Scaled(bonus.Scaling, equipped);
                    modifiers = bonus.AttackKind switch
                    {
                        SkillAttackKind.Physical => modifiers with { PhysicalBonusDamage = modifiers.PhysicalBonusDamage + amount },
                        SkillAttackKind.Magic => modifiers with { MagicBonusDamage = modifiers.MagicBonusDamage + amount },
                        _ => modifiers with { BonusDamage = modifiers.BonusDamage + amount },
                    };
                    break;
                case MultiHitEffect multiHit:
                    modifiers = modifiers with
                    {
                        PhysicalHits = multiHit.AttackKind == SkillAttackKind.Magic ? modifiers.PhysicalHits : Math.Max(modifiers.PhysicalHits, multiHit.Hits),
                        MagicHits = multiHit.AttackKind == SkillAttackKind.Physical ? modifiers.MagicHits : Math.Max(modifiers.MagicHits, multiHit.Hits),
                    };
                    break;
                case DamageReductionEffect reduction:
                    physicalReduction += reduction.AttackKind == SkillAttackKind.Magic ? 0 : reduction.Percent * amplify;
                    magicReduction += reduction.AttackKind == SkillAttackKind.Physical ? 0 : reduction.Percent * amplify;
                    break;
                case AttackElementEffect { Element: FixedElement element }:
                    modifiers = modifiers with { AttackElement = element.Element };
                    break;
                case DefenseElementEffect { Element: FixedElement element }:
                    modifiers = modifiers with { DefenseElement = element.Element };
                    break;
                // 隨機屬性：擲過之後用擲到的；還沒擲過時不給屬性
                case AttackElementEffect { Element: RandomElement } element when RolledElement(equipped, element) is { } rolledAttack:
                    modifiers = modifiers with { AttackElement = rolledAttack };
                    break;
                case DefenseElementEffect { Element: RandomElement } element when RolledElement(equipped, element) is { } rolledDefense:
                    modifiers = modifiers with { DefenseElement = rolledDefense };
                    break;
                case ElementAdvantageEffect advantage:
                    modifiers = modifiers with { ElementAdvantagePercent = modifiers.ElementAdvantagePercent + advantage.Percent };
                    break;
                case ArmorSubstitutionEffect substitution:
                    modifiers = substitution.DamageType switch
                    {
                        DamageType.Physical => modifiers with { PhysicalOnMagicArmor = true },
                        DamageType.Magic => modifiers with { MagicOnPhysicalArmor = true },
                        _ => throw new ArgumentOutOfRangeException(nameof(equipped), substitution.DamageType, "真實傷害沒有護甲可換"),
                    };
                    break;
                case DamageToSkillPointsEffect share:
                    modifiers = modifiers with { DamageToSkillPointsPercent = modifiers.DamageToSkillPointsPercent + share.Percent };
                    break;
                case DamageCapEffect cap:
                    modifiers = modifiers with { DamageCapPercent = Math.Min(modifiers.DamageCapPercent ?? double.MaxValue, cap.PercentOfMaximumHitPoints) };
                    break;
                case DamageOverTimeBoostEffect boost:
                    modifiers = modifiers with
                    {
                        DamageOverTimePercent = modifiers.DamageOverTimePercent + (boost.Percent ?? 0),
                        DamageOverTimeCritical = modifiers.DamageOverTimeCritical || boost.Critical,
                    };
                    break;
                case ArmorIgnoreEffect ignore:
                    var ignoreLayers = ignore.Stacking is null ? 1 : LayersOf(ignore);
                    modifiers = modifiers with { ArmorIgnorePercent = modifiers.ArmorIgnorePercent + ignore.Percent * ignoreLayers };
                    break;
            }
        }

        foreach (var ((target, stat), percent) in percents)
        {
            if (SkillPartRules.RatingTargetOf(stat) is { } ratingTarget)
            {
                modifiers = target == SkillTarget.Caster
                    ? modifiers with { RatingPercent = modifiers.RatingPercent.Add(ratingTarget, percent) }
                    : modifiers with { EnemyRatingPercent = modifiers.EnemyRatingPercent.Add(ratingTarget, percent) };
                continue;
            }

            // 對寵物的合計低於 −100 時這一份是 0
            var multiplier = composing == Composing.Pet ? Math.Max(0, 1 + percent / 100) : 1 + percent / 100;
            modifiers = (target, stat) switch
            {
                (SkillTarget.Caster, SkillStat.PhysicalDamage) => modifiers with { PhysicalDamage = modifiers.PhysicalDamage * multiplier },
                (SkillTarget.Caster, SkillStat.MagicDamage) => modifiers with { MagicDamage = modifiers.MagicDamage * multiplier },
                (SkillTarget.Caster, SkillStat.PhysicalArmor) => modifiers with { PhysicalArmor = modifiers.PhysicalArmor * multiplier },
                (SkillTarget.Caster, SkillStat.MagicArmor) => modifiers with { MagicArmor = modifiers.MagicArmor * multiplier },
                (SkillTarget.Opponent, SkillStat.PhysicalDamage) => modifiers with { EnemyPhysicalDamage = modifiers.EnemyPhysicalDamage * multiplier },
                (SkillTarget.Opponent, SkillStat.MagicDamage) => modifiers with { EnemyMagicDamage = modifiers.EnemyMagicDamage * multiplier },
                (SkillTarget.Opponent, SkillStat.PhysicalArmor) => modifiers with { EnemyPhysicalArmor = modifiers.EnemyPhysicalArmor * multiplier },
                (SkillTarget.Opponent, SkillStat.MagicArmor) => modifiers with { EnemyMagicArmor = modifiers.EnemyMagicArmor * multiplier },
                // 同一招合計低於 −100 時這一份是 0，不讓兩個負倍率相乘變正
                (SkillTarget.Caster, SkillStat.SkillActivationChance) => modifiers with { SkillActivationChance = modifiers.SkillActivationChance * Math.Max(0, multiplier) },
                (SkillTarget.Opponent, SkillStat.SkillActivationChance) => modifiers with { EnemySkillActivationChance = modifiers.EnemySkillActivationChance * Math.Max(0, multiplier) },
                _ => throw new ArgumentOutOfRangeException(nameof(equipped), (target, stat), "這項能力不能用百分比增減"),
            };
        }

        foreach (var ((target, stat), flat) in flats)
        {
            // 暴擊率、暴擊傷害可以有小數；其餘能力是整數
            var whole = BattleModifiers.Round(flat);
            if (SkillPartRules.RatingTargetOf(stat) is { } ratingTarget)
            {
                modifiers = target == SkillTarget.Caster
                    ? modifiers with { RatingAmount = modifiers.RatingAmount.Add(ratingTarget, whole) }
                    : modifiers with { EnemyRatingAmount = modifiers.EnemyRatingAmount.Add(ratingTarget, whole) };
                continue;
            }

            modifiers = (target, stat) switch
            {
                (SkillTarget.Caster, SkillStat.PhysicalDamage) => modifiers with { FlatPhysicalDamage = modifiers.FlatPhysicalDamage + whole },
                (SkillTarget.Caster, SkillStat.MagicDamage) => modifiers with { FlatMagicDamage = modifiers.FlatMagicDamage + whole },
                (SkillTarget.Caster, SkillStat.PhysicalArmor) => modifiers with { FlatPhysicalArmor = modifiers.FlatPhysicalArmor + whole },
                (SkillTarget.Caster, SkillStat.MagicArmor) => modifiers with { FlatMagicArmor = modifiers.FlatMagicArmor + whole },
                (SkillTarget.Caster, SkillStat.HitRate) => modifiers with { HitRate = modifiers.HitRate + whole },
                (SkillTarget.Caster, SkillStat.Evasion) => modifiers with { EnemyHitRate = modifiers.EnemyHitRate - whole },
                (SkillTarget.Caster, SkillStat.PhysicalCriticalChance) => modifiers with { CritChanceBonus = modifiers.CritChanceBonus + flat },
                (SkillTarget.Caster, SkillStat.MagicCriticalChance) => modifiers with { MagicCritChanceBonus = modifiers.MagicCritChanceBonus + flat },
                (SkillTarget.Caster, SkillStat.PhysicalCriticalDamage) => modifiers with { PhysicalCriticalDamageBonus = modifiers.PhysicalCriticalDamageBonus + flat },
                (SkillTarget.Caster, SkillStat.MagicCriticalDamage) => modifiers with { MagicCriticalDamageBonus = modifiers.MagicCriticalDamageBonus + flat },
                (SkillTarget.Caster, SkillStat.EscapeRate) => modifiers with { EscapeBonus = modifiers.EscapeBonus + whole },
                (SkillTarget.Opponent, SkillStat.PhysicalDamage) => modifiers with { EnemyFlatPhysicalDamage = modifiers.EnemyFlatPhysicalDamage + whole },
                (SkillTarget.Opponent, SkillStat.MagicDamage) => modifiers with { EnemyFlatMagicDamage = modifiers.EnemyFlatMagicDamage + whole },
                (SkillTarget.Opponent, SkillStat.PhysicalArmor) => modifiers with { EnemyFlatPhysicalArmor = modifiers.EnemyFlatPhysicalArmor + whole },
                (SkillTarget.Opponent, SkillStat.MagicArmor) => modifiers with { EnemyFlatMagicArmor = modifiers.EnemyFlatMagicArmor + whole },
                (SkillTarget.Opponent, SkillStat.HitRate) => modifiers with { EnemyHitRate = modifiers.EnemyHitRate + whole },
                (SkillTarget.Opponent, SkillStat.PhysicalCriticalDamage) => modifiers with { EnemyPhysicalCriticalDamageBonus = modifiers.EnemyPhysicalCriticalDamageBonus + flat },
                (SkillTarget.Opponent, SkillStat.MagicCriticalDamage) => modifiers with { EnemyMagicCriticalDamageBonus = modifiers.EnemyMagicCriticalDamageBonus + flat },
                _ => throw new ArgumentOutOfRangeException(nameof(equipped), (target, stat), "這項能力不能用固定值增減"),
            };
        }

        if (physicalReduction != 0)
        {
            modifiers = modifiers with { PhysicalTaken = modifiers.PhysicalTaken * (1 - physicalReduction / 100) };
        }

        return magicReduction == 0 ? modifiers : modifiers with { MagicTaken = modifiers.MagicTaken * (1 - magicReduction / 100) };
    }
}
