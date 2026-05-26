using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.Movies;
using Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses; 

// HTTP endpoint that searches the movie catalog; resolves the search use-case from DI and maps read-model DTOs to responses.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Movies;

// request object
public record SearchMovieCatalogRequest(
    [FromQuery(Name = "title")] string? Title,
    [FromQuery(Name = "genres")] string[]? Genres,
    [FromHeader(Name = "x-user-role")] string? UserRole,
    [FromServices] IUseCase<SearchMovieCatalogInput, IReadOnlyList<MovieData>> UseCase
);

public static class SearchMovieCatalogController
{
    public static async Task<Ok<MovieCollection>> Invoke(
        [AsParameters] SearchMovieCatalogRequest request
    )
    {
        // maak input voor de use case op
        var input = new SearchMovieCatalogInput(
            request.Title ?? string.Empty,
            request.Genres ?? [],
            request.UserRole ?? string.Empty
        );

        // voer use case uit 
        IReadOnlyList<MovieData> movies = await request.UseCase.Execute(input);

        // map data naar Web API Response objecten
        MovieCollection response = MovieCollection.From(movies);
        
        return TypedResults.Ok(response);
    }
}