using EndlessBattle.Infrastructure.Persistence.Models;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Infrastructure.Persistence;

// 補充 scaffold 產生的 EndlessBattleDbContext；產生的檔案不得手改，額外設定寫在這裡
public partial class EndlessBattleDbContext
{
    partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
    {
        // 樂觀鎖：UPDATE 時帶上原本的 version，版本不符就丟 DbUpdateConcurrencyException
        modelBuilder.Entity<Character>().Property(character => character.Version).IsConcurrencyToken();

        // 冒險設定的百分比欄位有資料庫預設值，EF 會把 0（CLR 預設值）當成「沒給值」改用資料庫預設；0 是合法設定，新增時一律送出
        var character = modelBuilder.Entity<Character>();
        character.Property(row => row.PotionHpPercent).ValueGeneratedNever();
        character.Property(row => row.PotionSpPercent).ValueGeneratedNever();
        character.Property(row => row.RestHpPercent).ValueGeneratedNever();
        character.Property(row => row.RestSpPercent).ValueGeneratedNever();
    }
}
