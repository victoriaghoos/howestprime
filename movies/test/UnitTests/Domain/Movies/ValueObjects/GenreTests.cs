using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class GenreTests
{
    [Fact]
    public void Create_ValidName_ReturnsGenre()
    {
        // Arrange
        var validName = "Action";

        // Act
        var genre = Genre.Create(validName);

        // Assert
        Assert.NotNull(genre);
        Assert.Equal(validName, genre.Value);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Create_InvalidName_ThrowsArgumentException(string invalidName)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => Genre.Create(invalidName));
    }
}