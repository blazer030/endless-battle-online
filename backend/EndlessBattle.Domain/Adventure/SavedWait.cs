namespace EndlessBattle.Domain.Adventure;

// 存在角色上的等待：結算最後的間隔或住宿。欄位照資料庫原樣保存，可能是空的
public sealed record SavedWait(string? Kind, double? WaitSeconds, long? RestCost, bool? ExperiencePenalty, bool? Defeated)
{
    public static readonly SavedWait None = new(null, null, null, null, null);
}
