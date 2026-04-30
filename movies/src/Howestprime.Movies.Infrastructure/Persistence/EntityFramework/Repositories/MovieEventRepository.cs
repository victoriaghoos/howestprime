using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration;

namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Repositories;

public sealed class MovieEventRepository(DomainDbContext context)
    : EfCoreGenericRepository<MovieEvent, MovieEventId>(context), IMovieEventRepository
{
    public Task<MovieEvent?> ByShowtimeAndRoomID(Showtime showtime, RoomId roomId)
    {
        return Task.FromResult(
            _context.Set<MovieEvent>()
                .FirstOrDefault(movieEvent =>
                    movieEvent.Showtime == showtime && movieEvent.RoomId == roomId)
        );
    }
}