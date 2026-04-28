using System;
using Xunit;
using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class MovieTitleTests
{
    [Fact]
    public void Create_ValidTitle_ReturnsMovieTitle()
    {
        // Arrange
        var validTitle = "Inception";

        // Act
        var movieTitle = MovieTitle.Create(validTitle);

        // Assert
        Assert.NotNull(movieTitle);
        Assert.Equal(validTitle, movieTitle.Value);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Create_InvalidTitle_ThrowsArgumentException(string invalidTitle)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => MovieTitle.Create(invalidTitle));
    }
}