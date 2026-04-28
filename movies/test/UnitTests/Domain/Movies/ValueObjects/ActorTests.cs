using Howestprime.Movies.Domain.Movies.ValueObjects;

namespace UnitTests.Domain.Movies.ValueObjects;

public class ActorTests
{
    [Fact]
    public void Create_ValidName_ReturnsActor()
    {
        // Arrange
        var validName = "Tom Hanks";

        // Act
        var actor = Actor.Create(validName);

        // Assert
        Assert.NotNull(actor);
        Assert.Equal(validName, actor.Value);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Create_InvalidName_ThrowsArgumentException(string invalidName)
    {
        // Act & Assert
        Assert.Throws<ArgumentException>(() => Actor.Create(invalidName));
    }
}