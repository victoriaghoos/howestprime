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

    [Fact]
    public void Equals_SameDurations_ReturnsTrue()
    {
        // Act
        var duration1 = MovieDuration.Create(120);
        var duration2 = MovieDuration.Create(120);

        // Assert
        Assert.Equal(duration1, duration2);
        Assert.True(duration1 == duration2);
    }

    [Fact]
    public void GetHashCode_SameDurations_ReturnsSameHashCode()
    {
        // Act
        var duration1 = MovieDuration.Create(90);
        var duration2 = MovieDuration.Create(90);

        // Assert 
        Assert.Equal(duration1.GetHashCode(), duration2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var duration = MovieDuration.Create(150);

        // Assert 
        Assert.Contains("150", duration.ToString());
    }

    [Fact]
    public void MovieDuration_RecordMethods_AreCovered()
    {
        // Arrange
        var duration1 = MovieDuration.Create(120);
        var duration2 = MovieDuration.Create(120);

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(duration1, duration2);
        Assert.True(duration1 == duration2);
        Assert.False(duration1 != duration2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(duration1.GetHashCode(), duration2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(duration1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var durationCopy = duration1 with { }; 
        Assert.NotNull(durationCopy);
        Assert.NotSame(duration1, durationCopy); 
    }
}