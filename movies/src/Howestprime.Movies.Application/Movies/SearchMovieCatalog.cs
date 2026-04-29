using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;

namespace Howestprime.Movies.Application.Movies;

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

        // Normaliseer string-lijst naar `GenreData` lijst
        IReadOnlyList<GenreData> normalizedGenres = input.Genres
            .Select(genre => new GenreData { Value = genre })
            .ToList();

        // roep query port aan met filter object
        return await searchMovieCatalogQuery.Fetch(
            new MovieDataFilters.ByTitleAndGenres(input.Title, normalizedGenres)
        );
    }
}