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
    [Fact]
    public void Equals_SameYears_ReturnsTrue()
    {
        // Act
        var year1 = ReleaseYear.Create(2020);
        var year2 = ReleaseYear.Create(2020);

        // Assert
        Assert.Equal(year1, year2);
        Assert.True(year1 == year2);
    }

    [Fact]
    public void GetHashCode_SameYears_ReturnsSameHashCode()
    {
        // Act
        var year1 = ReleaseYear.Create(2022);
        var year2 = ReleaseYear.Create(2022);

        // Assert
        Assert.Equal(year1.GetHashCode(), year2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var year = ReleaseYear.Create(1999);

        // Assert
        Assert.Contains("1999", year.ToString());
    }
}