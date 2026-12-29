using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Infrastructure;

public class CompanionRepositoryTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly DateTimeOffset Moment = new DateTimeOffset(2026, 10, 22, 1, 2, 3, TimeSpan.Zero).AddTicks(1230);

    private async Task<long> CreateCharacterAsync()
    {
        var now = DateTimeOffset.UtcNow;
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, CancellationToken);
        var character = await new CharacterRepository(context).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("同伴"), 1, 1, now), CancellationToken);
        return character.Id;
    }

    private static Pet NewPet(string name = "小狼") =>
        new(0, "wolf", name, PetPersonality.Ironwall, 15, 16, true, Moment, Moment.AddTicks(4560));

    private async Task<long> AddPetAsync(long characterId, Pet pet)
    {
        await using var context = database.CreateDbContext();
        return await new PetRepository(context).AddAsync(characterId, pet, CancellationToken);
    }

    private async Task<IReadOnlyList<Pet>> ListPetsAsync(long characterId)
    {
        await using var context = database.CreateDbContext();
        return await new PetRepository(context).ListAsync(characterId, CancellationToken);
    }

    [Fact]
    public async Task Pets_RoundTrip()
    {
        var characterId = await CreateCharacterAsync();
        var first = await AddPetAsync(characterId, NewPet("甲"));
        var second = await AddPetAsync(characterId, NewPet("乙") with { Carried = false, Personality = PetPersonality.Desperate });

        var pets = await ListPetsAsync(characterId);

        Assert.Equal([first, second], pets.Select(pet => pet.Id));
        Assert.Equal(NewPet("甲") with { Id = first }, pets[0]);
        Assert.Equal(TimeSpan.Zero, pets[0].HungerSince.Offset);
        Assert.Equal((PetPersonality.Desperate, false), (pets[1].Personality, pets[1].Carried));
    }

    [Fact]
    public async Task Pets_UpdateAndRemoveScopedToCharacter()
    {
        var characterId = await CreateCharacterAsync();
        var otherId = await CreateCharacterAsync();
        var petId = await AddPetAsync(characterId, NewPet());
        var otherPetId = await AddPetAsync(otherId, NewPet("別人"));

        await using (var context = database.CreateDbContext())
        {
            var repository = new PetRepository(context);
            await repository.UpdateAsync(characterId, NewPet("改名") with { Id = petId, Intimacy = 99 }, CancellationToken);
            await repository.UpdateAsync(characterId, NewPet("越權") with { Id = otherPetId }, CancellationToken);
            await repository.RemoveAsync(characterId, otherPetId, CancellationToken);
            await repository.RemoveAsync(characterId, -1, CancellationToken);
        }

        var changed = Assert.Single(await ListPetsAsync(characterId));
        Assert.Equal(("改名", 99), (changed.Name, changed.Intimacy));
        Assert.Equal("別人", Assert.Single(await ListPetsAsync(otherId)).Name);

        await using (var context = database.CreateDbContext())
        {
            await new PetRepository(context).RemoveAsync(characterId, petId, CancellationToken);
        }

        Assert.Empty(await ListPetsAsync(characterId));
    }

    [Fact]
    public async Task Pets_RemoveManyScopedToCharacter()
    {
        var characterId = await CreateCharacterAsync();
        var otherId = await CreateCharacterAsync();
        var first = await AddPetAsync(characterId, NewPet("甲"));
        var kept = await AddPetAsync(characterId, NewPet("乙"));
        var third = await AddPetAsync(characterId, NewPet("丙"));
        var others = await AddPetAsync(otherId, NewPet("別人"));

        await using (var context = database.CreateDbContext())
        {
            await new PetRepository(context).RemoveManyAsync(characterId, [first, third, third, others, -1], CancellationToken);
        }

        Assert.Equal(kept, Assert.Single(await ListPetsAsync(characterId)).Id);
        Assert.Equal(others, Assert.Single(await ListPetsAsync(otherId)).Id);
    }

    [Fact]
    public async Task Mercenary_RoundTripAndRejectSecond()
    {
        var characterId = await CreateCharacterAsync();
        var resting = new MercenaryContract("knight", "騎士", 10, null, null, Moment);
        await using (var context = database.CreateDbContext())
        {
            await new MercenaryRepository(context).AddAsync(characterId, resting, CancellationToken);
        }

        await using (var context = database.CreateDbContext())
        {
            var repository = new MercenaryRepository(context);
            var stored = await repository.FindAsync(characterId, CancellationToken);
            Assert.Equal(resting, stored);
            Assert.False(stored!.Fighting);
            var conflict = await Assert.ThrowsAsync<ConflictException>(() => repository.AddAsync(characterId, resting, CancellationToken));
            Assert.IsType<DbUpdateException>(conflict.InnerException, exactMatch: false);
        }

        var fighting = resting with { Remaining = 9, PlaceId = 3, NextFightAt = Moment.AddMinutes(1).AddTicks(70) };
        await using (var context = database.CreateDbContext())
        {
            await new MercenaryRepository(context).UpdateAsync(characterId, fighting, CancellationToken);
        }

        await using (var context = database.CreateDbContext())
        {
            var repository = new MercenaryRepository(context);
            var stored = await repository.FindAsync(characterId, CancellationToken);
            Assert.Equal(fighting, stored);
            Assert.True(stored!.Fighting);
            Assert.Equal(TimeSpan.Zero, stored.NextFightAt!.Value.Offset);
            await repository.RemoveAsync(characterId, CancellationToken);
            await repository.RemoveAsync(characterId, CancellationToken);
            Assert.Null(await repository.FindAsync(characterId, CancellationToken));
        }
    }
}
