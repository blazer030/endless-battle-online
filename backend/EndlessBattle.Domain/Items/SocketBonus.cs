namespace EndlessBattle.Domain.Items;

// 一個孔位裡的魔石加多少；算裝備加成與回給畫面都用這一個
public static class SocketBonus
{
    // stone 是內容現在的定義，內容裡沒有時為 null、不加任何能力。固定魔石照內容算，隨機魔石用鑲嵌當下擲出的
    public static StatBonus Of(SocketedStone socket, ItemDefinition? stone) => stone?.Stone switch
    {
        null => StatBonus.Zero,
        { Random: true } => socket.Rolled,
        var spec => spec.Fixed,
    };
}
