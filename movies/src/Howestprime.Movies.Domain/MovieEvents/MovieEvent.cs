using Howestprime.Movies.Domain.Shared;
using Howestprime.Movies.Domain.Movies; 
using Howestprime.Movies.Domain.Rooms;  
using Howestprime.Movies.Domain.MovieEvents.ValueObjects; 

namespace Howestprime.Movies.Domain.MovieEvents;

public readonly record struct MovieEventId(Guid Value) : IEntityId;

public class MovieEvent : AggregateRoot<MovieEventId>
{
    public MovieId MovieId { get; private set; } = default!;
    public RoomId RoomId { get; private set; } = default!;
    public Showtime Showtime { get; private set; } = default!;
    public MovieEventCapacity Capacity { get; private set; } = default!;

    private MovieEvent() : base(default) { }

    private MovieEvent(
        MovieEventId id,
        MovieId movieId,
        RoomId roomId,
        Showtime showtime,
        MovieEventCapacity capacity) : base(id)
    {
        MovieId = movieId;
        RoomId = roomId;
        Showtime = showtime;
        Capacity = capacity;
    }

    public static MovieEvent Create(
        MovieId movieId, 
        RoomId roomId, 
        Showtime showtime, 
        MovieEventCapacity capacity)
    {
        var movieEvent = new MovieEvent(
            EntityId.New<MovieEventId>(),
            movieId,
            roomId,
            showtime,
            capacity
        );

        // nog geen domein event
        return movieEvent;
    }

    public void ChangeMovie(MovieId newMovieId)
    {
        MovieId = newMovieId;
    }

    public override void ValidateState()
    {
        // geen extra interne statusvalidatie nodig op dit moment
    }
}