using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Adventure;

// 存在角色上的等待：結算最後的間隔或住宿，只留畫牌子需要的資料。欄位照資料庫原樣保存，可能是空的
public sealed record SavedWait(string? Kind, double? WaitSeconds, long? RestCost, bool? ExperiencePenalty, bool? Defeated)
{
    private const string IntervalKind = "interval";
    private const string RestKind = "rest";

    public static readonly SavedWait None = new(null, null, null, null, null);

    public bool IsRest => Kind == RestKind;

    // 活著、不收費的住宿
    public static SavedWait FreeRest(double waitSeconds) => new(RestKind, waitSeconds, 0, false, false);

    public static SavedWait From(BattleEvent? wait) => wait switch
    {
        IntervalEvent interval => new SavedWait(IntervalKind, interval.WaitSeconds, null, null, null),
        RestEvent rest => new SavedWait(RestKind, rest.WaitSeconds, rest.Cost, rest.ExperiencePenalty, rest.Defeated),
        _ => None,
    };

    // 還原成事件，時刻一律 0；空的、不認得的種類或缺欄位時當成沒有
    public BattleEvent? ToEvent() => this switch
    {
        { Kind: IntervalKind, WaitSeconds: { } seconds } => new IntervalEvent(0, seconds),
        { Kind: RestKind, WaitSeconds: { } seconds, RestCost: { } cost, ExperiencePenalty: { } penalty, Defeated: { } defeated } =>
            new RestEvent(0, cost, penalty, seconds, defeated),
        _ => null,
    };
}
