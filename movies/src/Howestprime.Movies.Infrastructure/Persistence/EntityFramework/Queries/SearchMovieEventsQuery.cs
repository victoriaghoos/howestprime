using Microsoft.EntityFrameworkCore;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration;

// Query implementation for searching movie events by time range.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Queries;

public sealed class SearchMovieEventsQuery(QueryDbContext context) : ISearchMovieEventsQuery
{
    public async Task<IReadOnlyList<MovieEventData>> Fetch(MovieEventDataFilters.ByTimeRange filter)
    {
        return await context.Set<MovieEventData>()
            .AsNoTracking() 
            .Include(movieEvent => movieEvent.Movie)
            .Include(movieEvent => movieEvent.Room)
            .Where(movieEvent => movieEvent.Showtime >= filter.FromDate && movieEvent.Showtime <= filter.ToDate)
            .OrderBy(movieEvent => movieEvent.Showtime)
            .ToListAsync() ?? [];
    }
}