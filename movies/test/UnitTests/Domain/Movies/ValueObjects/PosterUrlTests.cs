using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class PosterUrlTests
{
    [Fact]
    public void Create_ValidUrl_ReturnsPosterUrl()
    {
        // Arrange
        var validUrl = "https://example.com/poster.jpg";

        // Act
        var posterUrl = PosterUrl.Create(validUrl);

        // Assert
        Assert.NotNull(posterUrl);
        Assert.Equal(validUrl, posterUrl.Value);
    }

    [Fact]
    public void Create_InvalidUrl_ThrowsArgumentException()
    {
        // Arrange
        var invalidUrl = "not-a-valid-url";

        // Act & Assert
        Assert.Throws<ArgumentException>(() => PosterUrl.Create(invalidUrl));
    }
}