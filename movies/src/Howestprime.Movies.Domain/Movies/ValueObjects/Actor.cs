using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.Movies.ValueObjects;

public sealed record Actor : ValueObject
{
    public string Value { get; }

    private Actor(string value)
    {
        Value = value;
    }

    public static Actor Create(string actor)
    {
        Asserts.EnsureNotEmpty(actor); 
        
        return new Actor(actor);
    }
}