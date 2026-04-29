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

    [Fact]
    public void Genre_RecordMethods_AreCovered()
    {
        // Arrange
        var genre1 = Genre.Create("Action");
        var genre2 = Genre.Create("Action");

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(genre1, genre2);
        Assert.True(genre1 == genre2);
        Assert.False(genre1 != genre2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(genre1.GetHashCode(), genre2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(genre1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var genreCopy = genre1 with { }; 
        Assert.NotNull(genreCopy);
        Assert.NotSame(genre1, genreCopy); 
    }
}