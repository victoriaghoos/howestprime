using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;

// Query use case: authorize request, normalize genres, and return `MovieData` DTOs from the catalog query.
namespace Howestprime.Movies.Application.Movies;

public sealed record SearchMovieCatalogInput(
    string Title, 
    IReadOnlyList<string> Genres, 
    string UserRole
);

public sealed class SearchMovieCatalog(
    ISearchMovieCatalogQuery searchMovieCatalogQuery,
    IAuthorizationService authorizationService 
) : IUseCase<SearchMovieCatalogInput, IReadOnlyList<MovieData>>
{
    public async Task<IReadOnlyList<MovieData>> Execute(SearchMovieCatalogInput input)
    {
        if (!authorizationService.HasPermission(input.UserRole, nameof(SearchMovieCatalog)))
        {
            throw new UnauthorizedAccessException("You do not have permission to search the complete catalog.");
        }

        IReadOnlyList<GenreData> normalizedGenres = input.Genres
            .Select(genre => new GenreData { Value = genre })
            .ToList();

        return await searchMovieCatalogQuery.Fetch(
            new MovieDataFilters.ByTitleAndGenres(input.Title, normalizedGenres)
        );
    }
}