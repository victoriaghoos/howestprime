using Howestprime.Movies.Application.Contracts.Data;

// API response DTO for a single movie; maps `MovieData` read-model to a web-friendly response.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

public sealed record Movie(
    Guid Id,
    string Title,
    string Description,
    int ReleaseYear,
    int Duration,
    IReadOnlyList<string> Genres,
    IReadOnlyList<string> Actors,
    int AgeRating,
    string PosterUrl
)
{
    public static Movie From(MovieData data)
    {
        return new Movie(
            data.Id,
            data.Title,
            data.Description,
            data.ReleaseYear,
            data.Duration,
            [.. data.Genres.Select(g => g.Value)],
            [.. data.Actors.Select(a => a.Value)],
            data.AgeRating,
            data.PosterUrl
        );
    }
}