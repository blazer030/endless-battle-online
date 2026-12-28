namespace EndlessBattle.Domain.Battle;

// Winner 為 null 表示回合用完仍未分出勝負，或玩家逃跑（Escaped）；Player／Monster 帶著戰鬥結束時的 HP；Potions 是戰後剩下的藥水；
// DurationSeconds 是從遭遇到最後一個動作結束的秒數（含開場延遲）
public sealed record BattleOutcome(
    IReadOnlyList<BattleEvent> Events,
    CombatSide? Winner,
    int Rounds,
    int DamageDealtToMonster,
    CombatantState Player,
    CombatantState Monster,
    ChosenPotions Potions,
    bool Escaped = false,
    long MoneySpent = 0,
    double DurationSeconds = 0)
{
    // 每個事件之後雙方的樣子；只有要求記錄的戰鬥才有
    public BattleSnapshots? Snapshots { get; init; }
}
