using Howestprime.Movies.Domain.Shared;
using Howestprime.Movies.Domain.Movies; 
using Howestprime.Movies.Domain.Rooms;  
using Howestprime.Movies.Domain.MovieEvents.ValueObjects; 
using Howestprime.Movies.Domain.MovieEvents.Events; 

namespace Howestprime.Movies.Domain.MovieEvents;

public readonly record struct MovieEventId(Guid Value) : IEntityId;

public class MovieEvent : AggregateRoot<MovieEventId>
{
    public MovieId MovieId { get; private set; } = default!;
    public RoomId RoomId { get; private set; } = default!;
    public Showtime Showtime { get; private set; } = default!;
    public MovieEventCapacity Capacity { get; private set; } = default!;
    public int Visitors { get; private set; } = 0;
    
    private readonly List<Booking> _bookings = new();
    public IReadOnlyList<Booking> Bookings => _bookings.AsReadOnly();

    private MovieEvent() : base(default) { }

    private MovieEvent(
        MovieEventId id,
        MovieId movieId,
        RoomId roomId,
        Showtime showtime,
        MovieEventCapacity capacity) : base(id)
    {
        MovieId = movieId;
        RoomId = roomId;
        Showtime = showtime;
        Capacity = capacity;
        Visitors = 0;
    }

    public static MovieEvent Create(
        MovieId movieId, 
        RoomId roomId, 
        Showtime showtime, 
        MovieEventCapacity capacity)
    {
        var movieEvent = new MovieEvent(
            EntityId.New<MovieEventId>(),
            movieId,
            roomId,
            showtime,
            capacity
        );

        return movieEvent;
    }

    public BookingId Book(
        StandardVisitorCount standardVisitors,
        DiscountVisitorCount discountVisitors,
        string roomName) 
    {
        var timeUntilEvent = Showtime.Value - DateTime.UtcNow;
        if (timeUntilEvent.TotalDays < 0 || timeUntilEvent.TotalDays > 14)
        {
            throw new ArgumentException("A movie event can only be booked if it takes place within the next 14 days.");
        }

        var totalNewVisitors = standardVisitors.Value + discountVisitors.Value;

        Asserts.EnsureGreaterThan(totalNewVisitors, 0, "Total visitors for a booking must be greater than 0.");

        if (Visitors + totalNewVisitors > Capacity.Value)
        {
            throw new ArgumentException("The total number of visitors exceeds the room capacity.");
        }

        var seatNumbers = new List<string>();
        for (int i = 1; i <= totalNewVisitors; i++)
        {
            seatNumbers.Add((Visitors + i).ToString());
        }

        var bookingId = EntityId.New<BookingId>();
        var booking = Booking.Create(bookingId, standardVisitors, discountVisitors, seatNumbers);

        _bookings.Add(booking);
        Visitors += totalNewVisitors;

        RaiseDomainEvent(new BookingOpened(
            bookingId.Value,
            MovieId.Value,
            roomName,
            Showtime.Value,
            standardVisitors.Value,
            discountVisitors.Value,
            seatNumbers
        ));

        return bookingId;
    }

    public void ChangeMovie(MovieId newMovieId)
    {
        MovieId = newMovieId;
    }

    public override void ValidateState()
    {
    }
}