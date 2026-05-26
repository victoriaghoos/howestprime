using Howestprime.Movies.Domain.Shared;

// Value object for movie title with non-empty validation.
namespace Howestprime.Movies.Domain.Movies.ValueObjects;
public sealed record MovieTitle : ValueObject
{
    public string Value { get; }

    private MovieTitle(string value)
    {
        Value = value;
    }

    public static MovieTitle Create(string title)
    {
        // Enforce non-empty title at creation time.
        Asserts.EnsureNotEmpty(title); 
        
        return new MovieTitle(title);
    }
}