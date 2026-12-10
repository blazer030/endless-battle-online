using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Application.Rebirth;

public sealed class RebirthService(ICharacterRepository characters)
{
    // 預覽用存檔裡的角色：不結算、不改角色（規格 rebirth「Rebirth preview endpoint」）
    public async Task<RebirthPreview> PreviewAsync(long accountId, CancellationToken cancellationToken) =>
        RebirthRules.Preview(await FindCharacterAsync(accountId, cancellationToken));

    private async Task<Character> FindCharacterAsync(long accountId, CancellationToken cancellationToken) =>
        await characters.FindByAccountAsync(accountId, cancellationToken) ?? throw new NotFoundException("尚未建立角色", ErrorCodes.CharacterNotFound);
}
