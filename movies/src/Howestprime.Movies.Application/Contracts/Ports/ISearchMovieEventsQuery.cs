using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;

namespace Howestprime.Movies.Application.Contracts.Ports;

public interface ISearchMovieEventsQuery
{
    Task<IReadOnlyList<MovieEventData>> Fetch(MovieEventDataFilters.ByTimeRange filter);
}