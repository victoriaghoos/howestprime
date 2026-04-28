using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class ReleaseYearTests
{
    [Theory]
    [InlineData(1990)]
    [InlineData(2023)]
    public void Create_ValidYear_ReturnsReleaseYear(int validYear)
    {
        // Act
        var releaseYear = ReleaseYear.Create(validYear);

        // Assert
        Assert.NotNull(releaseYear);
        Assert.Equal(validYear, releaseYear.Value);
    }

    [Fact]
    public void Create_FutureYear_ThrowsArgumentException()
    {
        // Arrange
        int futureYear = DateTime.UtcNow.Year + 1;

        // Act & Assert
        Assert.Throws<ArgumentException>(() => ReleaseYear.Create(futureYear));
    }
}