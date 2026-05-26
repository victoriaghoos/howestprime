// Filters for querying scheduled movie events
namespace Howestprime.Movies.Application.Contracts.Data.Filters;

public static class MovieEventDataFilters
{
    public sealed record ByTimeRange(DateTime FromDate, DateTime ToDate);
}