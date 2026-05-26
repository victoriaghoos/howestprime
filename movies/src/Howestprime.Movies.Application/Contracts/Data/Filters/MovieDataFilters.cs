// Filters for querying movies
namespace Howestprime.Movies.Application.Contracts.Data.Filters;

public static class MovieDataFilters
{
    public sealed record ByTitleAndGenres(
        string Title, 
        IReadOnlyList<GenreData> Genres
    );
    public sealed record ById(Guid Id);
}