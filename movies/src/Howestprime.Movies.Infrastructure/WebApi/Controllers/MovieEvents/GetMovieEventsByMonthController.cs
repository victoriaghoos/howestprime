using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

public static class GetMovieEventsByMonthController
{
    public static async Task<Results<Ok<IReadOnlyList<MovieEventResponse>>, BadRequest<string>>> Invoke(
        [FromQuery] int year,
        [FromQuery] int month,
        [FromServices] IUseCase<SearchMovieEventsInTimerangeInput, IReadOnlyList<MovieEventData>> useCase)
    {
        if (month < 1 || month > 12)
        {
            return TypedResults.BadRequest("Invalid month. Choose a value between 1 and 12.");
        }

        var fromDate = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
        var toDate = fromDate.AddMonths(1).AddTicks(-1); 

        var input = new SearchMovieEventsInTimerangeInput(fromDate, toDate);
        var movieEvents = await useCase.Execute(input);

        var response = movieEvents.Select(e => new MovieEventResponse(
            Id: e.Id,
            Movie: e.Movie,
            Room: e.Room,
            Showtime: e.Showtime,
            Capacity: e.Capacity
        )).ToList();

        return TypedResults.Ok((IReadOnlyList<MovieEventResponse>)response);
    }
}