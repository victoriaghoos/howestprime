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

    [Theory]
    [InlineData(null)][InlineData("")]
    [InlineData(" ")]
    public void Create_EmptyOrNullUrl_ThrowsArgumentException(string emptyUrl)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => PosterUrl.Create(emptyUrl));
    }

    [Fact]
    public void Equals_SameUrls_ReturnsTrue()
    {
        // Act
        var url1 = PosterUrl.Create("https://example.com/poster.jpg");
        var url2 = PosterUrl.Create("https://example.com/poster.jpg");

        // Assert
        Assert.Equal(url1, url2);
        Assert.True(url1 == url2);
    }
    
    [Fact]
    public void GetHashCode_SameUrls_ReturnsSameHashCode()
    {
        // Act
        var url1 = PosterUrl.Create("https://example.com/poster.jpg");
        var url2 = PosterUrl.Create("https://example.com/poster.jpg");

        // Assert
        Assert.Equal(url1.GetHashCode(), url2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var url = PosterUrl.Create("https://example.com/poster.jpg");

        // Assert
        Assert.Contains("https://example.com/poster.jpg", url.ToString());
    }

    [Fact]
    public void Equals_DifferentUrls_ReturnsFalse()
    {
        // Arrange
        var url1 = PosterUrl.Create("https://example.com/poster1.jpg");
        var url2 = PosterUrl.Create("https://example.com/poster2.jpg");

        // Act & Assert
        Assert.NotEqual(url1, url2); 
        Assert.False(url1 == url2);  
        Assert.True(url1 != url2);   
    }

    [Fact]
    public void Clone_WithExpression_TriggersHiddenCopyConstructor()
    {
        // Arrange
        var url = PosterUrl.Create("https://example.com/poster.jpg");

        // Act
        var clone = url with { };

        // Assert
        Assert.Equal(url, clone);
        Assert.NotSame(url, clone); 
    }
}