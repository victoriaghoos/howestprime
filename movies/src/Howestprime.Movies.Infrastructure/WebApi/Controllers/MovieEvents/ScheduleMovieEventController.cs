using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

// DTO voor JSON van inkomende HTTP POST verzoek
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
        // Vertaal HTTP request naar Use Case Input
        var input = new ScheduleMovieEventInput(
            request.Body.MovieId,
            request.Body.RoomId,
            request.Body.Showtime
        );

        Guid eventId = await request.UseCase.Execute(input);

        return TypedResults.Created($"/api/movies-events/{eventId}", eventId);
    }
}