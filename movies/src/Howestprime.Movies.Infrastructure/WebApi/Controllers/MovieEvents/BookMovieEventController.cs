using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

// DTO voor inkomende JSON body
public sealed record BookMovieEventBody(
    int StandardVisitors,
    int DiscountVisitors,
    List<string> SeatNumbers
);

// request record dat route-parameters, de body en Use Case combineert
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
        // HTTP request naar Application Input DTO
        var input = new BookMovieEventInput(
            request.MovieEventId,
            request.Body.StandardVisitors,
            request.Body.DiscountVisitors,
            request.Body.SeatNumbers
        );

        var bookingId = await request.UseCase.Execute(input);

        return TypedResults.Created($"/api/movie-events/{request.MovieEventId}/bookings/{bookingId}", bookingId);
    }
}