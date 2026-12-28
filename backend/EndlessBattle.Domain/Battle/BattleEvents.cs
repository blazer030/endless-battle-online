using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// AtSeconds 是相對於這批事件起點的秒數；API 的回應型別另外定義
public abstract record BattleEvent(double AtSeconds);

public sealed record EncounterEvent(
    double AtSeconds,
    string MonsterId,
    string MonsterName,
    int MonsterLevel,
    int MonsterHealthPoints,
    int MonsterMaxHealthPoints,
    int PlayerHealthPoints,
    int PlayerMaxHealthPoints,
    int PlayerManaPoints,
    int PlayerMaxManaPoints,
    string? PetName = null,
    string? PetMonsterId = null) : BattleEvent(AtSeconds)
{
    // 怪物與帶著的寵物的屬性（內容檔的定義），沒帶寵物時寵物的是 null；前端照它選普通攻擊的特效
    public int MonsterElement { get; init; }

    public int? PetElement { get; init; }

    // 帶著的寵物的等級、最大 HP 與是否在場（每場從場外開始，false）；沒帶寵物時都是 null
    public int? PetLevel { get; init; }

    public int? PetMaxHealthPoints { get; init; }

    public bool? PetOnField { get; init; }
}

public sealed record RoundEvent(double AtSeconds, int Round) : BattleEvent(AtSeconds)
{
    // 主角這一回合因為冷卻不能發動的技能，照欄位順序（規格 battle-turn-flow「Battle events report the player's skill cooldowns」）
    public IReadOnlyList<SkillCooldown> SkillCooldowns { get; init; } = [];

    // 冷卻逐一比對，不比清單的參照
    public bool Equals(RoundEvent? other) => other is not null && base.Equals(other) && Round == other.Round && SkillCooldowns.SequenceEqual(other.SkillCooldowns);

    public override int GetHashCode() => HashCode.Combine(base.GetHashCode(), Round, SkillCooldowns.Count);
}

// RemainingRounds 從這一回合算起（含這一回合）還有幾回合不能用；TotalRounds 是那一級的冷卻
public sealed record SkillCooldown(int Slot, string SkillId, int RemainingRounds, int TotalRounds);

// Parts 是這一下的各份（一份或兩份）；Damage 是各份合計；全部沒中時 ElementMultiplier 為 1；
// Stunned 表示攻方暈眩、這次沒有出手（Parts 是空的）
public sealed record AttackEvent(
    double AtSeconds,
    CombatSide Attacker,
    IReadOnlyList<StrikePart> Parts,
    int Damage,
    double ElementMultiplier,
    int TargetHealthPointsAfter,
    bool Stunned = false) : BattleEvent(AtSeconds)
{
    // 被打的一方（規格 pet-combat「Battle events report the pet」）；TargetHealthPointsAfter 是它的 HP
    public CombatSide Target { get; init; }

    // 被打的一方改扣的 SP（規格 skill-effects「Taking a share of damage from SP」）；Damage 與 Parts 是扣 HP 的那一份，沒有改扣時 0
    public int TargetManaPointsLoss { get; init; }

    // 這一下是哪一招技能打的（規格 game-api-contract「Attack events name the skill that struck」）：
    // 這次出手發動的攻擊技能，或延後、追加出這一下的技能；普通攻擊與暈眩時 null
    public string? SkillId { get; init; }

    // 這次出手吃到下一擊（規格 skill-effects「Strengthening the next hit」）；同一次出手的每一下都標
    public bool NextHit { get; init; }

    // 各份逐一比對，不比清單的參照
    public bool Equals(AttackEvent? other) =>
        other is not null
        && base.Equals(other)
        && Attacker == other.Attacker
        && Parts.SequenceEqual(other.Parts)
        && Damage == other.Damage
        && ElementMultiplier.Equals(other.ElementMultiplier)
        && Target == other.Target
        && TargetHealthPointsAfter == other.TargetHealthPointsAfter
        && TargetManaPointsLoss == other.TargetManaPointsLoss
        && SkillId == other.SkillId
        && NextHit == other.NextHit
        && Stunned == other.Stunned;

    public override int GetHashCode() => HashCode.Combine(base.GetHashCode(), Attacker, Target, Parts.Count, Damage, TargetHealthPointsAfter, HashCode.Combine(Stunned, SkillId));
}

// Role 是這個技能的角色（內容檔的 role），持續效果與觸發的事件也帶
// Heal、ManaPointsGain 是實際回復的 HP 與 MP，沒有回復時為 0
// Damage 是對對手造成的傷害（削減 HP、持續傷害），OpponentHealthPointsAfter 是對手剩下的 HP（沒有傷害時為 null）；OpponentManaPointsLoss 是削減對手的 MP；
// HealthPointsCost、ManaPointsCost、MoneyCost 是這次發動扣掉的消耗；Lasting 表示這是已發動技能的持續傷害結算，不是新的發動
// TrueDamage 表示 Damage 是真實傷害（持續傷害、削減目前 HP），不看護甲與減傷
public sealed record SkillEvent(
    double AtSeconds, CombatSide Caster, string SkillId, string SkillName, SkillRole Role, int Level, int ManaPointsAfter, int Heal, int Damage = 0, int? OpponentHealthPointsAfter = null,
    int HealthPointsCost = 0, int ManaPointsCost = 0, int MoneyCost = 0, int OpponentManaPointsLoss = 0, int ManaPointsGain = 0, bool Lasting = false, bool TrueDamage = false, bool Triggered = false,
    SkillTriggerKind? TriggerKind = null)
    : BattleEvent(AtSeconds)
{
    // 這次對哪一方做了事（傷害、削減 SP、封鎖、落在對手身上的持續效果，持續傷害的結算也算）；什麼都沒對對手做時 null。
    // OpponentHealthPointsAfter 是這一方的 HP
    public CombatSide? Opponent { get; init; }

    // 這次對 Opponent 掛上的封鎖回合數，沒有時 0
    public int SilenceRounds { get; init; }

    // 疊層的持續傷害結算時的層數；其他事件 null
    public int? Layers { get; init; }

    // 持續傷害的這一跳有沒有暴擊（規格 skill-effects「Strengthening damage over time」）
    public bool Critical { get; init; }

    // 主角新發動的技能所在的欄位與那一級的冷卻（沒有冷卻是 0）；持續結算、觸發的，以及寵物與怪物的都是 null
    public int? Slot { get; init; }

    public int? CooldownRounds { get; init; }

    // 主角的減冷卻效果這次減了哪些技能，照欄位順序；其他事件是空清單（規格 battle-turn-flow「Battle events report the player's skill cooldowns」）。
    // 兩個事件比相等時比的是清單的參照：有減冷卻的事件要逐筆比清單
    public IReadOnlyList<CooldownReduction> CooldownReductions { get; init; } = [];
}

// 一招被減掉的冷卻回合數（實際減掉的，至少 1）
public sealed record CooldownReduction(int Slot, string SkillId, int Rounds);

// 寵物這回合登場（登場的擲骰擲中）
public sealed record PetEnterEvent(double AtSeconds, string PetName, int HealthPoints, int MaxHealthPoints) : BattleEvent(AtSeconds);

// 寵物這回合不動：活力沒過（Stunned false），或延續到這回合的暈眩在寵物步驟暈住（Stunned true、不擲活力）
public sealed record PetIdleEvent(double AtSeconds, string PetName, bool Stunned) : BattleEvent(AtSeconds);

// 寵物的 HP 到 0、這一場退場；戰鬥的輸贏仍只看主角與怪物
public sealed record PetDefeatEvent(double AtSeconds, string PetName) : BattleEvent(AtSeconds);

// 觸發的技能事件是哪一種：普通攻擊命中後追加的出手、撐住致命的一下、把打中自己的一下反射回去、暴擊後斬殺、受傷後 HP 過低時的回復、
// 施放時的放大、延後的出手在回合開頭落下
public enum SkillTriggerKind { FollowUp, Endured, Reflected, Executed, Rescued, Amplified, Delayed, PetRevived }

// HealthPoints／ManaPoints 是實際回復量（已扣掉超過上限的部分）；Remaining 是喝完後的剩餘數量
public sealed record PotionEvent(double AtSeconds, string ItemId, string Name, int HealthPoints, int ManaPoints, int Remaining) : BattleEvent(AtSeconds);

public sealed record DefeatEvent(double AtSeconds, CombatSide Loser) : BattleEvent(AtSeconds);

// 玩家逃跑成功，這一場就此結束（WOG end_date「逃跑成功」）
public sealed record EscapeEvent(double AtSeconds) : BattleEvent(AtSeconds);

public sealed record TimeoutEvent(double AtSeconds, int Rounds, int DamageDealt) : BattleEvent(AtSeconds);

// Drops 依擲骰順序；Discarded 表示背包該分類已滿而被丟棄
public sealed record RewardEvent(double AtSeconds, long Experience, long Money, IReadOnlyList<DropResult>? Drops = null) : BattleEvent(AtSeconds)
{
    public IReadOnlyList<DropResult> Drops { get; init; } = Drops ?? [];
}

public sealed record DropResult(string ItemId, string Name, int Quantity, bool Discarded);

// MaxHealthPointsGrowth、MaxManaPointsGrowth：這一級加到基礎 HP、SP 上限的量
// Proficiency：這一級實際加到現職的熟練度（乘過 JobExperience 倍率、封頂後；練滿時是 0）；ProficiencyLevelBefore／After 是加上前後的熟練度等級；
// MasterySkillName 只在這一級把職業練滿、而且職業有奧義時有值
public sealed record LevelUpEvent(
    double AtSeconds,
    int NewLevel,
    BaseStats Growth,
    int MaxHealthPointsGrowth,
    int MaxManaPointsGrowth,
    long Proficiency,
    string JobName,
    int ProficiencyLevelBefore,
    int ProficiencyLevelAfter,
    string? MasterySkillName) : BattleEvent(AtSeconds);

public sealed record RestEvent(double AtSeconds, long Cost, bool ExperiencePenalty, double WaitSeconds, bool Defeated) : BattleEvent(AtSeconds);

// 等下一場的間隔：戰鬥結束或 NPC 遭遇的時刻開始，等 WaitSeconds 才有下一個遭遇；接著住宿時沒有這個事件
public sealed record IntervalEvent(double AtSeconds, double WaitSeconds) : BattleEvent(AtSeconds);

// 遇到 NPC：不戰鬥、沒有報酬；任務目標未滿時，後面緊接 MissionProgressEvent。Message 是原版訊息，可以沒有
public sealed record NpcEncounterEvent(double AtSeconds, string MonsterId, string Name, string? Message) : BattleEvent(AtSeconds);

// 擊殺任務目標後的新進度；緊接在同一場的 RewardEvent 之後。RequiresDelivery：擊殺滿了仍要交付才能回報；Completed：所有擊殺目標都滿了；SkillTooLow：擊殺滿了也要技能等級夠才能回報
public sealed record MissionProgressEvent(
    double AtSeconds,
    string MissionId,
    string Title,
    string MonsterId,
    string MonsterName,
    int Progress,
    int Required,
    bool RequiresDelivery,
    bool Completed,
    bool SkillTooLow) : BattleEvent(AtSeconds);
