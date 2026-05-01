using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.MovieEvents.Events;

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