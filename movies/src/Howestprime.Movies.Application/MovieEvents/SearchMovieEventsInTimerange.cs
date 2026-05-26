using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;

// Query use case: validate/default date bounds and return `MovieEventData` results for the time window.
namespace Howestprime.Movies.Application.MovieEvents;

public sealed record SearchMovieEventsInTimerangeInput(DateTime? FromDate, DateTime? ToDate);

public sealed class SearchMovieEventsInTimerange : IUseCase<SearchMovieEventsInTimerangeInput, IReadOnlyList<MovieEventData>>
{
    private readonly ISearchMovieEventsQuery _query;

    public SearchMovieEventsInTimerange(ISearchMovieEventsQuery query)
    {
        _query = query;
    }

    public async Task<IReadOnlyList<MovieEventData>> Execute(SearchMovieEventsInTimerangeInput input)
    {
        var fromDate = input.FromDate ?? DateTime.UtcNow;
        var toDate = input.ToDate ?? DateTime.UtcNow.AddDays(14);

        fromDate = fromDate.ToUniversalTime();
        toDate = toDate.ToUniversalTime();

        if (fromDate > toDate)
        {
            throw new ArgumentException("The start date cannot be after the end date.");
        }

        var filter = new MovieEventDataFilters.ByTimeRange(fromDate, toDate);

        return await _query.Fetch(filter);
    }
}