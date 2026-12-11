namespace EndlessBattle.Domain.Characters;

public sealed record CreateCharacterCommand(
    string Name,
    int Sex,
    int Birth,
    string JobId);
