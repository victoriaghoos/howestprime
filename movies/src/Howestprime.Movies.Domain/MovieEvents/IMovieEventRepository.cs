using Howestprime.Movies.Domain.Shared;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

namespace Howestprime.Movies.Domain.MovieEvents;

public interface IMovieEventRepository : IRepository<MovieEvent, MovieEventId>
{
    Task<MovieEvent?> ByShowtimeAndRoomID(Showtime showtime, RoomId roomId);
}