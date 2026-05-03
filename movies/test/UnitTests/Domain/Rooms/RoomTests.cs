using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.Rooms.ValueObjects;

namespace UnitTests.Domain.Rooms;

public class RoomTests
{
    [Fact]
    public void Create_ValidRoomData_CreatesRoomSuccessfully()
    {
        // Arrange
        var id = new RoomId(Guid.NewGuid());
        var name = RoomName.Create("IMAX Zaal");
        var capacity = RoomCapacity.Create(250);

        // Act
        var room = Room.Create(name, capacity, id);

        // Assert
        Assert.NotNull(room);
        Assert.Equal(id, room.Id); 
        Assert.Equal(name, room.Name);
        Assert.Equal(capacity, room.Capacity);
        
        var exception = Record.Exception(() => room.ValidateState());
        Assert.Null(exception);
    }

    [Fact]
    public void RoomId_Equality_WorksCorrectly()
    {
        // Arrange
        var guid = Guid.NewGuid();
        var roomId1 = new RoomId(guid);
        var roomId2 = new RoomId(guid);
        var roomId3 = new RoomId(Guid.NewGuid());

        // Act & Assert
        Assert.Equal(roomId1, roomId2);
        Assert.True(roomId1 == roomId2);
        Assert.False(roomId1 != roomId2);
        
        Assert.NotEqual(roomId1, roomId3);
        Assert.False(roomId1 == roomId3);
        Assert.True(roomId1 != roomId3);
        
        Assert.Equal(roomId1.GetHashCode(), roomId2.GetHashCode());
    }

    [Fact]
    public void PrivateConstructor_ForEFCore_CanBeInvoked_AndInitializesDefault()
    {
        // Arrange & Act
        var room = (Room)Activator.CreateInstance(typeof(Room), nonPublic: true)!;

        // Assert
        Assert.NotNull(room);
        Assert.Equal(default(RoomId), room.Id);
        
        Assert.Null(room.Name);
        Assert.Null(room.Capacity);
    }

    [Fact]
    public void RoomId_ValueProperty_IsRetrievedCorrectly()
    {
        // Arrange
        var guid = Guid.NewGuid();
        var roomId = new RoomId(guid);

        // Act
        var value = roomId.Value; // Triggert de verborgen 'get' methode van de property

        // Assert
        Assert.Equal(guid, value);
    }

    [Fact]
    public void RoomId_ToString_TriggersHiddenPrintMembers()
    {
        // Arrange
        var guid = Guid.NewGuid();
        var roomId = new RoomId(guid);

        // Act
        var result = roomId.ToString(); // Triggert de verborgen auto-generated ToString()

        // Assert
        Assert.Contains("RoomId", result);
        Assert.Contains(guid.ToString(), result);
    }
}