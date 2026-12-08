using EndlessBattle.Application.Balance;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Application.Admin;

// 草稿沒通過檢查時 Entries 是 null、DraftError 是載入錯誤
public sealed record JobAbilitiesResult(IReadOnlyList<JobAbilities>? Entries, string? DraftError = null);

// 職業能力對照取內容的方式比照平衡報告：有草稿時讀草稿（要先通過檢查），沒有時讀正式內容的檔案
public sealed class ContentJobAbilitiesService(IContentDraftStore store, JobAbilitiesService abilities)
{
    public async Task<JobAbilitiesResult> CompareAsync(BaseStats stats, CancellationToken cancellationToken)
    {
        var draft = await store.CheckAsync(cancellationToken);
        if (draft.Exists && !draft.Valid)
        {
            return new(null, draft.Error ?? "");
        }

        var content = draft.Exists ? await store.LoadDraftAsync(cancellationToken) : await store.LoadOfficialAsync(cancellationToken);
        return new(abilities.Compare(content.AllJobs, stats));
    }
}
