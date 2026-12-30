namespace EndlessBattle.Application.Adventure;

// 同一個角色同時只有一份結算在算。回傳的物件放掉就讓給下一個；不同角色互不影響
public interface ICharacterSettlementGate
{
    // 等到輪到為止
    Task<IDisposable> EnterAsync(long characterId, CancellationToken cancellationToken);

    // 有人在算就回 null，不等
    IDisposable? TryEnter(long characterId);
}
