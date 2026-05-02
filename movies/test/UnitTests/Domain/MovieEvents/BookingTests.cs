using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.MovieEvents.Enums;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Rooms;

namespace UnitTests.Domain.MovieEvents;

public class BookingTests
{
    private MovieEvent CreateValidMovieEvent()
    {
        var movieId = new MovieId(Guid.NewGuid());
        var roomId = new RoomId(Guid.NewGuid());
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var capacity = MovieEventCapacity.Create(150);
        
        return MovieEvent.Create(movieId, roomId, showtime, capacity);
    }

    [Fact]
    public void Create_SetsBookingStatusOpen_AndPaymentStatusPending()
    {
        // Arrange
        var movieEvent = CreateValidMovieEvent();
        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(1);

        // Act 
        movieEvent.Book(standardVisitors, discountVisitors, "Room A");

        var booking = movieEvent.Bookings.Single();

        // Assert
        Assert.NotNull(booking);
        Assert.Equal(BookingStatus.Open, booking.BookingStatus);
        Assert.Equal(PaymentStatus.Pending, booking.PaymentStatus);
    }

    [Fact]
    public void Create_PreservesSeatNumbers_LengthMatchesVisitors()
    {
        // Arrange
        var movieEvent = CreateValidMovieEvent();
        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(1);

        // Act
        movieEvent.Book(standardVisitors, discountVisitors, "Room A");
        var booking = movieEvent.Bookings.Single();

        // Assert
        Assert.Equal(3, booking.SeatNumbers.Count);
        Assert.Contains("1", booking.SeatNumbers);
        Assert.Contains("2", booking.SeatNumbers);
        Assert.Contains("3", booking.SeatNumbers);
    }

    [Fact]
    public void ValidateState_WhenImplemented_ChecksInvariants()
    {
        // Arrange
        var movieEvent = CreateValidMovieEvent();
        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(1);

        movieEvent.Book(standardVisitors, discountVisitors, "Room A");
        var booking = movieEvent.Bookings.Single();

        // Act & Assert
        var exception = Record.Exception(new Action(() => booking.ValidateState()));
        
        Assert.Null(exception);
    }
}