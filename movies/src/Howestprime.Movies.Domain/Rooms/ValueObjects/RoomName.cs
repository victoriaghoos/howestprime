using Howestprime.Movies.Domain.Shared;

// Value object for room names with non-empty validation.
namespace Howestprime.Movies.Domain.Rooms.ValueObjects;
public sealed record RoomName : ValueObject
{
    public string Value { get; }

    private RoomName(string value)
    {
        Value = value;
    }

    public static RoomName Create(string name)
    {
        Asserts.EnsureNotEmpty(name); 
        
        return new RoomName(name);
    }
}