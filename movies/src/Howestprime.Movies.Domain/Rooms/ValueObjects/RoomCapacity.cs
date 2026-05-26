using Howestprime.Movies.Domain.Shared;

// Value object for room capacity with positive-number validation.
namespace Howestprime.Movies.Domain.Rooms.ValueObjects;
public sealed record RoomCapacity : ValueObject
{
    public int Value { get; }

    private RoomCapacity(int value)
    {
        Value = value;
    }

    public static RoomCapacity Create(int capacity)
    {
        if (capacity <= 0)
        {
            throw new ArgumentException("Capacity must be greater than 0.", nameof(capacity));
        }
        
        return new RoomCapacity(capacity);
    }
}