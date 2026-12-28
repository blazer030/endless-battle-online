using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Domain.Battle;

// 一場戰鬥裡雙方的快照（規格 battle-simulation「A simulation reports both sides after every event」）：
// Entry 是第一個事件之前，AfterEvents 和戰鬥的事件一一對應，每一份是那個事件之後、下一個事件之前的樣子
public sealed record BattleSnapshots(BattleSnapshot Entry, IReadOnlyList<BattleSnapshot> AfterEvents);

public sealed record BattleSnapshot(SideSnapshot Player, SideSnapshot Monster);

public sealed record SideSnapshot(
    int HealthPoints, int MaxHealthPoints, int ManaPoints, int MaxManaPoints, int DefenceElement, CombatantRatings Ratings, IReadOnlyList<BattleStatus> Statuses);

// 一方這一刻的十六個戰鬥數值，含雙方生效中的技能；傷害是上限，不打那一種時是 null。
// 直接加減機率百分點的效果不在裡面，只看狀態
public sealed record CombatantRatings(
    int? PhysicalDamage,
    int? MagicDamage,
    int PhysicalArmor,
    int MagicArmor,
    int PhysicalCritical,
    int MagicCritical,
    int PhysicalCriticalResistance,
    int MagicCriticalResistance,
    double PhysicalCriticalDamage,
    double MagicCriticalDamage,
    int Hit,
    int Evasion,
    int MagicResistance,
    int StatusResistance,
    int ArmorPenetration,
    int Stability);

// Debuff 是對手的技能上在這一方身上的；Buff 是自己（主角還有寵物給的）有期限的效果與下一擊；Permanent 是自己（與寵物給的）常駐技能
public enum BattleStatusKind { Debuff, Buff, Permanent }

// 一招在一方身上的狀態。RemainingRounds 含這一回合；常駐、下一擊與對手常駐技能造成的沒有期限，是 null。
// Effects 是這一刻在這一方身上生效的效果，常駐技能是那一級的全部。Added：這個事件剛上的或重新上的
public sealed record BattleStatus(
    EquippedSkill Skill, BattleStatusKind Kind, int? RemainingRounds, bool UntilNextHit, int? Stacks, IReadOnlyList<SkillEffect> Effects, bool Added);
