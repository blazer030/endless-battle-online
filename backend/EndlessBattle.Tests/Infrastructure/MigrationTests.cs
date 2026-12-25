using EndlessBattle.Tests.Support;
using MySql.Data.MySqlClient;

namespace EndlessBattle.Tests.Infrastructure;

// 共用容器上另開一個空的 schema，從 V5 的形狀開始遷移，不影響其他測試的資料庫
public class MigrationTests(MySqlDatabaseFixture database)
{
    private const long VersionBeforePlace = 5;
    private const long VersionBeforeKillProgress = 18;
    private const long VersionBeforeBagExpansions = 21;
    private const long VersionBeforeTickets = 22;
    private const long VersionBeforeRoundGrowth = 33;
    private const long VersionBeforeCaptureRemoval = 35;
    private const long VersionBeforePetAbilityModel = 37;
    private const long VersionBeforeUnusedMaterials = 43;

    private static string DatabaseDirectory => Path.Combine(BackendPaths.BackendDirectory, "db");

    [Fact]
    public async Task Migration_BackfillsPlaceForExistingCharacters()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforePlace);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (account_id, name, current_stage_id, last_settled_at, created_at)
            VALUES (1, '老角色', 'frost-peak-1', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforePlace);

        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new MySqlCommand(
            "SELECT current_place_id, current_sub_place, current_stage_id FROM characters WHERE name = '老角色'", connection);
        await using var reader = await command.ExecuteReaderAsync(TestContext.Current.CancellationToken);
        Assert.True(await reader.ReadAsync(TestContext.Current.CancellationToken));
        Assert.Equal(1, reader.GetInt32(0));
        Assert.Equal(1, reader.GetInt32(1));
        Assert.Equal("frost-peak-1", reader.GetString(2));
    }

    [Fact]
    public async Task Migration_KeepsExistingProgress()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeKillProgress);
        await ExecuteAsync(connectionString, """
            SET FOREIGN_KEY_CHECKS = 0;
            INSERT INTO character_missions (character_id, mission_id, state, progress, accepted_at)
            VALUES (1, 'mission-1', 'Active', 2, UTC_TIMESTAMP(6));
            SET FOREIGN_KEY_CHECKS = 1;
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeKillProgress);

        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new MySqlCommand("SELECT kill_progress FROM character_missions WHERE mission_id = 'mission-1'", connection);
        Assert.Equal("[2]", await command.ExecuteScalarAsync(TestContext.Current.CancellationToken));
    }

    // 舊的背包擴充只給道具與魔石：bag_bonus 4 轉成這兩類各 4，沒擴過的角色是空物件
    [Fact]
    public async Task BagExpansions_ConvertEarlierBagBonus()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeBagExpansions);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at)
            VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6)), (2, 'newcomer', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (account_id, name, last_settled_at, created_at, bag_bonus)
            VALUES (1, '擴過的', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 4), (2, '沒擴過', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 0);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeBagExpansions);

        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new MySqlCommand(
            """
            SELECT JSON_EXTRACT(bag_expansions, '$.Consumable'), JSON_EXTRACT(bag_expansions, '$.Stone'), JSON_LENGTH(bag_expansions)
            FROM characters ORDER BY name = '沒擴過'
            """, connection);
        await using var reader = await command.ExecuteReaderAsync(TestContext.Current.CancellationToken);
        Assert.True(await reader.ReadAsync(TestContext.Current.CancellationToken));
        Assert.Equal(("4", "4", 2L), (reader.GetString(0), reader.GetString(1), reader.GetInt64(2)));
        Assert.True(await reader.ReadAsync(TestContext.Current.CancellationToken));
        Assert.Equal(0L, reader.GetInt64(2));
    }

    // 持有的舊背包換成同數量的背包擴充券
    [Fact]
    public async Task EarlierBagItems_BecomeTickets()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeTickets);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at) VALUES (1, 1, '老角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_inventory (character_id, item_id, quantity) VALUES (1, 'item-455', 2), (1, 'item-1332', 1), (1, 'item-399', 3);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeTickets);

        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new MySqlCommand("SELECT item_id, quantity FROM character_inventory ORDER BY id", connection);
        await using var reader = await command.ExecuteReaderAsync(TestContext.Current.CancellationToken);
        var rows = new List<(string, int)>();
        while (await reader.ReadAsync(TestContext.Current.CancellationToken))
        {
            rows.Add((reader.GetString(0), reader.GetInt32(1)));
        }

        Assert.Equal([("bag-expansion-ticket", 2), ("bag-expansion-ticket", 1), ("item-399", 3)], rows);
    }

    // 規格 rebirth「Converted values」：本輪成長＝能力 − 10、HP 上限 − 250、SP 上限 − 60，都不低於 0；轉生次數 0
    [Fact]
    public async Task RoundGrowth_EstimatedForExistingCharacters()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeRoundGrowth);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at)
            VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6)), (2, 'newcomer', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at, base_str, base_smart, base_agi, base_spirit, max_hp, max_sp)
            VALUES (1, 1, '老戰士', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 498, 10, 8, 214, 9640, 1205),
                   (2, 2, '新角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 15, 10, 8, 10, 250, 40);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeRoundGrowth);

        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new MySqlCommand(
            """
            SELECT growth_strength, growth_intelligence, growth_agility, growth_spirit, growth_max_hp, growth_max_sp, rebirth_count
            FROM characters ORDER BY id
            """, connection);
        await using var reader = await command.ExecuteReaderAsync(TestContext.Current.CancellationToken);
        var rows = new List<(int, int, int, int, int, int, int)>();
        while (await reader.ReadAsync(TestContext.Current.CancellationToken))
        {
            rows.Add((reader.GetInt32(0), reader.GetInt32(1), reader.GetInt32(2), reader.GetInt32(3), reader.GetInt32(4), reader.GetInt32(5), reader.GetInt32(6)));
        }

        Assert.Equal([(488, 0, 0, 204, 9390, 1145, 0), (5, 0, 0, 0, 0, 0, 0)], rows);
    }

    // 規格 region-eggs「A character holding removed items」：補給欄 5 個捕捉器、背包 3 顆舊寵物蛋與 10 瓶 50HP 回復劑、裝備一把短劍；
    // 捕捉器與舊寵物蛋連同補給欄都清掉，其他不動
    [Fact]
    public async Task RemovedCaptureItems_LeaveTheSaves()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeCaptureRemoval);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at) VALUES (1, 1, '老角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_inventory (id, character_id, item_id, quantity)
            VALUES (1, 1, 'item-258', 5), (2, 1, 'pet-egg', 3), (3, 1, 'item-223', 10), (4, 1, 'item-8', 1);
            INSERT INTO character_equipment (character_id, slot, inventory_id, supply_quantity) VALUES (1, 'Supply', 1, 5), (1, 'Weapon', 4, NULL);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeCaptureRemoval);

        Assert.Equal([("item-223", 10), ("item-8", 1)], await RowsAsync<(string, int)>(connectionString,
            "SELECT item_id, quantity FROM character_inventory ORDER BY id", reader => (reader.GetString(0), reader.GetInt32(1))));
        Assert.Equal([("Weapon", 4L)], await RowsAsync<(string, long)>(connectionString,
            "SELECT slot, inventory_id FROM character_equipment ORDER BY slot", reader => (reader.GetString(0), reader.GetInt64(1))));
    }

    // 規格 pets「Pets from before the ability model are removed」：兩個角色各有舊模型的寵物（攜帶中與獸欄各一）；套用之後的 migration，寵物全部刪掉，角色留著
    [Fact]
    public async Task PetsOfTheOldModel_AreRemoved()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforePetAbilityModel);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6)), (2, 'keeper', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at)
            VALUES (1, 1, '老角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)), (2, 2, '養寵物', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_pets (character_id, monster_id, name, personality, attack, magic, defense, spirit, satiety, intimacy, carried, born_at, hunger_since)
            VALUES (1, 'monster-5', '小白', 1, 120, 80, 60, 40, 100, 30, TRUE, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
                   (1, 'monster-9', '小灰', 2, 90, 70, 50, 30, 100, 10, FALSE, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)),
                   (2, 'monster-5', '小黑', 3, 100, 60, 80, 50, 100, 20, TRUE, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforePetAbilityModel);

        Assert.Empty(await RowsAsync(connectionString, "SELECT id FROM character_pets", reader => reader.GetInt64(0)));
        Assert.Equal([1L, 2L], await RowsAsync(connectionString, "SELECT id FROM characters ORDER BY id", reader => reader.GetInt64(0)));
    }

    // 規格 unused-materials「Stored rows are deleted」：背包有 3 本風之詩集、2 本舞者心得書與 5 個木材，套用之後只剩木材
    [Fact]
    public async Task UnusedMaterials_LeaveTheSaves()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeUnusedMaterials);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at) VALUES (1, 1, '老角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_inventory (character_id, item_id, quantity) VALUES (1, 'item-463', 3), (1, 'item-1859', 2), (1, 'item-399', 5);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeUnusedMaterials);

        Assert.Equal([("item-399", 5)], await RowsAsync<(string, int)>(connectionString,
            "SELECT item_id, quantity FROM character_inventory ORDER BY id", reader => (reader.GetString(0), reader.GetInt32(1))));
    }

    private static async Task<List<T>> RowsAsync<T>(string connectionString, string sql, Func<System.Data.Common.DbDataReader, T> read)
    {
        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await using var command = new MySqlCommand(sql, connection);
        await using var reader = await command.ExecuteReaderAsync(TestContext.Current.CancellationToken);
        var rows = new List<T>();
        while (await reader.ReadAsync(TestContext.Current.CancellationToken))
        {
            rows.Add(read(reader));
        }

        return rows;
    }

    // Testcontainers 的 root 密碼與一般使用者相同；一般使用者沒有建立 schema 的權限
    private async Task<string> CreateEmptySchemaAsync()
    {
        var schema = $"migration_{Guid.NewGuid():N}"[..32];
        var root = new MySqlConnectionStringBuilder(database.ConnectionString) { UserID = "root", Database = "" };
        await ExecuteAsync(root.ConnectionString, $"CREATE DATABASE {schema}");
        return new MySqlConnectionStringBuilder(root.ConnectionString) { Database = schema }.ConnectionString;
    }

    private static async Task ExecuteAsync(string connectionString, string sql)
    {
        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await new MySqlScript(connection, sql).ExecuteAsync(TestContext.Current.CancellationToken);
    }
}
