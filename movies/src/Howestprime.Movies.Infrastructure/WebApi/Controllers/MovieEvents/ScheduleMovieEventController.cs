using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

// PRIMARY ADAPTER (DRIVING)
// This controller is a primary adapter. It receives an HTTP request and calls the corresponding use case. HTTP endpoint that schedules a movie event; maps request body to input and resolves the scheduling use-case from DI.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

public sealed record ScheduleMovieEventBody(
    Guid MovieId,
    Guid RoomId,
    DateTime Showtime
);

public sealed record ScheduleMovieEventRequest(
    [FromBody] ScheduleMovieEventBody Body,
    [FromServices] IUseCase<ScheduleMovieEventInput, Guid> UseCase
);

public static class ScheduleMovieEventController
{
    public static async Task<Created<Guid>> Invoke(
        [AsParameters] ScheduleMovieEventRequest request)
    {
        var input = new ScheduleMovieEventInput(
            request.Body.MovieId,
            request.Body.RoomId,
            request.Body.Showtime
        );

        Guid eventId = await request.UseCase.Execute(input);

        return TypedResults.Created($"/api/movies-events/{eventId}", eventId);
    }
}