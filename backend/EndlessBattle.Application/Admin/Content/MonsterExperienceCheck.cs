namespace EndlessBattle.Application.Admin.Content;

// 經驗不可為負，規則與內容載入相同；存檔前就拒絕，不寫草稿
public sealed class MonsterExperienceCheck : IContentRecordCheck<MonsterRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(MonsterRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(record.Experience < 0 ? new ContentFieldError("experience", "經驗不可為負") : null);
}
