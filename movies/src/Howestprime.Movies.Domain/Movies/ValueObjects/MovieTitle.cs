using Howestprime.Movies.Domain.Shared;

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
        Asserts.EnsureNotEmpty(title); 
        
        return new MovieTitle(title);
    }
}