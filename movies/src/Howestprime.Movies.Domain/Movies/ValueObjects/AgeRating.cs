using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.Movies.ValueObjects;

public sealed record AgeRating : ValueObject
{
    public int Value { get; }

    private AgeRating(int value)
    {
        Value = value;
    }

    public static AgeRating Create(int ageRating)
    {
        Asserts.EnsureNotNegative(ageRating); 
        
        return new AgeRating(ageRating);
    }
}