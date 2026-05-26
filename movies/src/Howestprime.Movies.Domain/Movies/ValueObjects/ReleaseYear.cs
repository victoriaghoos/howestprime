using Howestprime.Movies.Domain.Shared;

// Value object for release year with future-date guard.
namespace Howestprime.Movies.Domain.Movies.ValueObjects;

public sealed record ReleaseYear : ValueObject
{
    public int Value { get; }

    private ReleaseYear(int value)
    {
        Value = value;
    }

    public static ReleaseYear Create(int value)
    {
        if (value > DateTime.UtcNow.Year)
        {
            throw new ArgumentException("Release year cannot be in the future.", nameof(value));
        }

        return new ReleaseYear(value);
    }
}