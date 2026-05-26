using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

// HTTP controller that exposes the BookMovieEvent use case as an API endpoint.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

// DTO voor inkomende JSON body (id in URL)
public sealed record BookMovieEventBody(
    int StandardVisitors,
    int DiscountVisitors
);

// The `[FromServices]` attribute tells ASP.NET Core to resolve `UseCase` from DI at runtime, keeping the controller decoupled from concrete implementations.
public sealed record BookMovieEventRequest(
    [FromRoute(Name = "movieEventId")] Guid MovieEventId,
    [FromBody] BookMovieEventBody Body,
    [FromServices] IUseCase<BookMovieEventInput, Guid> UseCase
);

public static class BookMovieEventController
{
    // Invoke methode die endpoint afhandelt
    public static async Task<Created<Guid>> Invoke([AsParameters] BookMovieEventRequest request)
    {
        // HTTP request naar Input DTO
        var input = new BookMovieEventInput(
            request.MovieEventId,
            request.Body.StandardVisitors,
            request.Body.DiscountVisitors
        );

        var bookingId = await request.UseCase.Execute(input);

        return TypedResults.Created($"/api/movie-events/{request.MovieEventId}/bookings/{bookingId}", bookingId);
    }
}