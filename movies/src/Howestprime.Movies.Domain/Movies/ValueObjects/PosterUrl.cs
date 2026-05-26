using Howestprime.Movies.Domain.Shared;

// Value object representing a poster URL with basic validation.
namespace Howestprime.Movies.Domain.Movies.ValueObjects;

public sealed record PosterUrl : ValueObject
{
    public string Value { get; }

    private PosterUrl(string value)
    {
        Value = value;
    }

    public static PosterUrl Create(string url)
    {
        Asserts.EnsureNotEmpty(url); 

        if (!Uri.TryCreate(url, UriKind.Absolute, out _))
        {
            throw new ArgumentException("Poster URL must be a valid, absolute URL.", nameof(url));
        }
        
        return new PosterUrl(url);
    }
}