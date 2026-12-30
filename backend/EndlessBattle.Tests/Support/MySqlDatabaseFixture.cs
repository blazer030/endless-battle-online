using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;
using MySql.Data.MySqlClient;
using Testcontainers.MySql;

[assembly: AssemblyFixture(typeof(MySqlDatabaseFixture))]

namespace EndlessBattle.Tests.Support;

// 整個測試組件共用一個 MySQL 容器；測試之間靠隨機的帳號與名稱互不干擾
public sealed class MySqlDatabaseFixture : IAsyncLifetime
{
    private const int Attempts = 2;
    private static readonly TimeSpan StartTimeout = TimeSpan.FromMinutes(3);

    private MySqlContainer? container;

    public string ConnectionString => container!.GetConnectionString();

    public async ValueTask InitializeAsync()
    {
        try
        {
            container = await ContainerStartup.StartWithRetryAsync(
                () => new MySqlBuilder("mysql:8.4")
                    .WithDatabase("endless_battle")
                    .WithUsername("ebo")
                    .WithPassword("ebo_test")
                    .WithLabel("ebo.tests", "true")
                    .Build(),
                (mySql, token) => mySql.StartAsync(token),
                mySql => mySql.DisposeAsync(),
                StartTimeout,
                Attempts);
        }
        catch (ContainerStartTimeoutException exception)
        {
            throw new TimeoutException(
                $"MySQL 測試容器在 {StartTimeout.TotalMinutes:0} 分鐘內沒有就緒（共 {Attempts} 次）；可先執行 scripts/clean-test-containers.sh",
                exception);
        }

        await MigrationRunner.ApplyAllAsync(ConnectionString, Path.Combine(BackendPaths.BackendDirectory, "db"));
    }

    // 同一個容器裡另開一個空的 schema，回傳它的連線字串。root 密碼與一般使用者相同；一般使用者沒有建立 schema 的權限
    public async Task<string> CreateEmptySchemaAsync()
    {
        var schema = $"own_{Guid.NewGuid():N}"[..32];
        var root = new MySqlConnectionStringBuilder(ConnectionString) { UserID = "root", Database = "" };
        await using var connection = new MySqlConnection(root.ConnectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await new MySqlCommand($"CREATE DATABASE {schema}", connection).ExecuteNonQueryAsync(TestContext.Current.CancellationToken);
        return new MySqlConnectionStringBuilder(root.ConnectionString) { Database = schema }.ConnectionString;
    }

    // 套好 migration 的獨立資料庫：會動到「所有角色」的測試用，才不會碰到同時在跑的其他測試
    public async Task<string> CreateOwnDatabaseAsync()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyAllAsync(connectionString, Path.Combine(BackendPaths.BackendDirectory, "db"));
        return connectionString;
    }

    public EndlessBattleDbContext CreateDbContext() =>
        new(new DbContextOptionsBuilder<EndlessBattleDbContext>().UseMySQL(ConnectionString).Options);

    public async ValueTask DisposeAsync()
    {
        if (container is not null) await container.DisposeAsync();
    }
}
