using System;
using Xunit;
using Howestprime.Movies.Domain.Rooms.ValueObjects;

namespace UnitTests.Domain.Rooms.ValueObjects;

public class RoomCapacityTests
{
    [Fact]
    public void Create_ValidCapacity_ReturnsRoomCapacity()
    {
        // Arrange
        var validCapacity = 150;

        // Act
        var roomCapacity = RoomCapacity.Create(validCapacity);

        // Assert
        Assert.NotNull(roomCapacity);
        Assert.Equal(validCapacity, roomCapacity.Value);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(-100)]
    public void Create_InvalidCapacity_ThrowsArgumentException(int invalidCapacity)
    {
        // Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => RoomCapacity.Create(invalidCapacity));
        
        Assert.Contains("Capacity must be greater than 0.", exception.Message);
    }
    
    [Fact]
    public void Equals_SameCapacities_ReturnsTrue()
    {
        // Act
        var capacity1 = RoomCapacity.Create(100);
        var capacity2 = RoomCapacity.Create(100);

        // Assert 
        Assert.Equal(capacity1, capacity2);
        Assert.True(capacity1 == capacity2);
    }

    [Fact]
    public void GetHashCode_SameCapacities_ReturnsSameHashCode()
    {
        // Act
        var capacity1 = RoomCapacity.Create(200);
        var capacity2 = RoomCapacity.Create(200);

        // Assert 
        Assert.Equal(capacity1.GetHashCode(), capacity2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Act
        var capacity = RoomCapacity.Create(120);

        // Assert 
        Assert.Contains("120", capacity.ToString());
    }

    [Fact]
    public void RoomCapacity_RecordMethods_AreCovered()
    {
        // Arrange
        var capacity1 = RoomCapacity.Create(50);
        var capacity2 = RoomCapacity.Create(50);

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(capacity1, capacity2);
        Assert.True(capacity1 == capacity2);
        Assert.False(capacity1 != capacity2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(capacity1.GetHashCode(), capacity2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(capacity1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af
        var capacityCopy = capacity1 with { }; 
        Assert.NotNull(capacityCopy);
        Assert.NotSame(capacity1, capacityCopy); 
    }
}