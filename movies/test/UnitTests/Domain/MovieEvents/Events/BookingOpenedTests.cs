using Howestprime.Movies.Domain.MovieEvents.Events;

namespace UnitTests.Domain.MovieEvents.Events;

public class BookingOpenedTests
{
    [Fact]
    public void Constructor_WithValidParameters_InitializesAllProperties()
    {
        // Arrange
        var bookingId = Guid.NewGuid();
        var movieId = Guid.NewGuid();
        var room = "Room A";
        var showtime = DateTime.UtcNow.AddDays(5);
        var standardVisitors = 2;
        var discountedVisitors = 1;
        var seatNumbers = new List<string> { "1", "2", "3" };

        // Act
        var bookingOpened = new BookingOpened(
            bookingId,
            movieId,
            room,
            showtime,
            standardVisitors,
            discountedVisitors,
            seatNumbers
        );

        // Assert
        Assert.Equal(bookingId, bookingOpened.BookingId);
        Assert.Equal(movieId, bookingOpened.MovieId);
        Assert.Equal(room, bookingOpened.Room);
        Assert.Equal(showtime, bookingOpened.Showtime);
        Assert.Equal(standardVisitors, bookingOpened.StandardVisitors);
        Assert.Equal(discountedVisitors, bookingOpened.DiscountedVisitors);
        Assert.Equal(seatNumbers, bookingOpened.SeatNumbers);
    }

    [Fact]
    public void Constructor_SetsEventNameCorrectly()
    {
        // Arrange
        var bookingId = Guid.NewGuid();
        var movieId = Guid.NewGuid();
        var seatNumbers = new List<string> { "1", "2" };

        // Act
        var bookingOpened = new BookingOpened(
            bookingId,
            movieId,
            "Room A",
            DateTime.UtcNow,
            1,
            0,
            seatNumbers
        );

        // Assert
        Assert.Contains("BookingOpened", bookingOpened.FQDN);
    }

    [Fact]
    public void Constructor_SetsAggregateNameCorrectly()
    {
        // Arrange
        var bookingId = Guid.NewGuid();
        var movieId = Guid.NewGuid();
        var seatNumbers = new List<string> { "1" };

        // Act
        var bookingOpened = new BookingOpened(
            bookingId,
            movieId,
            "Room B",
            DateTime.UtcNow,
            1,
            0,
            seatNumbers
        );

        // Assert
        Assert.Contains("MovieEvent", bookingOpened.FQDN);
    }

    [Fact]
    public void Constructor_WithMultipleSeatNumbers_PreservesList()
    {
        // Arrange
        var seatNumbers = new List<string> { "A1", "A2", "B1", "B2", "C1" };

        // Act
        var bookingOpened = new BookingOpened(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Room C",
            DateTime.UtcNow,
            3,
            2,
            seatNumbers
        );

        // Assert
        Assert.Equal(5, bookingOpened.SeatNumbers.Count);
        Assert.Contains("A1", bookingOpened.SeatNumbers);
        Assert.Contains("C1", bookingOpened.SeatNumbers);
    }

    [Fact]
    public void Constructor_WithZeroDiscountVisitors_InitializesCorrectly()
    {
        // Arrange
        var bookingOpened = new BookingOpened(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Room D",
            DateTime.UtcNow,
            5,
            0,
            new List<string> { "1", "2", "3", "4", "5" }
        );

        // Assert
        Assert.Equal(0, bookingOpened.DiscountedVisitors);
        Assert.Equal(5, bookingOpened.StandardVisitors);
    }

    [Fact]
    public void Constructor_InheritsFromBaseDomainEvent()
    {
        // Arrange
        var beforeCreation = DateTime.UtcNow;
        var seatNumbers = new List<string> { "1", "2" };

        // Act
        var bookingOpened = new BookingOpened(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "Room E",
            DateTime.UtcNow,
            1,
            1,
            seatNumbers
        );

        var afterCreation = DateTime.UtcNow;

        // Assert
        Assert.True(bookingOpened.OccurredOn >= beforeCreation && bookingOpened.OccurredOn <= afterCreation);
    }
}
