using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.Movies;
using Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Movies;

public static class FindMovieByIdController
{
    // request object
    public sealed record FindMovieByIdRequest(
        [FromRoute(Name = "movieId")] Guid MovieId,
        [FromHeader(Name = "x-user-role")] string? UserRole,
        [FromServices] IUseCase<FindMovieByIdInput, MovieData> UseCase
    );

    public static async Task<Ok<Movie>> Invoke([AsParameters] FindMovieByIdRequest request)
    {
        // HTTP request naar Input DTO
        var input = new FindMovieByIdInput(request.MovieId, request.UserRole ?? string.Empty);
        
        var result = await request.UseCase.Execute(input);

        return TypedResults.Ok(Movie.From(result));
    }
}