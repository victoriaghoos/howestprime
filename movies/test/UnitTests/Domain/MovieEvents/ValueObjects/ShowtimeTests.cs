using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

namespace UnitTests.Domain.MovieEvents.ValueObjects;

public class ShowtimeTests
{
    [Fact]
    public void Create_ValidFutureTime15h_ReturnsShowtime()
    {
        var futureTime15h = DateTime.Today.AddDays(1).AddHours(15);

        // Act
        var showtime = Showtime.Create(futureTime15h);

        // Assert
        Assert.NotNull(showtime);
        Assert.Equal(futureTime15h, showtime.Value);
    }

    [Fact]
    public void Create_ValidFutureTime19h_ReturnsShowtime()
    {
        var futureTime19h = DateTime.Today.AddDays(1).AddHours(19);

        // Act
        var showtime = Showtime.Create(futureTime19h);

        // Assert
        Assert.NotNull(showtime);
        Assert.Equal(futureTime19h, showtime.Value);
    }

    [Theory]
    [InlineData(14)]
    [InlineData(16)]
    [InlineData(20)]
    [InlineData(10)]
    public void Create_InvalidHour_ThrowsArgumentException(int invalidHour)
    {
        // Arrange
        var invalidTime = DateTime.Today.AddDays(1).AddHours(invalidHour);

        // Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => Showtime.Create(invalidTime));
        Assert.Contains("Time must be at 15h or 19h", exception.Message);
    }

    [Fact]
    public void Create_PastTime_ThrowsArgumentException()
    {
        // Arrange
        var pastTime = DateTime.Today.AddDays(-1).AddHours(15);

        // Act & Assert
        var exception = Assert.Throws<ArgumentException>(() => Showtime.Create(pastTime));
        Assert.Contains("must be in the future", exception.Message);
    }

    [Fact]
    public void Equals_SameTimes_ReturnsTrue()
    {
        // Arrange
        var time = DateTime.Today.AddDays(2).AddHours(15);
        var showtime1 = Showtime.Create(time);
        var showtime2 = Showtime.Create(time);

        // Act & Assert 
        Assert.Equal(showtime1, showtime2);
        Assert.True(showtime1 == showtime2);
    }

    [Fact]
    public void GetHashCode_SameTimes_ReturnsSameHashCode()
    {
        // Arrange
        var time = DateTime.Today.AddDays(3).AddHours(19);
        var showtime1 = Showtime.Create(time);
        var showtime2 = Showtime.Create(time);

        // Act & Assert 
        Assert.Equal(showtime1.GetHashCode(), showtime2.GetHashCode());
    }

    [Fact]
    public void ToString_ReturnsExpectedFormat()
    {
        // Arrange
        var time = DateTime.Today.AddDays(1).AddHours(15);
        var showtime = Showtime.Create(time);

        // Act & Assert 
        Assert.Contains(time.ToString(), showtime.ToString());
    }

    [Fact]
    public void Showtime_RecordMethods_AreCovered()
    {
        // Arrange
        var time = DateTime.Today.AddDays(5).AddHours(15);
        var showtime1 = Showtime.Create(time);
        var showtime2 = Showtime.Create(time);

        // 1. Dekt de onzichtbare Equals() en == / != operators af
        Assert.Equal(showtime1, showtime2);
        Assert.True(showtime1 == showtime2);
        Assert.False(showtime1 != showtime2);

        // 2. Dekt de onzichtbare GetHashCode() af
        Assert.Equal(showtime1.GetHashCode(), showtime2.GetHashCode());

        // 3. Dekt de onzichtbare PrintMembers() / ToString() af
        Assert.NotNull(showtime1.ToString());

        // 4. Dekt de onzichtbare Copy Constructor (<Clone>$) af
        var showtimeCopy = showtime1 with { }; 
        Assert.NotNull(showtimeCopy);
        Assert.NotSame(showtime1, showtimeCopy); 
    }
}