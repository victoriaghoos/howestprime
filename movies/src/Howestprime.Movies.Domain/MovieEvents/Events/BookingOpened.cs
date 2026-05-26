using Howestprime.Movies.Domain.Shared;

// Domain event indicating a booking was opened for a MovieEvent.
namespace Howestprime.Movies.Domain.MovieEvents.Events;

/// - Emitted by the MovieEvent aggregate and published to the message broker (LavinMQ) after the UnitOfWork commits.
/// - Ticketing listens to this event to continue the flow (creating an open Order and generating tickets).
public class BookingOpened(
    Guid bookingId,
    Guid movieId,
    string room,
    DateTime showtime,
    int standardVisitors,
    int discountedVisitors,
    IReadOnlyList<string> seatNumbers
) : BaseDomainEvent(nameof(BookingOpened), "MovieEvent")
{
    public Guid BookingId { get; init; } = bookingId;
    public Guid MovieId { get; init; } = movieId;
    public string Room { get; init; } = room;
    public DateTime Showtime { get; init; } = showtime;
    public int StandardVisitors { get; init; } = standardVisitors;
    public int DiscountedVisitors { get; init; } = discountedVisitors;
    public IReadOnlyList<string> SeatNumbers { get; init; } = seatNumbers;
}