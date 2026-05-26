// output DTO representing scheduled movie event data in query use case
namespace Howestprime.Movies.Application.Contracts.Data;

public sealed record MovieEventData
{
    public Guid Id { get; init; }
    public DateTime Showtime { get; init; }
    public int Capacity { get; init; }
    public int Visitors { get; init; } 
    
    public MovieData Movie { get; init; } = default!;
    public RoomData Room { get; init; } = default!;
}