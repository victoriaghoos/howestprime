namespace Howestprime.Movies.Application.Contracts.Data;

public sealed record MovieData(
    Guid Id,
    string Title,
    string Description,
    int Duration,
    int ReleaseYear,
    IReadOnlyList<GenreData> Genres,
    IReadOnlyList<ActorData> Actors,
    int AgeRating,
    string PosterUrl
);

public sealed record GenreData(string Value);

public sealed record ActorData(string Value);