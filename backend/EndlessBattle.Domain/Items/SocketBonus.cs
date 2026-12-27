namespace EndlessBattle.Domain.Items;

// 一個孔位裡的魔石加多少；算裝備加成與回給畫面都用這一個
public static class SocketBonus
{
    public static StatBonus Of(SocketedStone socket) => socket.Rolled;
}
