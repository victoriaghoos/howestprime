using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.MovieEvents.ValueObjects;

public sealed record MovieEventCapacity : ValueObject
{
    public int Value { get; }

    private MovieEventCapacity(int value)
    {
        Value = value;
    }

    public static MovieEventCapacity Create(int capacity)
    {
        Asserts.EnsureGreaterThan(capacity, 0); 
        
        return new MovieEventCapacity(capacity);
    }
}