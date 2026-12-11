using System.Text.Json.Serialization;
using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Api.Endpoints;

// 前端用同一串事件同時驅動對戰舞台與戰報；AtSeconds 是相對於這批事件起點的秒數
[JsonPolymorphic(TypeDiscriminatorPropertyName = "type")]
[JsonDerivedType(typeof(EncounterEventResponse), "encounter")]
[JsonDerivedType(typeof(RoundEventResponse), "round")]
[JsonDerivedType(typeof(AttackEventResponse), "attack")]
[JsonDerivedType(typeof(SkillEventResponse), "skill")]
[JsonDerivedType(typeof(PotionEventResponse), "potion")]
[JsonDerivedType(typeof(DefeatEventResponse), "defeat")]
[JsonDerivedType(typeof(TimeoutEventResponse), "timeout")]
[JsonDerivedType(typeof(RewardEventResponse), "reward")]
[JsonDerivedType(typeof(LevelUpEventResponse), "levelUp")]
[JsonDerivedType(typeof(RestEventResponse), "rest")]
[JsonDerivedType(typeof(IntervalEventResponse), "interval")]
[JsonDerivedType(typeof(MissionProgressEventResponse), "mission")]
[JsonDerivedType(typeof(NpcEncounterEventResponse), "npc")]
[JsonDerivedType(typeof(PetGuardEventResponse), "petGuard")]
[JsonDerivedType(typeof(PetAttackEventResponse), "petAttack")]
[JsonDerivedType(typeof(CaptureEventResponse), "capture")]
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
            encounter.PetGuard),
        RoundEvent round => new RoundEventResponse(round.AtSeconds, round.Round),
        AttackEvent attack => new AttackEventResponse(
            attack.AtSeconds,
            attack.Attacker,
            attack.Parts.Select(part => new StrikePartResponse(part.Kind, part.DamageType, part.Hit, part.Critical, part.Resisted, part.Damage)).ToList(),
            attack.Damage,
            attack.ElementMultiplier,
            attack.TargetHealthPointsAfter,
            attack.Stunned),
        SkillEvent skill => new SkillEventResponse(
            skill.AtSeconds,
            skill.Caster,
            skill.SkillId,
            skill.SkillName,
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
            skill.TriggerKind),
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
        PetGuardEvent guard => new PetGuardEventResponse(guard.AtSeconds, guard.PetName, guard.Damage, guard.GuardAfter, guard.Retired),
        PetAttackEvent petAttack => new PetAttackEventResponse(
            petAttack.AtSeconds, petAttack.PetName, petAttack.Kind, petAttack.Hit, petAttack.Critical, petAttack.Damage, petAttack.TargetHealthPointsAfter),
        CaptureEvent capture => new CaptureEventResponse(
            capture.AtSeconds, capture.ItemName, capture.ItemBroken, capture.CapturedMonsterId, capture.CapturedMonsterName, capture.Remaining),
        EscapeEvent escape => new EscapeEventResponse(escape.AtSeconds),
        _ => throw new ArgumentOutOfRangeException(nameof(battleEvent), battleEvent.GetType().Name, "沒有對應的事件回應"),
    };
}

// PetName、PetMonsterId 只在帶寵物出戰時才有值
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
    int? PetGuard) : BattleEventResponse(AtSeconds);

public sealed record RoundEventResponse(double AtSeconds, int Round) : BattleEventResponse(AtSeconds);

// Parts 是這一下的各份（一份或兩份），Damage 是各份合計；全部沒中時 ElementMultiplier 為 1；Stunned 表示攻方暈眩、這次沒有出手（Parts 是空的）
public sealed record AttackEventResponse(
    double AtSeconds,
    CombatSide Attacker,
    IReadOnlyList<StrikePartResponse> Parts,
    int Damage,
    double ElementMultiplier,
    int TargetHealthPointsAfter,
    bool Stunned) : BattleEventResponse(AtSeconds);

// 一份的結果：Damage 是扣過護甲、魔法抵抗與減傷後的傷害，沒中時為 0；Resisted 表示魔法抵抗生效
// Kind 是判定面（命中與暴擊照哪一面），DamageType 是造成的類型（過哪一種防禦）
public sealed record StrikePartResponse(AttackKind Kind, DamageType DamageType, bool Hit, bool Critical, bool Resisted, int Damage);

// Heal、ManaPointsGain 是實際回復量；Damage 是對對手造成的傷害，OpponentHealthPointsAfter 沒有傷害時為 null；Lasting 表示持續傷害的結算；
// TrueDamage 表示 Damage 是真實傷害（持續傷害、削減目前 HP），不看護甲與減傷；
// Triggered 表示這筆是出手命中後或出手打完後觸發的效果結算，不是技能的發動；TriggerKind 是特別的觸發（追加出手），其他為 null
public sealed record SkillEventResponse(
    double AtSeconds,
    CombatSide Caster,
    string SkillId,
    string SkillName,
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
    SkillTriggerKind? TriggerKind) : BattleEventResponse(AtSeconds);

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

// Retired 表示代擋量用完、寵物退出這一場
public sealed record PetGuardEventResponse(double AtSeconds, string PetName, int Damage, int GuardAfter, bool Retired) : BattleEventResponse(AtSeconds);

public sealed record PetAttackEventResponse(
    double AtSeconds, string PetName, AttackKind Kind, bool Hit, bool Critical, int Damage, int TargetHealthPointsAfter) : BattleEventResponse(AtSeconds);

// CapturedMonsterId、CapturedMonsterName 為 null 表示沒捕到
public sealed record CaptureEventResponse(
    double AtSeconds, string ItemName, bool ItemBroken, string? CapturedMonsterId, string? CapturedMonsterName, int Remaining)
    : BattleEventResponse(AtSeconds);

public sealed record EscapeEventResponse(double AtSeconds) : BattleEventResponse(AtSeconds);
