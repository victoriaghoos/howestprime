using Howestprime.Movies.Application.Contracts.Data;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

public sealed record MovieCollection(IReadOnlyList<Movie> Data)
{
    public static MovieCollection From(IReadOnlyList<MovieData> data)
    {
        return new MovieCollection([.. data.Select(Movie.From)]);
    }
}