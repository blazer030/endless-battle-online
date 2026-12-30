using System.Data;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace EndlessBattle.Infrastructure.Persistence;

// 所有 repository 共用同一個 scoped DbContext，交易開在它的連線上，裡面的 SaveChanges 與原生 SQL 都會加入。
// 已有交易（巢狀呼叫）就直接執行，由最外層提交或回滾。
// READ COMMITTED：不同角色的請求不會因間隙鎖互相卡住；同一角色的並行請求靠角色列的版本鎖排隊
public sealed class EfUnitOfWork(EndlessBattleDbContext context) : IUnitOfWork
{
    public async Task<T> RunAsync<T>(Func<CancellationToken, Task<T>> work, CancellationToken cancellationToken)
    {
        if (context.Database.CurrentTransaction is not null)
        {
            return await work(cancellationToken);
        }

        await using var transaction = await context.Database.BeginTransactionAsync(IsolationLevel.ReadCommitted, cancellationToken);
        try
        {
            var result = await work(cancellationToken);
            await transaction.CommitAsync(cancellationToken);
            return result;
        }
        catch (Exception exception)
        {
            await RollbackQuietlyAsync(transaction);
            if (MySqlErrors.IsDeadlockOrLockTimeout(exception))
            {
                throw new ConflictException("資料正被其他請求使用，請重試", [ErrorCodes.ConcurrentUpdate], exception);
            }

            throw;
        }
        finally
        {
            // 交易外別的請求可能改了同一列。留著追蹤中的實體，之後寫回跟它一樣的值時 EF 會當成沒變、不寫；
            // 回滾後則是跟資料庫不符。一律清掉，下一筆交易重新讀
            context.ChangeTracker.Clear();
        }
    }

    // 請求被取消也要回滾。回滾本身失敗（例如連線已斷）時吞掉，
    // 讓呼叫端看到原本的例外
    private async Task RollbackQuietlyAsync(IDbContextTransaction transaction)
    {
        try
        {
            await transaction.RollbackAsync(CancellationToken.None);
        }
        catch
        {
            // 連線斷掉時伺服器會自行回滾未提交的交易
        }
    }
}
