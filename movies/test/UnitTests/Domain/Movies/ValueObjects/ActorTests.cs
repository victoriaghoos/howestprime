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
    [Fact]
    public void Actor_RecordMethods_AreCovered()
    {
        // Arrange
        var actor1 = Actor.Create("Tom Hanks");
        var actor2 = Actor.Create("Tom Hanks");

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(actor1, actor2);
        Assert.True(actor1 == actor2);
        Assert.False(actor1 != actor2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(actor1.GetHashCode(), actor2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(actor1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var actorCopy = actor1 with { }; 
        Assert.NotNull(actorCopy);
        Assert.NotSame(actor1, actorCopy); 
    }
}