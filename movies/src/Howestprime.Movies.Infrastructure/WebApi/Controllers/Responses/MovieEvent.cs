using Howestprime.Movies.Application.Contracts.Data;

// API response DTO for a scheduled movie event; maps `MovieEventData` read-model to a web-friendly response.
namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

public sealed record MovieEvent(Guid Id, Movie Movie, Room Room, DateTime Showtime, int Capacity)
{
    public static MovieEvent From(MovieEventData data)
    {
        return new MovieEvent(
            data.Id,
            Movie.From(data.Movie),
            Room.From(data.Room),
            data.Showtime,
            data.Capacity
        );
    }
}
