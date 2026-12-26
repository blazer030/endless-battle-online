using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

public class ContentRecordServiceTests
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 規格 content-draft「Reading an unreadable draft is refused, not a server error」：值轉不成紀錄、整份不是 JSON，
    // 清單與單筆都回報錯誤訊息，不丟例外
    [Theory]
    [InlineData("""{ "skills": [{ "id": "broken", "element": "Light" }] }""")]
    [InlineData("{")]
    public async Task 草稿讀不成紀錄時回報訊息(string skills)
    {
        using var directories = new AdminContentDirectories();
        var files = new FileContentDraftStore(directories.Official, directories.Draft);
        await files.WriteFilesAsync(new Dictionary<string, string> { ["skills.json"] = skills }, CancellationToken);
        var service = new ContentRecordService<SkillRecord>(new CodecContentRecordStore<SkillRecord>(files, new SkillCodec()), files, []);

        var list = await service.ListAsync(CancellationToken);
        var single = await service.FindAsync("broken", CancellationToken);

        Assert.Empty(list.Records);
        Assert.False(string.IsNullOrEmpty(list.Error));
        Assert.Equal((null, list.Error), (single.Record, single.Error));
    }

    // 草稿檢查也一樣：清單裡有 null 時回報無效與位置，不丟例外
    [Fact]
    public async Task 草稿檢查遇到清單裡的null時回報無效()
    {
        using var directories = new AdminContentDirectories();
        var files = new FileContentDraftStore(directories.Official, directories.Draft);
        await files.WriteFilesAsync(new Dictionary<string, string> { ["items.json"] = """{ "items": [null] }""" }, CancellationToken);

        var status = await files.CheckAsync(CancellationToken);

        Assert.Equal((true, false, "items.json 的清單裡不可有 null：.items[0]"), (status.Exists, status.Valid, status.Error));
    }

    // 規格 content-draft「Writing while the draft is unreadable is refused, not a server error」：三種寫入都回報草稿無效與訊息，不丟例外
    [Fact]
    public async Task 草稿讀不成紀錄時寫入回報草稿無效()
    {
        using var directories = new AdminContentDirectories();
        var files = new FileContentDraftStore(directories.Official, directories.Draft);
        var store = new CodecContentRecordStore<EncounterRecord>(files, new EncounterCodec());
        var record = (await store.ReadAsync(CancellationToken))[0];
        await files.WriteFilesAsync(new Dictionary<string, string> { ["encounters.json"] = """{ "encounters": [{ "placeId": "x" }] }""" }, CancellationToken);
        var service = new ContentRecordService<EncounterRecord>(store, files, []);

        var results = new[]
        {
            await service.UpdateAsync(record.Id, record, CancellationToken),
            await service.CreateAsync(record, CancellationToken),
            await service.DeleteAsync(record.Id, CancellationToken),
        };

        Assert.All(results, result =>
        {
            Assert.Equal(ContentWriteOutcome.InvalidDraft, result.Outcome);
            Assert.False(string.IsNullOrEmpty(result.DraftError));
        });
    }
}
