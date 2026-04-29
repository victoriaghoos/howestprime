namespace Howestprime.Movies.Application.Contracts.Data.Filters;

public static class MovieDataFilters
{
    public sealed record ByTitleAndGenres(
        string Title, 
        IReadOnlyList<GenreData> Genres
    );

    // Voor FR03
    public sealed record ById(Guid Id);
}