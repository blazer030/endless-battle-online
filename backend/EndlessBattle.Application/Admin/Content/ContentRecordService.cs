namespace EndlessBattle.Application.Admin.Content;

public enum ContentWriteOutcome
{
    Saved,
    NotFound,
    DuplicateId,
    Rejected,
    InvalidDraft,
}

// Draft 只在 Saved 時有值：寫入後的草稿檢查結果；Error 指出被拒絕的欄位；
// DraftError 只在 InvalidDraft 時有值：要讀的草稿（這一種，或存檔檢查要讀的另一種）讀不成紀錄的訊息
public sealed record ContentWriteResult(ContentWriteOutcome Outcome, DraftStatus? Draft = null, ContentFieldError? Error = null, string? DraftError = null);

// 讀取的結果；Error 有值代表草稿讀不成紀錄，是解析或載入的訊息
public sealed record ContentListResult<TRecord>(IReadOnlyList<TRecord> Records, string? Error = null);

// Record 與 Error 都是 null 代表沒有這筆紀錄
public sealed record ContentFindResult<TRecord>(TRecord? Record, string? Error = null)
    where TRecord : class;

// 草稿的檔案讀不成紀錄（手改壞的值、不是 JSON），訊息是解析或載入的錯誤
public sealed class UnreadableDraftException(string message, Exception innerException) : Exception(message, innerException);

// 內容紀錄的讀寫；有草稿時讀草稿，否則讀正式內容。寫入只寫草稿，沒有草稿時先建立
public interface IContentRecordStore<TRecord>
{
    // 讀不成紀錄時丟 UnreadableDraftException
    Task<IReadOnlyList<TRecord>> ReadAsync(CancellationToken cancellationToken);

    // 一種內容可能對應多個檔案；要嘛全部寫入，要嘛全部不變
    Task WriteAsync(IReadOnlyList<TRecord> records, CancellationToken cancellationToken);
}

// 寫入前的引用檢查：同一筆表單裡選的引用，沒有「之後才補上另一筆」的情況，所以不存在就直接拒絕；其他規則由載入程式回報
public interface IContentRecordCheck<in TRecord>
{
    Task<ContentFieldError?> FindErrorAsync(TRecord record, CancellationToken cancellationToken);
}

public sealed class ContentRecordService<TRecord>(
    IContentRecordStore<TRecord> store,
    IContentDraftStore drafts,
    IEnumerable<IContentRecordCheck<TRecord>> checks)
    where TRecord : class, IContentRecord
{
    public async Task<ContentListResult<TRecord>> ListAsync(CancellationToken cancellationToken)
    {
        try
        {
            return new(await store.ReadAsync(cancellationToken));
        }
        catch (UnreadableDraftException exception)
        {
            return new([], exception.Message);
        }
    }

    public async Task<ContentFindResult<TRecord>> FindAsync(string id, CancellationToken cancellationToken)
    {
        var list = await ListAsync(cancellationToken);
        return new(list.Records.FirstOrDefault(record => record.RecordId == id), list.Error);
    }

    public Task<ContentWriteResult> UpdateAsync(string id, TRecord record, CancellationToken cancellationToken) =>
        RefusingUnreadableDraftAsync(() => UpdateReadableAsync(id, record, cancellationToken));

    // 新紀錄加在最後；id 不得空白或與既有紀錄重複
    public Task<ContentWriteResult> CreateAsync(TRecord record, CancellationToken cancellationToken) =>
        RefusingUnreadableDraftAsync(() => CreateReadableAsync(record, cancellationToken));

    // 只有遇怪列開放刪除，由 endpoint 決定哪些種類能用
    public Task<ContentWriteResult> DeleteAsync(string id, CancellationToken cancellationToken) =>
        RefusingUnreadableDraftAsync(() => DeleteReadableAsync(id, cancellationToken));

    // 這一種內容或存檔檢查要讀的另一種讀不成紀錄時，都在寫檔之前就會丟，所以草稿不變
    private static async Task<ContentWriteResult> RefusingUnreadableDraftAsync(Func<Task<ContentWriteResult>> write)
    {
        try
        {
            return await write();
        }
        catch (UnreadableDraftException exception)
        {
            return new(ContentWriteOutcome.InvalidDraft, DraftError: exception.Message);
        }
    }

    private async Task<ContentWriteResult> UpdateReadableAsync(string id, TRecord record, CancellationToken cancellationToken)
    {
        if (record.RecordId != id)
        {
            return Rejected(new ContentFieldError("id", $"本體的 id {record.RecordId} 與路徑的 {id} 不同"));
        }

        var records = (await store.ReadAsync(cancellationToken)).ToList();
        var index = records.FindIndex(existing => existing.RecordId == id);
        if (index < 0)
        {
            return new(ContentWriteOutcome.NotFound);
        }

        if (await FindErrorAsync(record, cancellationToken) is { } error)
        {
            return Rejected(error);
        }

        records[index] = record;
        return await SaveAsync(records, cancellationToken);
    }

    private async Task<ContentWriteResult> CreateReadableAsync(TRecord record, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(record.RecordId))
        {
            return Rejected(new ContentFieldError("id", "id 不可空白"));
        }

        var records = (await store.ReadAsync(cancellationToken)).ToList();
        if (records.Any(existing => existing.RecordId == record.RecordId))
        {
            return new(ContentWriteOutcome.DuplicateId, Error: new ContentFieldError("id", $"id {record.RecordId} 已存在"));
        }

        if (await FindErrorAsync(record, cancellationToken) is { } error)
        {
            return Rejected(error);
        }

        records.Add(record);
        return await SaveAsync(records, cancellationToken);
    }

    private async Task<ContentWriteResult> DeleteReadableAsync(string id, CancellationToken cancellationToken)
    {
        var records = (await store.ReadAsync(cancellationToken)).ToList();
        if (records.RemoveAll(existing => existing.RecordId == id) == 0)
        {
            return new(ContentWriteOutcome.NotFound);
        }

        return await SaveAsync(records, cancellationToken);
    }

    private static ContentWriteResult Rejected(ContentFieldError error) => new(ContentWriteOutcome.Rejected, Error: error);

    private async Task<ContentFieldError?> FindErrorAsync(TRecord record, CancellationToken cancellationToken)
    {
        foreach (var check in checks)
        {
            if (await check.FindErrorAsync(record, cancellationToken) is { } error)
            {
                return error;
            }
        }

        return null;
    }

    private async Task<ContentWriteResult> SaveAsync(IReadOnlyList<TRecord> records, CancellationToken cancellationToken)
    {
        await store.WriteAsync(records, cancellationToken);
        return new(ContentWriteOutcome.Saved, await drafts.CheckAsync(cancellationToken));
    }
}
