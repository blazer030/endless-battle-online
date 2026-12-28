namespace EndlessBattle.Domain.Battle;

// 一方身上的一筆狀態。From 是哪一方的技能；AfterEvasion 是迴避後的必定命中，跟同一招的其他效果分開列；HolderApplication 是記在被上的一方身上的（暈眩與沉默）那一份的 Application
internal sealed record StatusInForce(BattleStatusKind Kind, CombatSide From, SkillInForce InForce, bool UntilNextHit = false, bool AfterEvasion = false, long HolderApplication = 0)
{
    public bool SameAs(StatusInForce other) =>
        Kind == other.Kind && From == other.From && UntilNextHit == other.UntilNextHit && AfterEvasion == other.AfterEvasion && ReferenceEquals(InForce.Skill, other.InForce.Skill);

    public bool RenewedSince(StatusInForce before) => InForce.Application > before.InForce.Application || HolderApplication > before.HolderApplication;
}

// 記下每個事件之後的樣子。sideOf 只讀戰鬥目前的狀態；事件之後、下一個事件之前還有變化（倒數、出手結束）時用 Refresh 重看最後一份
internal sealed class SnapshotRecorder(Func<CombatSide, (SideSnapshot Side, IReadOnlyList<StatusInForce> Statuses)> sideOf)
{
    private readonly StatusList player = new();
    private readonly StatusList monster = new();
    private readonly List<BattleSnapshot> snapshots = [];
    private BattleSnapshot? entry;

    public BattleSnapshots Result => new(entry!, snapshots);

    public void Enter() => entry = Read(added: false);

    public void Record()
    {
        player.Advance();
        monster.Advance();
        snapshots.Add(Read(added: true));
    }

    public void Refresh()
    {
        if (snapshots.Count > 0)
        {
            snapshots[^1] = Read(added: true);
        }
    }

    private BattleSnapshot Read(bool added) => new(Read(CombatSide.Player, player, added), Read(CombatSide.Monster, monster, added));

    private SideSnapshot Read(CombatSide side, StatusList list, bool added)
    {
        var (snapshot, statuses) = sideOf(side);
        return snapshot with { Statuses = list.Read(statuses, added) };
    }

    // 一方的狀態清單：記得每一筆從什麼時候開始（排順序用），以及上一個事件之後有哪些（分辨這個事件剛上的）
    private sealed class StatusList
    {
        private List<(StatusInForce Status, long Since)> before = [];
        private List<(StatusInForce Status, long Since)> current = [];
        private long count;

        public void Advance() => before = current;

        public IReadOnlyList<BattleStatus> Read(IReadOnlyList<StatusInForce> statuses, bool added)
        {
            current = [.. statuses.Select(status => (status, SinceOf(status))).OrderBy(entry => entry.status.Kind).ThenBy(entry => entry.Item2)];
            return [.. current.Select(entry => new BattleStatus(entry.Status.InForce.Skill, entry.Status.Kind, entry.Status.InForce.RemainingRounds, entry.Status.UntilNextHit,
                entry.Status.InForce.Stacks, entry.Status.InForce.Effects, added && IsNew(entry.Status)))];
        }

        private long SinceOf(StatusInForce status)
        {
            var known = current.FindIndex(entry => entry.Status.SameAs(status));
            return known >= 0 ? current[known].Since : ++count;
        }

        private bool IsNew(StatusInForce status)
        {
            var known = before.FindIndex(entry => entry.Status.SameAs(status));
            return known < 0 || (status.Kind != BattleStatusKind.Permanent && status.RenewedSince(before[known].Status));
        }
    }
}
