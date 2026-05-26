using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;

// retrieve a Movie aggregate by id and map to DTO.
namespace Howestprime.Movies.Application.Movies;

// input DTO
public sealed record FindMovieByIdInput(Guid MovieId, string UserRole);
public sealed class FindMovieById(
    ISearchMovieCatalogQuery searchMovieCatalogQuery,
    IAuthorizationService authorizationService
) : IUseCase<FindMovieByIdInput, MovieData> 
{
    public async Task<MovieData> Execute(FindMovieByIdInput input)
    {
        // controleer autorisatie
        if (!authorizationService.HasPermission(input.UserRole, nameof(FindMovieById)))
        {
            throw new UnauthorizedAccessException("Only managers are allowed to find a movie by id.");
        }

        // haal data op via query port
        IReadOnlyList<MovieData> movies = await searchMovieCatalogQuery.Fetch(
            new MovieDataFilters.ById(input.MovieId)
        );

        var movie = movies.FirstOrDefault();

        if (movie == null)
        {
            throw new KeyNotFoundException($"Movie with id {input.MovieId} was not found."); 
        }

        return movie;
    }
}