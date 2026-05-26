using Microsoft.EntityFrameworkCore;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration;

// EF Core repository implementation for MovieEvent aggregates.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Repositories;

public sealed class MovieEventRepository(DomainDbContext context)
    : EfCoreGenericRepository<MovieEvent, MovieEventId>(context), IMovieEventRepository
{
    public async Task<MovieEvent?> ByShowtimeAndRoomID(Showtime showtime, RoomId roomId)
    {
        return await _context.Set<MovieEvent>()
            .FirstOrDefaultAsync(movieEvent =>
                movieEvent.Showtime == showtime && movieEvent.RoomId == roomId);
    }
}