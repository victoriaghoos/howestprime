using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.Movies;

// HTTP endpoint that registers a new movie; maps the JSON body to the input DTO and resolves the use-case from DI.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Movies;

// DTO voor inkomende JSON HTTP body
public sealed record RegisterMovieBody(
    string Title,
    string Description,
    int Duration,
    int ReleaseYear,
    List<string> Genres,
    List<string> Actors,
    int AgeRating,
    string PosterUrl
);

// PRIMARY ADAPTER (DRIVING)
// This controller is a primary adapter. It receives an HTTP request and calls the corresponding use case.
public static class RegisterMovieController
{
    // request object dat de body en usecase combineert via Dependency Injection
    public sealed record RegisterMovieRequest(
        [FromBody] RegisterMovieBody Body,
        [FromServices] IUseCase<RegisterMovieInput, string> UseCase
    );

    public static async Task<Created<string>> Invoke([AsParameters] RegisterMovieRequest request)
    {
        // HTTP body naar Input DTO
        var input = new RegisterMovieInput(
            request.Body.Title,
            request.Body.Description,
            request.Body.Duration,
            request.Body.ReleaseYear,
            request.Body.Genres,
            request.Body.Actors,
            request.Body.AgeRating,
            request.Body.PosterUrl
        );

        var movieId = await request.UseCase.Execute(input);

        // Geef een 201 Created terug
        return TypedResults.Created($"/api/movie-catalog/{movieId}", movieId);
    }
}