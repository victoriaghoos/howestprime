using Howestprime.Movies.Domain.Rooms.ValueObjects;
using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.Rooms;

public readonly record struct RoomId(Guid Value) : IEntityId;

public class Room : AggregateRoot<RoomId>
{
    public RoomName Name { get; private set; } = default!;
    public RoomCapacity Capacity { get; private set; } = default!;
    private Room() : base(default) { }

    private Room(RoomId id, RoomName name, RoomCapacity capacity) : base(id)
    {
        Name = name;
        Capacity = capacity;
    }

    public static Room Create(RoomName name, RoomCapacity capacity, RoomId id)
    {
        return new Room(id, name, capacity);
    }

    public override void ValidateState()
    {
    }
}