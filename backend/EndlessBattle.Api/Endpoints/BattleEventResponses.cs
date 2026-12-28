using System.Text.Json.Serialization;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Api.Endpoints;

// 前端用同一串事件同時驅動對戰舞台與戰報；AtSeconds 是相對於這批事件起點的秒數
[JsonPolymorphic(TypeDiscriminatorPropertyName = "type")]
[JsonDerivedType(typeof(EncounterEventResponse), "encounter")]
[JsonDerivedType(typeof(RoundEventResponse), "round")]
[JsonDerivedType(typeof(AttackEventResponse), "attack")]
[JsonDerivedType(typeof(SkillEventResponse), "skill")]
[JsonDerivedType(typeof(PetEnterEventResponse), "petEnter")]
[JsonDerivedType(typeof(PetIdleEventResponse), "petIdle")]
[JsonDerivedType(typeof(PetDefeatEventResponse), "petDefeat")]
[JsonDerivedType(typeof(PotionEventResponse), "potion")]
[JsonDerivedType(typeof(DefeatEventResponse), "defeat")]
[JsonDerivedType(typeof(TimeoutEventResponse), "timeout")]
[JsonDerivedType(typeof(RewardEventResponse), "reward")]
[JsonDerivedType(typeof(LevelUpEventResponse), "levelUp")]
[JsonDerivedType(typeof(RestEventResponse), "rest")]
[JsonDerivedType(typeof(IntervalEventResponse), "interval")]
[JsonDerivedType(typeof(MissionProgressEventResponse), "mission")]
[JsonDerivedType(typeof(NpcEncounterEventResponse), "npc")]
[JsonDerivedType(typeof(EscapeEventResponse), "escape")]
public abstract record BattleEventResponse(double AtSeconds)
{
    public static BattleEventResponse From(BattleEvent battleEvent) => battleEvent switch
    {
        EncounterEvent encounter => new EncounterEventResponse(
            encounter.AtSeconds,
            encounter.MonsterId,
            encounter.MonsterName,
            encounter.MonsterLevel,
            encounter.MonsterHealthPoints,
            encounter.MonsterMaxHealthPoints,
            encounter.PlayerHealthPoints,
            encounter.PlayerMaxHealthPoints,
            encounter.PlayerManaPoints,
            encounter.PlayerMaxManaPoints,
            encounter.PetName,
            encounter.PetMonsterId,
            encounter.PetLevel,
            encounter.PetMaxHealthPoints,
            encounter.PetOnField,
            encounter.MonsterElement,
            encounter.PetElement),
        RoundEvent round => new RoundEventResponse(
            round.AtSeconds,
            round.Round,
            round.SkillCooldowns.Select(cooldown => new SkillCooldownResponse(cooldown.Slot, cooldown.SkillId, cooldown.RemainingRounds, cooldown.TotalRounds)).ToList()),
        AttackEvent attack => new AttackEventResponse(
            attack.AtSeconds,
            attack.Attacker,
            attack.Target,
            attack.Parts.Select(part => new StrikePartResponse(part.Kind, part.DamageType, part.Hit, part.Critical, part.Resisted, part.Damage, part.TrueDamage)).ToList(),
            attack.Damage,
            attack.ElementMultiplier,
            attack.TargetHealthPointsAfter,
            attack.TargetManaPointsLoss,
            attack.Stunned,
            attack.SkillId,
            attack.NextHit),
        SkillEvent skill => new SkillEventResponse(
            skill.AtSeconds,
            skill.Caster,
            skill.SkillId,
            skill.SkillName,
            skill.Role,
            skill.Level,
            skill.ManaPointsAfter,
            skill.Heal,
            skill.Damage,
            skill.OpponentHealthPointsAfter,
            skill.HealthPointsCost,
            skill.ManaPointsCost,
            skill.MoneyCost,
            skill.OpponentManaPointsLoss,
            skill.ManaPointsGain,
            skill.Lasting,
            skill.TrueDamage,
            skill.Triggered,
            skill.TriggerKind,
            skill.Opponent,
            skill.SilenceRounds,
            skill.Critical,
            skill.Layers,
            skill.Slot,
            skill.CooldownRounds,
            skill.CooldownReductions.Select(reduction => new CooldownReductionResponse(reduction.Slot, reduction.SkillId, reduction.Rounds)).ToList()),
        PetEnterEvent enter => new PetEnterEventResponse(enter.AtSeconds, enter.PetName, enter.HealthPoints, enter.MaxHealthPoints),
        PetIdleEvent idle => new PetIdleEventResponse(idle.AtSeconds, idle.PetName, idle.Stunned),
        PetDefeatEvent defeat => new PetDefeatEventResponse(defeat.AtSeconds, defeat.PetName),
        PotionEvent potion => new PotionEventResponse(potion.AtSeconds, potion.ItemId, potion.Name, potion.HealthPoints, potion.ManaPoints, potion.Remaining),
        DefeatEvent defeat => new DefeatEventResponse(defeat.AtSeconds, defeat.Loser),
        TimeoutEvent timeout => new TimeoutEventResponse(timeout.AtSeconds, timeout.Rounds, timeout.DamageDealt),
        RewardEvent reward => new RewardEventResponse(
            reward.AtSeconds,
            reward.Experience,
            reward.Money,
            reward.Drops.Select(drop => new DropResponse(drop.ItemId, drop.Name, drop.Quantity, drop.Discarded)).ToList()),
        LevelUpEvent levelUp => new LevelUpEventResponse(
            levelUp.AtSeconds,
            levelUp.NewLevel,
            new BaseStatsResponse(
                levelUp.Growth.Strength,
                levelUp.Growth.Intelligence,
                levelUp.Growth.Agility,
                levelUp.Growth.Spirit),
            levelUp.MaxHealthPointsGrowth,
            levelUp.MaxManaPointsGrowth,
            levelUp.Proficiency,
            levelUp.JobName,
            levelUp.ProficiencyLevelBefore,
            levelUp.ProficiencyLevelAfter,
            levelUp.MasterySkillName),
        RestEvent rest => new RestEventResponse(rest.AtSeconds, rest.Cost, rest.ExperiencePenalty, rest.WaitSeconds, rest.Defeated),
        IntervalEvent interval => new IntervalEventResponse(interval.AtSeconds, interval.WaitSeconds),
        MissionProgressEvent mission => new MissionProgressEventResponse(
            mission.AtSeconds,
            mission.MissionId,
            mission.Title,
            mission.MonsterId,
            mission.MonsterName,
            mission.Progress,
            mission.Required,
            mission.RequiresDelivery,
            mission.Completed,
            mission.SkillTooLow),
        NpcEncounterEvent npc => new NpcEncounterEventResponse(npc.AtSeconds, npc.MonsterId, npc.Name, npc.Message),
        EscapeEvent escape => new EscapeEventResponse(escape.AtSeconds),
        _ => throw new ArgumentOutOfRangeException(nameof(battleEvent), battleEvent.GetType().Name, "沒有對應的事件回應"),
    };
}

// 寵物的六欄只在帶寵物出戰時才有值；寵物每場從場外開始，PetOnField 是 false。MonsterElement、PetElement 是內容檔的屬性編號
public sealed record EncounterEventResponse(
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
    string? PetName,
    string? PetMonsterId,
    int? PetLevel,
    int? PetMaxHealthPoints,
    bool? PetOnField,
    int MonsterElement,
    int? PetElement) : BattleEventResponse(AtSeconds);

// SkillCooldowns 是主角這一回合因為冷卻不能發動的技能，照欄位順序；沒有時是空清單
public sealed record RoundEventResponse(double AtSeconds, int Round, IReadOnlyList<SkillCooldownResponse> SkillCooldowns) : BattleEventResponse(AtSeconds);

// RemainingRounds 含這一回合；TotalRounds 是那一級的冷卻
public sealed record SkillCooldownResponse(int Slot, string SkillId, int RemainingRounds, int TotalRounds);

// Parts 是這一下的各份（一份或兩份），Damage 是各份合計；全部沒中時 ElementMultiplier 為 1；Stunned 表示攻方暈眩、這次沒有出手（Parts 是空的）
// TargetHealthPointsAfter 是被打的一方（Target）的 HP；TargetManaPointsLoss 是它這一下改扣的 SP（Damage 與 Parts 是扣 HP 的那一份），沒有時 0
public sealed record AttackEventResponse(
    double AtSeconds,
    CombatSide Attacker,
    CombatSide Target,
    IReadOnlyList<StrikePartResponse> Parts,
    int Damage,
    double ElementMultiplier,
    int TargetHealthPointsAfter,
    int TargetManaPointsLoss,
    bool Stunned,
    // 打出這一下的技能；普通攻擊與暈眩時 null
    string? SkillId,
    // 這次出手吃到下一擊
    bool NextHit) : BattleEventResponse(AtSeconds);

// 一份的結果：Damage 是扣過護甲、魔法抵抗與減傷後的傷害，沒中時為 0；Resisted 表示魔法抵抗生效
// Kind 是判定面（命中與暴擊照哪一面），DamageType 是造成的類型（過哪一種防禦）；TrueDamage 是 Damage 裡不過護甲的真實傷害，沒有時 0
public sealed record StrikePartResponse(AttackKind Kind, DamageType DamageType, bool Hit, bool Critical, bool Resisted, int Damage, int TrueDamage);

// Heal、ManaPointsGain 是實際回復量；Damage 是對對手造成的傷害，OpponentHealthPointsAfter 沒有傷害時為 null；Lasting 表示持續傷害的結算；
// TrueDamage 表示 Damage 是真實傷害（持續傷害、削減目前 HP），不看護甲與減傷；
// Triggered 表示這筆是出手命中後或出手打完後觸發的效果結算，不是技能的發動；TriggerKind 是特別的觸發（追加出手），其他為 null；
// Opponent 是這次被做了事的一方（OpponentHealthPointsAfter 是它的 HP），什麼都沒對對手做時 null；SilenceRounds 是對它掛上的封鎖回合數；
// ManaPointsAfter、Heal 是施放者的
public sealed record SkillEventResponse(
    double AtSeconds,
    CombatSide Caster,
    string SkillId,
    string SkillName,
    // 內容檔的 role：舞台用來選施放的動作
    SkillRole Role,
    int Level,
    int ManaPointsAfter,
    int Heal,
    int Damage,
    int? OpponentHealthPointsAfter,
    int HealthPointsCost,
    int ManaPointsCost,
    int MoneyCost,
    int OpponentManaPointsLoss,
    int ManaPointsGain,
    bool Lasting,
    bool TrueDamage,
    bool Triggered,
    SkillTriggerKind? TriggerKind,
    CombatSide? Opponent,
    int SilenceRounds,
    // 持續傷害的這一跳有沒有暴擊；其他事件 false
    bool Critical,
    // 疊層持續傷害的這一跳是當下的層數；其他事件 null
    int? Layers,
    // 主角新發動的技能所在的欄位與那一級的冷卻（沒有冷卻是 0）；其他事件 null
    int? Slot,
    int? CooldownRounds,
    // 主角的減冷卻效果這次減了哪些技能，照欄位順序；其他事件是空清單
    IReadOnlyList<CooldownReductionResponse> CooldownReductions) : BattleEventResponse(AtSeconds);

// Rounds 是實際減掉的回合數
public sealed record CooldownReductionResponse(int Slot, string SkillId, int Rounds);

// 寵物登場（登場的擲骰擲中）
public sealed record PetEnterEventResponse(double AtSeconds, string PetName, int HealthPoints, int MaxHealthPoints) : BattleEventResponse(AtSeconds);

// 寵物這回合不動：活力沒過（Stunned false），或延續的暈眩在寵物步驟暈住（Stunned true）
public sealed record PetIdleEventResponse(double AtSeconds, string PetName, bool Stunned) : BattleEventResponse(AtSeconds);

// 寵物的 HP 到 0、這一場退場；戰鬥的輸贏仍只看主角與怪物
public sealed record PetDefeatEventResponse(double AtSeconds, string PetName) : BattleEventResponse(AtSeconds);

// HealthPoints／ManaPoints 是實際回復量；Remaining 是喝完後的剩餘數量
public sealed record PotionEventResponse(double AtSeconds, string ItemId, string Name, int HealthPoints, int ManaPoints, int Remaining) : BattleEventResponse(AtSeconds);

public sealed record DefeatEventResponse(double AtSeconds, CombatSide Loser) : BattleEventResponse(AtSeconds);

public sealed record TimeoutEventResponse(double AtSeconds, int Rounds, int DamageDealt) : BattleEventResponse(AtSeconds);

// Drops 依擲骰順序；Discarded 表示背包該分類已滿而被丟棄
public sealed record RewardEventResponse(double AtSeconds, long Experience, long Money, IReadOnlyList<DropResponse> Drops)
    : BattleEventResponse(AtSeconds);

public sealed record DropResponse(string ItemId, string Name, int Quantity, bool Discarded);

// Proficiency：這一級加到現職的熟練度（乘過倍率、封頂後）；MasterySkillName 只在這一級把職業練滿、而且職業有奧義時有值
public sealed record LevelUpEventResponse(
    double AtSeconds,
    int NewLevel,
    BaseStatsResponse Growth,
    int MaxHealthPointsGrowth,
    int MaxManaPointsGrowth,
    long Proficiency,
    string JobName,
    int ProficiencyLevelBefore,
    int ProficiencyLevelAfter,
    string? MasterySkillName)
    : BattleEventResponse(AtSeconds);

public sealed record RestEventResponse(double AtSeconds, long Cost, bool ExperiencePenalty, double WaitSeconds, bool Defeated) : BattleEventResponse(AtSeconds);

public sealed record IntervalEventResponse(double AtSeconds, double WaitSeconds) : BattleEventResponse(AtSeconds);

// RequiresDelivery：擊殺滿了仍要交付；Completed：擊殺目標都滿了；SkillTooLow：技能等級不夠還不能回報
public sealed record MissionProgressEventResponse(
    double AtSeconds,
    string MissionId,
    string Title,
    string MonsterId,
    string MonsterName,
    int Progress,
    int Required,
    bool RequiresDelivery,
    bool Completed,
    bool SkillTooLow) : BattleEventResponse(AtSeconds);

public sealed record NpcEncounterEventResponse(double AtSeconds, string MonsterId, string Name, string? Message) : BattleEventResponse(AtSeconds);

public sealed record EscapeEventResponse(double AtSeconds) : BattleEventResponse(AtSeconds);
