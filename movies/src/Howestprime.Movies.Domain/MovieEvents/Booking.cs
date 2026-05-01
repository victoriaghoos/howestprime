using Howestprime.Movies.Domain.Shared;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.MovieEvents.Enums;

namespace Howestprime.Movies.Domain.MovieEvents;
public readonly record struct BookingId(Guid Value) : IEntityId;

public sealed class Booking : Entity<BookingId>
{
    public BookingStatus BookingStatus { get; private set; }
    public PaymentStatus PaymentStatus { get; private set; }
    
    public StandardVisitorCount StandardVisitors { get; private set; }
    public DiscountVisitorCount DiscountVisitors { get; private set; }
    
    private readonly List<string> _seatNumbers = new();
    public IReadOnlyList<string> SeatNumbers => _seatNumbers.AsReadOnly();
    private Booking() : base(default) { }

    private Booking(
        BookingId id, 
        StandardVisitorCount standardVisitors, 
        DiscountVisitorCount discountVisitors, 
        List<string> seatNumbers) : base(id)
    {
        StandardVisitors = standardVisitors;
        DiscountVisitors = discountVisitors;
        _seatNumbers = seatNumbers;
        
        BookingStatus = BookingStatus.Open;
        PaymentStatus = PaymentStatus.Pending;
    }

    // alleen de MovieEvent aggregate mag een boeking aanmaken
    internal static Booking Create(
        BookingId id, 
        StandardVisitorCount standardVisitors, 
        DiscountVisitorCount discountVisitors, 
        List<string> seatNumbers)
    {
        return new Booking(id, standardVisitors, discountVisitors, seatNumbers);
    }

    public override void ValidateState()
    {
    }
}