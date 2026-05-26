using Howestprime.Movies.Domain.Shared;

// Domain repository contract for Room aggregates (implemented by infrastructure).
namespace Howestprime.Movies.Domain.Rooms;
public interface IRoomRepository : IRepository<Room, RoomId>
{
}