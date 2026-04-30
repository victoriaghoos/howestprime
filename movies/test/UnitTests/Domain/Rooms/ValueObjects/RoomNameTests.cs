using Howestprime.Movies.Domain.Rooms.ValueObjects;

namespace UnitTests.Domain.Rooms.ValueObjects;

public class RoomNameTests
{
    [Fact]
    public void Create_ValidName_ReturnsRoomName()
    {
        // Arrange
        var validName = "Zaal 1";

        // Act
        var roomName = RoomName.Create(validName);

        // Assert
        Assert.NotNull(roomName);
        Assert.Equal(validName, roomName.Value);
    }

    [Theory]
    [InlineData(null)][InlineData("")]
    [InlineData(" ")]
    public void Create_InvalidName_ThrowsArgumentException(string invalidName)
    {
        Assert.Throws<ArgumentException>(() => RoomName.Create(invalidName));
    }

    [Fact]
    public void Equals_SameNames_ReturnsTrue()
    {
        // Act
        var name1 = RoomName.Create("IMAX");
        var name2 = RoomName.Create("IMAX");

        // Assert 
        Assert.Equal(name1, name2);
        Assert.True(name1 == name2);
    }

    [Fact]
    public void GetHashCode_SameNames_ReturnsSameHashCode()
    {
        // Act
        var name1 = RoomName.Create("VIP Room");
        var name2 = RoomName.Create("VIP Room");

        // Assert 
        Assert.Equal(name1.GetHashCode(), name2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var name = RoomName.Create("Zaal 3");

        // Assert 
        Assert.Contains("Zaal 3", name.ToString());
    }

    [Fact]
    public void RoomName_RecordMethods_AreCovered()
    {
        // Arrange
        var name1 = RoomName.Create("Zaal 1");
        var name2 = RoomName.Create("Zaal 1");

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(name1, name2);
        Assert.True(name1 == name2);
        Assert.False(name1 != name2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(name1.GetHashCode(), name2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(name1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af!
        var nameCopy = name1 with { }; 
        Assert.NotNull(nameCopy);
        Assert.NotSame(name1, nameCopy); 
    }
}