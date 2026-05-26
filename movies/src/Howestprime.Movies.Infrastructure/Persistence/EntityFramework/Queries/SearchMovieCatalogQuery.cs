using Microsoft.EntityFrameworkCore;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration;

// Query implementation for searching the movie catalog from the database.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Queries;

public sealed class SearchMovieCatalogQuery(
    QueryDbContext context
) : ISearchMovieCatalogQuery
{
    public async Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ByTitleAndGenres filter)
    {
        IQueryable<MovieData> query = context.Movies;

        if (!string.IsNullOrWhiteSpace(filter.Title))
        {
            var searchTitle = filter.Title.ToLower();
            query = query.Where(movie => movie.Title.ToLower().Contains(searchTitle));
        }

        if (filter.Genres != null && filter.Genres.Count > 0)
        {
            var genreValues = filter.Genres.Select(g => g.Value.ToLower()).ToList();
            
            query = query.Where(movie => movie.Genres.Any(g => genreValues.Contains(g.Value.ToLower())));
        }

        return await query.ToListAsync();
    }

    public async Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ById filter)
    {
        IQueryable<MovieData> query = context.Movies;

        query = query.Where(movie => movie.Id == filter.Id);

        return await query.ToListAsync();
    }
}