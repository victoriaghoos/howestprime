using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

// DTO's voor HTTP Response mappen naar OpenAPI specificaties
public record HowestprimeSchedule(IReadOnlyList<MovieEventResponse> Data);
public record MovieEventResponse(Guid Id, MovieData Movie, RoomData Room, DateTime Showtime, int Capacity);

public static class GetHowestprimeScheduleController
{
    public static async Task<Ok<HowestprimeSchedule>> Invoke(
        [FromServices] IUseCase<SearchMovieEventsInTimerangeInput, IReadOnlyList<MovieEventData>> useCase)
    {
        var fromDate = DateTime.UtcNow;
        var toDate = DateTime.UtcNow.AddDays(14);

        var input = new SearchMovieEventsInTimerangeInput(fromDate, toDate);
        var movieEvents = await useCase.Execute(input);

        // vertaal MovieEventData naar Web API Response (HowestprimeSchedule)
        var response = new HowestprimeSchedule(
            Data: movieEvents.Select(e => new MovieEventResponse(
                Id: e.Id,
                Movie: e.Movie,
                Room: e.Room,
                Showtime: e.Showtime,
                Capacity: e.Capacity
            )).ToList()
        );

        return TypedResults.Ok(response);
    }
}