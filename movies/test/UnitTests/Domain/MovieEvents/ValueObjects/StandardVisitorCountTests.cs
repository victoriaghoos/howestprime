using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

namespace UnitTests.Domain.MovieEvents.ValueObjects;

public class StandardVisitorCountTests
{
    [Theory]
    [InlineData(0)]
    [InlineData(1)]
    [InlineData(5)]
    [InlineData(10)]
    [InlineData(100)]
    public void Constructor_ValidNonNegativeValue_ReturnsStandardVisitorCount(int validValue)
    {
        // Act
        var standardVisitorCount = new StandardVisitorCount(validValue);

        // Assert
        Assert.NotNull(standardVisitorCount);
        Assert.Equal(validValue, standardVisitorCount.Value);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(-5)]
    [InlineData(-100)]
    public void Constructor_NegativeValue_ThrowsArgumentException(int negativeValue)
    {
        // Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => new StandardVisitorCount(negativeValue));
        Assert.Contains("Value cannot be negative", exception.Message);
    }

    [Fact]
    public void Equals_SameValues_ReturnsTrue()
    {
        // Arrange
        var count1 = new StandardVisitorCount(5);
        var count2 = new StandardVisitorCount(5);

        // Act & Assert
        Assert.Equal(count1, count2);
        Assert.True(count1 == count2);
    }

    [Fact]
    public void Equals_DifferentValues_ReturnsFalse()
    {
        // Arrange
        var count1 = new StandardVisitorCount(5);
        var count2 = new StandardVisitorCount(3);

        // Act & Assert
        Assert.NotEqual(count1, count2);
        Assert.False(count1 == count2);
        Assert.True(count1 != count2);
    }

    [Fact]
    public void GetHashCode_SameValues_ReturnsSameHashCode()
    {
        // Arrange
        var count1 = new StandardVisitorCount(7);
        var count2 = new StandardVisitorCount(7);

        // Act & Assert
        Assert.Equal(count1.GetHashCode(), count2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Arrange
        var count = new StandardVisitorCount(5);

        // Act & Assert
        Assert.NotNull(count.ToString());
        Assert.Contains("5", count.ToString());
    }

    [Fact]
    public void StandardVisitorCount_RecordMethods_AreCovered()
    {
        // Arrange
        var count1 = new StandardVisitorCount(8);
        var count2 = new StandardVisitorCount(8);

        // 1. Covers invisible Equals() and == / != operators
        Assert.Equal(count1, count2);
        Assert.True(count1 == count2);
        Assert.False(count1 != count2);

        // 2. Covers invisible GetHashCode()
        Assert.Equal(count1.GetHashCode(), count2.GetHashCode());

        // 3. Covers invisible PrintMembers() / ToString()
        Assert.NotNull(count1.ToString());

        // 4. Covers invisible Copy Constructor (<Clone>$)
        var countCopy = count1 with { };
        Assert.NotNull(countCopy);
        Assert.NotSame(count1, countCopy);
        Assert.Equal(count1, countCopy);
    }
}
