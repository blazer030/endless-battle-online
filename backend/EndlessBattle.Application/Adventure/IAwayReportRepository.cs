using EndlessBattle.Domain.Adventure;

namespace EndlessBattle.Application.Adventure;

// 還沒交付的離開期間報告，每個角色最多一份。寫入都要在角色以版本鎖寫入之後、同一個交易裡
public interface IAwayReportRepository
{
    Task<AwayReport?> FindAsync(long characterId, CancellationToken cancellationToken);

    // 有就整份換掉，沒有就新增
    Task SaveAsync(long characterId, AwayReport report, CancellationToken cancellationToken);

    // 讀出來並清掉，沒有時 null。同時有兩個請求要交付時只有一個拿得到
    Task<AwayReport?> TakeAsync(long characterId, CancellationToken cancellationToken);
}
