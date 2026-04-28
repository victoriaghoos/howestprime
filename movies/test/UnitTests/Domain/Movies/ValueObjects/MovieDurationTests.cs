using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class MovieDurationTests
{
    [Theory]
    [InlineData(1)]
    [InlineData(90)]
    [InlineData(120)]
    [InlineData(150)]
    public void Create_ValidDuration_ReturnsMovieDuration(int validDuration)
    {
        // Act
        var movieDuration = MovieDuration.Create(validDuration);

        // Assert
        Assert.NotNull(movieDuration);
        Assert.Equal(validDuration, movieDuration.Value);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-90)]
    public void Create_InvalidDuration_ThrowsArgumentException(int invalidDuration)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => MovieDuration.Create(invalidDuration));
    }
}