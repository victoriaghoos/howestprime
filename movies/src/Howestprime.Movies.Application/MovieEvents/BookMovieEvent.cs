using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

namespace Howestprime.Movies.Application.MovieEvents;

// input DTO - AANGEPAST: SeatNumbers verwijderd
public sealed record BookMovieEventInput(
    Guid MovieEventId, 
    int StandardVisitors, 
    int DiscountVisitors
);

// command Use Case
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

        var movieEventId = new MovieEventId(input.MovieEventId);

        var movieEvent = (await movieEventRepo.ById(movieEventId))
            .OrElseThrow(() => new Exception($"MovieEvent {input.MovieEventId} is not found."));

        var room = (await roomRepo.ById(movieEvent.RoomId))
            .OrElseThrow(() => new Exception($"Room {movieEvent.RoomId.Value} does not exist."));

        var standardVisitors = new StandardVisitorCount(input.StandardVisitors);
        var discountVisitors = new DiscountVisitorCount(input.DiscountVisitors);

        // AANGEPAST: We roepen de Book methode aan ZONDER SeatNumbers
        var bookingId = movieEvent.Book(
            standardVisitors,
            discountVisitors,
            room.Name.Value 
        );

        await _unitOfWork.Save<IMovieEventRepository>(movieEvent);
        await _unitOfWork.Do();

        return bookingId.Value;
    }
}