using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

// Customer modifies an existing aggregate by adding a child entity (Booking); capacity is checked here and it triggers the Ticketing service.
namespace Howestprime.Movies.Application.MovieEvents;

// input DTO
public sealed record BookMovieEventInput(
    Guid MovieEventId, 
    int StandardVisitors, 
    int DiscountVisitors
);

public class BookMovieEvent : IUseCase<BookMovieEventInput, Guid>
{
    private readonly IUnitOfWork _unitOfWork;

    public BookMovieEvent(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Execute(BookMovieEventInput input)
    {
        var movieEventRepo = _unitOfWork.Repo<IMovieEventRepository>();
        var roomRepo = _unitOfWork.Repo<IRoomRepository>();

        // Wraps the primitive input Guid into a MovieEventId to ensure type safety before querying the repo.
        var movieEventId = new MovieEventId(input.MovieEventId);

        var movieEvent = (await movieEventRepo.ById(movieEventId))
            .OrElseThrow(() => new Exception($"MovieEvent {input.MovieEventId} is not found."));

        var room = (await roomRepo.ById(movieEvent.RoomId))
            .OrElseThrow(() => new Exception($"Room {movieEvent.RoomId.Value} does not exist."));

        var standardVisitors = new StandardVisitorCount(input.StandardVisitors);
        var discountVisitors = new DiscountVisitorCount(input.DiscountVisitors);

        var bookingId = movieEvent.Book(
            standardVisitors,
            discountVisitors,
            room.Name.Value 
        );

        // save() to put the aggregate on the Unit of Work's radar. Without this call, the Unit of Work doesn't know to persist the changes to the database and forgets to send out Domain Events.
        await _unitOfWork.Save<IMovieEventRepository>(movieEvent);
        await _unitOfWork.Do();

        return bookingId.Value;
    }
}