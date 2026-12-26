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
}
