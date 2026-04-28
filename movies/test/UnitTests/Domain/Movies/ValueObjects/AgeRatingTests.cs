using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class AgeRatingTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(12)]
    [InlineData(18)]
    public void Create_ValidAge_ReturnsAgeRating(int validAge)
    {
        // Act
        var ageRating = AgeRating.Create(validAge);

        // Assert
        Assert.NotNull(ageRating);
        Assert.Equal(validAge, ageRating.Value);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-10)]
    [InlineData(-99)]
    public void Create_NegativeAge_ThrowsArgumentException(int invalidAge)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => AgeRating.Create(invalidAge));
    }
}