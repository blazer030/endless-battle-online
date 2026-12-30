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
    private const long VersionBeforeMagicStones = 44;
    private const long VersionBeforePotions = 45;
    private const long VersionBeforeLastSeen = 46;

    private static string DatabaseDirectory => Path.Combine(BackendPaths.BackendDirectory, "db");

    [Fact]
    public async Task PetAndEquipmentLocks_DefaultToFalse()
    {
        const long beforeLocks = 48;
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, beforeLocks);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'keeper', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, last_seen_at, created_at)
            VALUES (1, 1, '玩家', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_pets (id, character_id, monster_id, name, personality, satiety, intimacy, carried, born_at, hunger_since)
            VALUES (12, 1, 'wolf', '小白', 1, 90, 10, TRUE, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_inventory (id, character_id, item_id, refine_level) VALUES (34, 1, 'sword', 3);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, beforeLocks);
        await ExecuteAsync(connectionString, """
            INSERT INTO character_pets (id, character_id, monster_id, name, personality, satiety, intimacy, carried, born_at, hunger_since)
            VALUES (13, 1, 'wolf', '小灰', 1, 90, 10, FALSE, UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            INSERT INTO character_inventory (id, character_id, item_id) VALUES (35, 1, 'sword');
            """);

        Assert.Equal([(12L, "小白", false), (13L, "小灰", false)], await RowsAsync(connectionString,
            "SELECT id, name, is_locked FROM character_pets ORDER BY id",
            reader => (reader.GetInt64(0), reader.GetString(1), reader.GetBoolean(2))));
        Assert.Equal([(34L, 3, false), (35L, 0, false)], await RowsAsync(connectionString,
            "SELECT id, refine_level, is_locked FROM character_inventory ORDER BY id",
            reader => (reader.GetInt64(0), reader.GetInt32(1), reader.GetBoolean(2))));
    }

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

    // 移除用不到的素材的 migration：背包有 3 本風之詩集、2 本舞者心得書與 5 個木材，套用之後只剩木材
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

    // 規格 forge 的魔石改版：傷害、破壞（物理攻擊 5、10、15）與能源 LV1（魔法攻擊 15）換成同一項能力、加成不低於原本的最低一級；
    // 換完同一種有好幾格時併起來，一格最多 99，總數不變；別的道具、頂級魔石與別的角色不動
    [Fact]
    public async Task Old_stones_in_the_bag_become_the_new_ones()
    {
        var connectionString = await SaveBeforeMagicStonesAsync("""
            INSERT INTO character_inventory (id, character_id, item_id, quantity) VALUES
                (1, 1, 'item-568', 60), (2, 1, 'item-569', 70), (3, 1, 'item-570', 4), (4, 1, 'item-1248', 1), (5, 1, 'item-657', 9),
                (6, 2, 'item-568', 99), (7, 2, 'item-568', 30), (8, 2, 'item-569', 40), (9, 2, 'item-568', 2);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeMagicStones);

        Assert.Equal(
            [
                (1, "item-3416", 99), (1, "item-3416", 31), (1, "item-3417", 4), (1, "item-1248", 1), (1, "item-657", 9),
                (2, "item-3416", 99), (2, "item-3416", 72),
            ],
            await RowsAsync(connectionString, "SELECT character_id, item_id, quantity FROM character_inventory ORDER BY id", reader => (reader.GetInt32(0), reader.GetString(1), reader.GetInt32(2))));
    }

    // 孔的位置不變；同一件裝備原本有兩顆同能力的（傷害 LV1、破壞 LV1）都留著；頂級魔石不動
    [Fact]
    public async Task Old_stones_in_sockets_become_the_new_ones()
    {
        var connectionString = await SaveBeforeMagicStonesAsync($"""
            INSERT INTO character_inventory (id, character_id, item_id, holes, sockets) VALUES
                (1, 1, 'item-2', 4, '[{OldSocket(1, "item-568")}, {OldSocket(2, "item-641")}, {OldSocket(3, "item-1248")}, {OldSocket(4, "item-573")}]'),
                (2, 1, 'item-2', 3, '[{OldSocket(3, "item-568")}]'),
                (3, 1, 'item-2', 1, NULL);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeMagicStones);

        Assert.Equal(
            [
                """[1, 2, 3, 4] ["item-3416", "item-3417", "item-1248", "item-3421"]""",
                """[3] ["item-3416"]""",
                "",
            ],
            await SocketsAsync(connectionString));
    }

    // 沒有來源的特殊魔石收回：背包刪列、孔位清空（別的孔不動）；一顆都不剩的存 NULL
    [Fact]
    public async Task Removed_special_stones_leave_the_bag_and_the_sockets()
    {
        var connectionString = await SaveBeforeMagicStonesAsync($"""
            INSERT INTO character_inventory (id, character_id, item_id, quantity, holes, sockets) VALUES
                (1, 1, 'item-2265', 3, 0, NULL),
                (2, 1, 'item-2', 1, 4, '[{OldSocket(1, "item-3366")}, {OldSocket(2, "item-568")}, {OldSocket(3, "item-2271")}, {OldSocket(4, "item-1248")}]'),
                (3, 1, 'item-2', 1, 2, '[{OldSocket(1, "item-2265")}, {OldSocket(2, "item-3371")}]');
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeMagicStones);

        Assert.Equal(["""[2, 4] ["item-3416", "item-1248"]""", ""], await SocketsAsync(connectionString));
        Assert.Equal([2L, 3L], await RowsAsync(connectionString, "SELECT id FROM character_inventory ORDER BY id", reader => reader.GetInt64(0)));
        Assert.Equal([1L], await RowsAsync(connectionString, "SELECT COUNT(*) FROM character_inventory WHERE sockets IS NULL", reader => reader.GetInt64(0)));
    }

    // 飄影 LV3（敏捷 110）、LV4（150）比新的 LV5（100）高：換成 LV5
    [Fact]
    public async Task A_stone_above_the_top_level_becomes_level_five()
    {
        var connectionString = await SaveBeforeMagicStonesAsync($"""
            INSERT INTO character_inventory (id, character_id, item_id, quantity, holes, sockets) VALUES
                (1, 1, 'item-1213', 2, 0, NULL), (2, 1, 'item-1214', 3, 0, NULL), (3, 1, 'item-2', 1, 1, '[{OldSocket(1, "item-1214")}]');
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeMagicStones);

        Assert.Equal(
            [("item-3410", 5), ("item-2", 1)],
            await RowsAsync(connectionString, "SELECT item_id, quantity FROM character_inventory ORDER BY id", reader => (reader.GetString(0), reader.GetInt32(1))));
        Assert.Equal(["", """[1] ["item-3410"]"""], await SocketsAsync(connectionString));
    }

    private static string OldSocket(int hole, string stoneId) => $$$"""{"hole": {{{hole}}}, "stoneId": "{{{stoneId}}}", "rolled": {"at": 5}}""";

    // 每一列的孔位與魔石 id，沒有鑲嵌的是空字串
    private static Task<List<string>> SocketsAsync(string connectionString) => RowsAsync(
        connectionString,
        "SELECT COALESCE(CONCAT(JSON_EXTRACT(sockets, '$[*].hole'), ' ', JSON_EXTRACT(sockets, '$[*].stoneId')), '') FROM character_inventory ORDER BY id",
        reader => reader.GetString(0));

    // 魔石改版前的存檔：兩個角色，再放進 rows
    private async Task<string> SaveBeforeMagicStonesAsync(string rows)
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeMagicStones);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at)
            VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6)), (2, 'newcomer', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at)
            VALUES (1, 1, '老角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6)), (2, 2, '新角色', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6));
            """);
        await ExecuteAsync(connectionString, rows);
        return connectionString;
    }

    // 規格 auto-potions「Potions in supply slots return to the bag」。角色 1 是規格情境（30 瓶在補給欄、背包 5 瓶）；
    // 2 帶只回 SP 的藥水，背包沒有同種的；3 的門檻都是 -1；4 沒有補給欄；5 的背包兩疊只剩 9 格，11 瓶留在原本那一列
    [Fact]
    public async Task Potions_in_supply_slots_return_to_the_bag()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforePotions);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES
                (1, 'a', 'hash', UTC_TIMESTAMP(6)), (2, 'b', 'hash', UTC_TIMESTAMP(6)), (3, 'c', 'hash', UTC_TIMESTAMP(6)),
                (4, 'd', 'hash', UTC_TIMESTAMP(6)), (5, 'e', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at, potion_hp_percent, potion_sp_percent) VALUES
                (1, 1, '一', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 15, 100), (2, 2, '二', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 40, 35),
                (3, 3, '三', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), -1, -1), (4, 4, '四', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 50, 60),
                (5, 5, '五', UTC_TIMESTAMP(6), UTC_TIMESTAMP(6), 15, 100);
            INSERT INTO character_inventory (id, character_id, item_id, quantity) VALUES
                (1, 1, 'item-226', 30), (2, 1, 'item-226', 5), (3, 1, 'item-2', 1),
                (4, 2, 'item-2237', 8),
                (5, 3, 'item-2238', 2),
                (6, 4, 'item-226', 7),
                (7, 5, 'item-226', 95), (8, 5, 'item-226', 20), (9, 5, 'item-226', 94);
            INSERT INTO character_equipment (character_id, slot, inventory_id, supply_quantity) VALUES
                (1, 'Supply', 1, 30), (1, 'Weapon', 3, NULL), (2, 'Supply', 4, 8), (3, 'Supply', 5, 2), (5, 'Supply', 8, 20);
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforePotions);

        Assert.Equal(
            [(2L, 35), (3L, 1), (4L, 8), (5L, 2), (6L, 7), (7L, 99), (8L, 11), (9L, 99)],
            await RowsAsync(connectionString, "SELECT id, quantity FROM character_inventory ORDER BY id", reader => (reader.GetInt64(0), reader.GetInt32(1))));
        Assert.Equal(["Weapon"], await RowsAsync(connectionString, "SELECT slot FROM character_equipment", reader => reader.GetString(0)));
        Assert.Equal(
            [("item-226", "", 15, 20), ("", "item-2237", 40, 35), ("", "item-2238", 0, 0), ("", "", 50, 20), ("item-226", "", 15, 20)],
            await RowsAsync(
                connectionString,
                "SELECT COALESCE(health_potion_item_id, ''), COALESCE(mana_potion_item_id, ''), potion_hp_percent, potion_sp_percent FROM characters ORDER BY id",
                reader => (reader.GetString(0), reader.GetString(1), Convert.ToInt32(reader.GetValue(2)), Convert.ToInt32(reader.GetValue(3)))));
    }

    // 規格 adventure-catch-up「Offline time is capped at 24 hours」：這條規則之前存下的角色，以結算點當作最後一次玩家請求
    [Fact]
    public async Task Existing_characters_were_last_seen_when_they_were_last_settled()
    {
        var connectionString = await CreateEmptySchemaAsync();
        await MigrationRunner.ApplyUpToAsync(connectionString, DatabaseDirectory, VersionBeforeLastSeen);
        await ExecuteAsync(connectionString, """
            INSERT INTO accounts (id, username, password_hash, created_at) VALUES (1, 'veteran', 'hash', UTC_TIMESTAMP(6));
            INSERT INTO characters (id, account_id, name, last_settled_at, created_at) VALUES (1, 1, '老角色', '2026-03-04 05:06:07.123456', UTC_TIMESTAMP(6));
            """);

        await MigrationRunner.ApplyAfterAsync(connectionString, DatabaseDirectory, VersionBeforeLastSeen);

        Assert.Equal(
            [new DateTime(2026, 3, 4, 5, 6, 7).AddTicks(1234560)],
            await RowsAsync(connectionString, "SELECT last_seen_at FROM characters", reader => reader.GetDateTime(0)));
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

    private Task<string> CreateEmptySchemaAsync() => database.CreateEmptySchemaAsync();

    private static async Task ExecuteAsync(string connectionString, string sql)
    {
        await using var connection = new MySqlConnection(connectionString);
        await connection.OpenAsync(TestContext.Current.CancellationToken);
        await new MySqlScript(connection, sql).ExecuteAsync(TestContext.Current.CancellationToken);
    }
}
