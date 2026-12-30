using EndlessBattle.Domain.Adventure;

namespace EndlessBattle.Application.Adventure;

// 還沒交付的離開期間報告，每個角色最多一份。寫入都要在角色以版本鎖寫入之後、同一個交易裡
public interface IAwayReportRepository
{
    Task<AwayReport?> FindAsync(long characterId, CancellationToken cancellationToken);

    // 有就整份換掉，沒有就新增
    Task SaveAsync(long characterId, AwayReport report, CancellationToken cancellationToken);

    // 沒有時什麼都不做
    Task RemoveAsync(long characterId, CancellationToken cancellationToken);
}
