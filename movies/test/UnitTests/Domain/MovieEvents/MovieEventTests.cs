using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.MovieEvents.Events;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Rooms;
using System.Reflection;
using System.Runtime.Serialization;

namespace UnitTests.Domain.MovieEvents;

public class MovieEventTests
{
    private static Showtime CreateShowtimeWithoutFactoryValidation(DateTime value)
    {
        var showtime = (Showtime)FormatterServices.GetUninitializedObject(typeof(Showtime));
        typeof(Showtime)
            .GetField("<Value>k__BackingField", BindingFlags.Instance | BindingFlags.NonPublic)!
            .SetValue(showtime, value);

        return showtime;
    }

    [Fact]
    public void Create_InitializesWithCorrectState()
    {
        var movieId = new MovieId(Guid.NewGuid());
        var roomId = new RoomId(Guid.NewGuid());

        var validTime = DateTime.Today.AddDays(1).AddHours(15);
        var showtime = Showtime.Create(validTime);
        var capacity = MovieEventCapacity.Create(150);

        // Act
        var movieEvent = MovieEvent.Create(movieId, roomId, showtime, capacity);

        // Assert
        Assert.NotNull(movieEvent);

        Assert.NotEqual(default(MovieEventId), movieEvent.Id);

        Assert.Equal(movieId, movieEvent.MovieId);
        Assert.Equal(roomId, movieEvent.RoomId);
        Assert.Equal(showtime, movieEvent.Showtime);
        Assert.Equal(capacity, movieEvent.Capacity);

        Assert.Equal(0, movieEvent.Visitors);
        Assert.Empty(movieEvent.Bookings);

        var exception = Record.Exception(() => movieEvent.ValidateState());
        Assert.Null(exception);
    }

    [Fact]
    public void ChangeMovie_ValidMovieId_UpdatesMovieId()
    {
        var initialMovieId = new MovieId(Guid.NewGuid());
        var roomId = new RoomId(Guid.NewGuid());
        var validTime = DateTime.Today.AddDays(1).AddHours(15);
        var showtime = Showtime.Create(validTime);
        var capacity = MovieEventCapacity.Create(150);

        var movieEvent = MovieEvent.Create(initialMovieId, roomId, showtime, capacity);

        var newMovieId = new MovieId(Guid.NewGuid());

        // Act
        movieEvent.ChangeMovie(newMovieId);

        // Assert
        Assert.Equal(newMovieId, movieEvent.MovieId);
    }

    [Fact]
    public void MovieEventId_Equality_WorksCorrectly()
    {
        var guid = Guid.NewGuid();
        var id1 = new MovieEventId(guid);
        var id2 = new MovieEventId(guid);
        var id3 = new MovieEventId(Guid.NewGuid());

        // Act & Assert
        Assert.Equal(id1, id2);
        Assert.True(id1 == id2);
        Assert.False(id1 != id2);
        
        Assert.NotEqual(id1, id3);
        Assert.False(id1 == id3);
        Assert.True(id1 != id3);

        Assert.Equal(id1.GetHashCode(), id2.GetHashCode());
    }

    [Fact]
    public void PrivateConstructor_ForEFCore_CanBeInvoked_AndInitializesDefault()
    {
        var movieEvent = (MovieEvent)Activator.CreateInstance(typeof(MovieEvent), nonPublic: true)!;

        // Assert
        Assert.NotNull(movieEvent);
        Assert.Equal(default(MovieEventId), movieEvent.Id);

        Assert.Equal(default(MovieId), movieEvent.MovieId);
        Assert.Equal(default(RoomId), movieEvent.RoomId);

        Assert.Null(movieEvent.Showtime);
        Assert.Null(movieEvent.Capacity);
    }

    [Fact]
    public void Book_HappyPath_AddsBooking_IncrementsVisitors_RaisesEvent()
    {
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var capacity = MovieEventCapacity.Create(150);
        var movieEvent = MovieEvent.Create(new MovieId(Guid.NewGuid()), new RoomId(Guid.NewGuid()), showtime, capacity);

        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(1);

        // Act
        var bookingId = movieEvent.Book(standardVisitors, discountVisitors, "Room A");

        // Assert
        Assert.Single(movieEvent.Bookings);
        Assert.Equal(bookingId, movieEvent.Bookings[0].Id);
        Assert.Equal(3, movieEvent.Visitors);

        var domainEvent = Assert.Single(movieEvent.DomainEvents);
        var bookingOpened = Assert.IsType<BookingOpened>(domainEvent);
        Assert.Equal(bookingId.Value, bookingOpened.BookingId);
        Assert.Equal(3, bookingOpened.SeatNumbers.Count);
    }

    [Fact]
    public void Book_ZeroVisitors_ThrowsArgumentException()
    {
        // Arrange
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var movieEvent = MovieEvent.Create(new MovieId(Guid.NewGuid()), new RoomId(Guid.NewGuid()), showtime, MovieEventCapacity.Create(150));
        
        var standardVisitors = new StandardVisitorCount(0);
        var discountVisitors = new DiscountVisitorCount(0);

        // Act & Assert
        Assert.Throws<ArgumentException>(() => movieEvent.Book(standardVisitors, discountVisitors, "Room A"));
    }

    [Fact]
    public void Book_ExceedsCapacity_ThrowsArgumentException()
    {
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var capacity = MovieEventCapacity.Create(2);
        var movieEvent = MovieEvent.Create(new MovieId(Guid.NewGuid()), new RoomId(Guid.NewGuid()), showtime, capacity);

        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(1);

        // Act & Assert
        var ex = Assert.Throws<ArgumentException>(() => movieEvent.Book(standardVisitors, discountVisitors, "Room A"));
        Assert.Equal("The total number of visitors exceeds the room capacity.", ex.Message);
    }

    [Theory]
    [InlineData(15)]
    public void Book_Outside14Days_Future_Showtime_ThrowsArgumentException(int daysOffset)
    {
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(daysOffset).AddHours(15));
        var movieEvent = MovieEvent.Create(new MovieId(Guid.NewGuid()), new RoomId(Guid.NewGuid()), showtime, MovieEventCapacity.Create(150));

        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(0);

        // Act & Assert
        var ex = Assert.Throws<ArgumentException>(() => movieEvent.Book(standardVisitors, discountVisitors, "Room A"));
        Assert.Contains("takes place within the next 14 days", ex.Message);
    }

    [Fact]
    public void Book_Outside14Days_Past_Showtime_ThrowsArgumentException()
    {
        var showtime = CreateShowtimeWithoutFactoryValidation(DateTime.UtcNow.AddDays(-1).Date.AddHours(15));
        var movieEvent = MovieEvent.Create(new MovieId(Guid.NewGuid()), new RoomId(Guid.NewGuid()), showtime, MovieEventCapacity.Create(150));

        var standardVisitors = new StandardVisitorCount(2);
        var discountVisitors = new DiscountVisitorCount(0);

        var ex = Assert.Throws<ArgumentException>(() => movieEvent.Book(standardVisitors, discountVisitors, "Room A"));
        Assert.Contains("takes place within the next 14 days", ex.Message);
    }

    [Fact]
    public void Book_MultipleBookings_CumulativeVisitors()
    {
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var movieEvent = MovieEvent.Create(new MovieId(Guid.NewGuid()), new RoomId(Guid.NewGuid()), showtime, MovieEventCapacity.Create(150));

        var standardVisitors1 = new StandardVisitorCount(2);
        var discountVisitors1 = new DiscountVisitorCount(0);

        var standardVisitors2 = new StandardVisitorCount(1);
        var discountVisitors2 = new DiscountVisitorCount(2);

        // Act
        movieEvent.Book(standardVisitors1, discountVisitors1, "Room A");
        movieEvent.Book(standardVisitors2, discountVisitors2, "Room A");

        // Assert
        Assert.Equal(2, movieEvent.Bookings.Count);
        Assert.Equal(5, movieEvent.Visitors);
    }

    [Fact]
    public void MovieEventId_ValueProperty_IsRetrievedCorrectly()
    {
        // Arrange
        var guid = Guid.NewGuid();
        var id = new MovieEventId(guid);

        // Act
        var value = id.Value; 

        // Assert
        Assert.Equal(guid, value);
    }

    [Fact]
    public void MovieEventId_ToString_TriggersHiddenPrintMembers()
    {
        // Arrange
        var guid = Guid.NewGuid();
        var id = new MovieEventId(guid);

        // Act
        var result = id.ToString(); 

        // Assert
        Assert.Contains("MovieEventId", result);
        Assert.Contains(guid.ToString(), result);
    }
}