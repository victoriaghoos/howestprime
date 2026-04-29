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
    [Fact]
    public void Equals_SameTitles_ReturnsTrue()
    {
        // Act
        var title1 = MovieTitle.Create("Inception");
        var title2 = MovieTitle.Create("Inception");

        // Assert 
        Assert.Equal(title1, title2);
        Assert.True(title1 == title2);
    }

    [Fact]
    public void GetHashCode_SameTitles_ReturnsSameHashCode()
    {
        // Act
        var title1 = MovieTitle.Create("The Matrix");
        var title2 = MovieTitle.Create("The Matrix");

        // Assert 
        Assert.Equal(title1.GetHashCode(), title2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var title = MovieTitle.Create("Avatar");

        // Assert 
        Assert.Contains("Avatar", title.ToString());
    }

    [Fact]
    public void MovieTitle_RecordMethods_AreCovered()
    {
        // Arrange
        var title1 = MovieTitle.Create("Inception");
        var title2 = MovieTitle.Create("Inception");

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(title1, title2);
        Assert.True(title1 == title2);
        Assert.False(title1 != title2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(title1.GetHashCode(), title2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(title1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var titleCopy = title1 with { }; 
        Assert.NotNull(titleCopy);
        Assert.NotSame(title1, titleCopy); 
    }
}