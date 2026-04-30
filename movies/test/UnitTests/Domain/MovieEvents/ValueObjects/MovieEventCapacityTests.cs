using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

namespace UnitTests.Domain.MovieEvents.ValueObjects;

public class MovieEventCapacityTests
{
    [Fact]
    public void Create_ValidCapacity_ReturnsMovieEventCapacity()
    {
        // Arrange
        var validCapacity = 100;

        // Act
        var eventCapacity = MovieEventCapacity.Create(validCapacity);

        // Assert
        Assert.NotNull(eventCapacity);
        Assert.Equal(validCapacity, eventCapacity.Value);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-100)]
    public void Create_InvalidCapacity_ThrowsArgumentException(int invalidCapacity)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => MovieEventCapacity.Create(invalidCapacity));
    }

    [Fact]
    public void Equals_SameCapacities_ReturnsTrue()
    {
        // Act
        var capacity1 = MovieEventCapacity.Create(150);
        var capacity2 = MovieEventCapacity.Create(150);

        // Assert 
        Assert.Equal(capacity1, capacity2);
        Assert.True(capacity1 == capacity2);
    }

    [Fact]
    public void GetHashCode_SameCapacities_ReturnsSameHashCode()
    {
        // Act
        var capacity1 = MovieEventCapacity.Create(200);
        var capacity2 = MovieEventCapacity.Create(200);

        // Assert 
        Assert.Equal(capacity1.GetHashCode(), capacity2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var capacity = MovieEventCapacity.Create(120);

        // Assert 
        Assert.Contains("120", capacity.ToString());
    }

    [Fact]
    public void MovieEventCapacity_RecordMethods_AreCovered()
    {
        // Arrange
        var capacity1 = MovieEventCapacity.Create(50);
        var capacity2 = MovieEventCapacity.Create(50);

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(capacity1, capacity2);
        Assert.True(capacity1 == capacity2);
        Assert.False(capacity1 != capacity2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(capacity1.GetHashCode(), capacity2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(capacity1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var capacityCopy = capacity1 with { }; 
        Assert.NotNull(capacityCopy);
        Assert.NotSame(capacity1, capacityCopy); 
    }
}