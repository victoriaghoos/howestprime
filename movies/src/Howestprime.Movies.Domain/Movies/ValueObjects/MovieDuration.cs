using Howestprime.Movies.Domain.Shared;

// Value object for movie duration (minutes) with validation.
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
        // Enforce that a movie must have a positive duration.
        Asserts.EnsureGreaterThan(duration, 0); 
        
        return new MovieDuration(duration);
    }
}