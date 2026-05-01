using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

public record HowestprimeSchedule(IReadOnlyList<Guid> MovieIds, IReadOnlyList<MovieEventResponse> MovieEvents);
public record MovieEventResponse(Guid Id, MovieData Movie, RoomData Room, DateTime Showtime, int Capacity);

public static class GetHowestprimeScheduleController
{
    public static async Task<Ok<HowestprimeSchedule>> Invoke(
        [FromServices] IUseCase<SearchMovieEventsInTimerangeInput, IReadOnlyList<MovieEventData>> useCase)
    {
        var now = DateTime.UtcNow;
        var fromDate = now;
        var toDate = now.AddDays(14);

        var input = new SearchMovieEventsInTimerangeInput(fromDate, toDate);
        var movieEvents = await useCase.Execute(input);

        var movieIds = movieEvents.Select(e => e.Movie.Id).Distinct().ToList();

        var response = new HowestprimeSchedule(
            MovieIds: movieIds,
            MovieEvents: movieEvents.Select(e => new MovieEventResponse(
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