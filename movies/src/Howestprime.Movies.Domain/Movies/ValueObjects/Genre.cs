using Howestprime.Movies.Domain.Shared;

// Value object for movie genre with simple non-empty validation.
namespace Howestprime.Movies.Domain.Movies.ValueObjects;

public sealed record Genre : ValueObject
{
    public string Value { get; }

    private Genre(string value)
    {
        Value = value;
    }

    public static Genre Create(string genre)
    {
        Asserts.EnsureNotEmpty(genre); 
        
        return new Genre(genre);
    }
}