using Howestprime.Movies.Domain.Shared;

namespace UnitTests.Domain.Shared;

public sealed class AssertsTests
{
    [Fact]
    public void EnsureNotEmpty_WithEmptyString_ShouldThrow()
    {
        // Arrange
        const string value = "";

        // Act
        Action act = () => Asserts.EnsureNotEmpty(value);

        // Assert
        Assert.Throws<ArgumentException>(act);
    }

    [Fact]
    public void EnsureNotEmpty_WithWhitespaceString_ShouldThrow()
    {
        // Arrange
        const string value = "   ";

        // Act
        Action act = () => Asserts.EnsureNotEmpty(value);

        // Assert
        Assert.Throws<ArgumentException>(act);
    }

    [Fact]
    public void EnsureNotEmpty_WithNullObject_ShouldThrow()
    {
        // Arrange
        object? value = null;

        // Act
        Action act = () => Asserts.EnsureNotEmpty(value!);

        // Assert
        Assert.Throws<ArgumentException>(act);
    }

    [Fact]
    public void EnsureNotEmpty_WithValidString_ShouldNotThrow()
    {
        // Arrange
        const string value = "ok";

        // Act
        Action act = () => Asserts.EnsureNotEmpty(value);

        // Assert
        Assert.Null(Record.Exception(act));
    }

    [Fact]
    public void EnsureNotEmpty_WithValidObject_ShouldNotThrow()
    {
        // Arrange
        object value = new();

        // Act
        Action act = () => Asserts.EnsureNotEmpty(value);

        // Assert
        Assert.Null(Record.Exception(act));
    }

    [Fact]
    public void EnsureGreaterThan_WithValueLessThanThreshold_ShouldThrow()
    {
        // Arrange
        int value = 5;
        int threshold = 10;

        // Act
        Action act = () => Asserts.EnsureGreaterThan(value, threshold);

        // Assert
        Assert.Throws<ArgumentException>(act);
    }

    [Fact]
    public void EnsureGreaterThan_WithValueEqualToThreshold_ShouldThrow()
    {
        // Arrange
        int value = 10;
        int threshold = 10;

        // Act
        Action act = () => Asserts.EnsureGreaterThan(value, threshold);

        // Assert
        Assert.Throws<ArgumentException>(act);
    }
    
    [Fact]
    public void EnsureGreaterThan_WithValueGreaterThanThreshold_ShouldNotThrow()
    {
        // Arrange
        int value = 15;
        int threshold = 10;

        // Act
        Action act = () => Asserts.EnsureGreaterThan(value, threshold);

        // Assert
        Assert.Null(Record.Exception(act));
    }

    [Fact]
    public void EnsureNotNegative_WithNegativeValue_ShouldThrow()
    {
        // Arrange
        int value = -1;

        // Act
        Action act = () => Asserts.EnsureNotNegative(value);

        // Assert
        Assert.Throws<ArgumentException>(act);
    }
    
    [Fact]
    public void EnsureNotNegative_WithZero_ShouldNotThrow()
    {
        // Arrange
        int value = 0;

        // Act
        Action act = () => Asserts.EnsureNotNegative(value);

        // Assert
        Assert.Null(Record.Exception(act));
    }

    [Fact]
    public void EnsureNotNegative_WithPositiveValue_ShouldNotThrow()
    {
        // Arrange
        int value = 10;

        // Act
        Action act = () => Asserts.EnsureNotNegative(value);

        // Assert
        Assert.Null(Record.Exception(act));
    }
}
