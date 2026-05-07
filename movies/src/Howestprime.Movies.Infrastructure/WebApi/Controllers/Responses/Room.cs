using Howestprime.Movies.Application.Contracts.Data;

namespace Howestprime.Movies.Infrastructure.WebApi.Controllers.Responses;

public sealed record Room(Guid Id, string Name, int Capacity)
{
    public static Room From(RoomData data)
    {
        return new Room(data.Id, data.Name, data.Capacity);
    }
}
