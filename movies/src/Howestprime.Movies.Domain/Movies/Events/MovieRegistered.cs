using Howestprime.Movies.Domain.Shared;

// Domain event raised when a Movie aggregate is registered.
namespace Howestprime.Movies.Domain.Movies.Events;

public class MovieRegistered(
    Guid movieId,
    string title,
    int releaseYear,
    int duration,
    string genres,
    string actors,
    int ageRating,
    string posterUrl
) : BaseDomainEvent(nameof(MovieRegistered), "Movie")
{
    public Guid MovieId { get; init; } = movieId;
    public string Title { get; init; } = title;
    public int ReleaseYear { get; init; } = releaseYear;
    public int Duration { get; init; } = duration;
    public string Genres { get; init; } = genres;
    public string Actors { get; init; } = actors;
    public int AgeRating { get; init; } = ageRating;
    public string PosterUrl { get; init; } = posterUrl;
}