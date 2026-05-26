using Howestprime.Movies.Domain.Shared;

// Value object for standard visitor count with non-negative validation.
namespace Howestprime.Movies.Domain.MovieEvents.ValueObjects;

public record StandardVisitorCount
{
    public int Value { get; }

    public StandardVisitorCount(int value)
    {
        Asserts.EnsureNotNegative(value);
        Value = value;
    }
}