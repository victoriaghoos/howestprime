using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Rooms;

namespace UnitTests.Domain.MovieEvents;

public class MovieEventTests
{
    [Fact]
    public void Create_ValidMovieEventData_CreatesMovieEventSuccessfully()
    {
        // Arrange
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
        
        var exception = Record.Exception(() => movieEvent.ValidateState());
        Assert.Null(exception);
    }

    [Fact]
    public void ChangeMovie_ValidMovieId_UpdatesMovieId()
    {
        // Arrange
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
        // Arrange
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
        // Arrange & Act
        var movieEvent = (MovieEvent)Activator.CreateInstance(typeof(MovieEvent), nonPublic: true)!;

        // Assert
        Assert.NotNull(movieEvent);
        Assert.Equal(default(MovieEventId), movieEvent.Id);

        Assert.Equal(default(MovieId), movieEvent.MovieId);
        Assert.Equal(default(RoomId), movieEvent.RoomId);
        
        Assert.Null(movieEvent.Showtime);
        Assert.Null(movieEvent.Capacity);
    }
}