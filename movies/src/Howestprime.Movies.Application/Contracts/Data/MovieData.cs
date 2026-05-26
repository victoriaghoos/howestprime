// output DTO for Movie in query use case
namespace Howestprime.Movies.Application.Contracts.Data;

public sealed record MovieData
{
    public Guid Id { get; init; }
    public string Title { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public int Duration { get; init; }
    public int ReleaseYear { get; init; }
    public IReadOnlyList<GenreData> Genres { get; init; } = new List<GenreData>();
    public IReadOnlyList<ActorData> Actors { get; init; } = new List<ActorData>();
    public int AgeRating { get; init; }
    public string PosterUrl { get; init; } = string.Empty;
}

public sealed record GenreData
{
    public string Value { get; init; } = string.Empty;
}

public sealed record ActorData
{
    public string Value { get; init; } = string.Empty;
}