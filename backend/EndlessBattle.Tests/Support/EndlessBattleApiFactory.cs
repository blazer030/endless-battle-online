using System.Globalization;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace EndlessBattle.Tests.Support;

// 每個測試建立自己的 API 主機：共用 MySQL 容器，但時鐘與亂數各自獨立
public sealed class EndlessBattleApiFactory(MySqlDatabaseFixture database) : WebApplicationFactory<Program>
{
    public FakeClock Clock { get; } = new(new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero));

    public IRandomSourceFactory Random { get; init; } = new FixedSeedRandomFactory(42);

    // 換掉測試內容（例如 EditedTestContent.Load 改過的）；null 用 TestContent
    public IGameContent? Content { get; init; }

    // 換掉結算紀錄；null 用正式的
    public ISettlementLog? SettlementLog { get; init; }

    // 換掉背景排程的計時器；null 用正式的
    public TimeProvider? Timers { get; init; }

    // 排程結算的間隔秒數；null 表示關掉排程
    public double? IdleSettlementSeconds { get; init; }

    // 換成自己的資料庫（MySqlDatabaseFixture.CreateOwnDatabaseAsync）；null 用共用的
    public string? ConnectionString { get; init; }

    // 在角色的寫入之前插進別的請求；null 不攔
    public WriteInterruptions? CharacterWrites { get; init; }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.UseSetting("ConnectionStrings:EndlessBattle", ConnectionString ?? database.ConnectionString);
        builder.UseSetting("Content:Directory", Path.Combine(AppContext.BaseDirectory, "TestContent"));
        builder.UseSetting("Jwt:SigningKey", "test-only-signing-key-0123456789abcdef0123");
        builder.UseSetting("Adventure:IdleSettlement:Enabled", IdleSettlementSeconds is null ? "false" : "true");
        if (IdleSettlementSeconds is { } seconds)
        {
            builder.UseSetting("Adventure:IdleSettlement:IntervalSeconds", seconds.ToString(CultureInfo.InvariantCulture));
        }

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IClock>();
            services.AddSingleton<IClock>(Clock);
            services.RemoveAll<IRandomSourceFactory>();
            services.AddSingleton(Random);
            if (Timers is not null)
            {
                services.RemoveAll<TimeProvider>();
                services.AddSingleton(Timers);
            }

            if (SettlementLog is not null)
            {
                services.RemoveAll<ISettlementLog>();
                services.AddSingleton(SettlementLog);
            }

            if (CharacterWrites is not null)
            {
                services.AddScoped<ICharacterRepository>(provider =>
                    new InterruptedCharacterRepository(ActivatorUtilities.CreateInstance<CharacterRepository>(provider), CharacterWrites));
            }

            if (Content is not null)
            {
                services.RemoveAll<IGameContent>();
                services.AddSingleton(Content);
            }
        });
    }
}
