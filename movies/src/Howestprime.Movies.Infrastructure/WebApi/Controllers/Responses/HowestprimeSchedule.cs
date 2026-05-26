using Howestprime.Movies.Application.Contracts.Data;

// API response model for the Howestprime schedule; maps `MovieEventData` read-models to schedule and movie responses.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

public sealed record HowestprimeSchedule(IReadOnlyList<Guid> MovieIds, IReadOnlyList<MovieEvent> MovieEvents)
{
    public static HowestprimeSchedule From(IReadOnlyList<MovieEventData> events)
    {
        var movieIds = events.Select(e => e.Movie.Id).Distinct().ToList();
        var movieEvents = events.Select(MovieEvent.From).ToList();
        return new HowestprimeSchedule(movieIds, movieEvents);
    }
}
