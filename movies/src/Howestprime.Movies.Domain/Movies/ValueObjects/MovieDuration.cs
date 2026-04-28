using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.Movies.ValueObjects;

public sealed record MovieDuration : ValueObject
{
    public int Value { get; }

    private MovieDuration(int value)
    {
        Value = value;
    }

    public static MovieDuration Create(int duration)
    {
        Asserts.EnsureGreaterThan(duration, 0); 
        
        return new MovieDuration(duration);
    }
}