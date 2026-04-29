using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;

namespace Howestprime.Movies.Application.Movies;

// input object 
public sealed record SearchMovieCatalogInput(
    string Title, 
    IReadOnlyList<string> Genres, 
    string UserRole
);

// use case
public sealed class SearchMovieCatalog(ISearchMovieCatalogQuery searchMovieCatalogQuery) 
    : IUseCase<SearchMovieCatalogInput, IReadOnlyList<MovieData>>
{
    public async Task<IReadOnlyList<MovieData>> Execute(SearchMovieCatalogInput input)
    {
        // alleen managers mogen zoeken
        if (input.UserRole.Equals("customer", StringComparison.OrdinalIgnoreCase))
        {
            throw new UnauthorizedAccessException("Customers are not allowed to search the complete catalog.");
        }

        // lijst van strings naar GenreData objecten
        IReadOnlyList<GenreData> normalizedGenres = [
            .. input.Genres.Select(genre => new GenreData(genre))
        ];

        // roep query port aan met filter object
        return await searchMovieCatalogQuery.Fetch(
            new MovieDataFilters.ByTitleAndGenres(input.Title, normalizedGenres)
        );
    }
}