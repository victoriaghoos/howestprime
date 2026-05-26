using Howestprime.Movies.Domain.Shared;

// Value object for discount visitor count with non-negative validation.
namespace Howestprime.Movies.Domain.MovieEvents.ValueObjects;

public record DiscountVisitorCount
{
    public int Value { get; }

    public DiscountVisitorCount(int value)
    {
        Asserts.EnsureNotNegative(value);
        Value = value;
    }
}