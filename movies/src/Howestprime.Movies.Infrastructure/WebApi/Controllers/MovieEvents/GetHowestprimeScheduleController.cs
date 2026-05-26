using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;
using Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

// Retrieves the 14-day schedule via a query use case and maps the internal Read Model (MovieEventData) to a specific API Response format (HowestprimeSchedule).
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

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

        var response = HowestprimeSchedule.From(movieEvents);

        return TypedResults.Ok(response);
    }
}