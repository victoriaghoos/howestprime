using Howestprime.Movies.Domain.Shared;

// VALUE OBJECT:
// Immutable and has no unique identity (equality is based on value).
// Validates its own state upon creation to prevent 'Primitive Obsession'.
// Keeps validation logic out of the Application Use Cases.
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