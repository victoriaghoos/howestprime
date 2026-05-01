using Howestprime.Movies.Domain.Shared;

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