using Howestprime.Movies.Domain.Shared;

// Value object for age rating with non-negative validation.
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