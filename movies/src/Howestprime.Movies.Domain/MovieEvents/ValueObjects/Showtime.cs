using Howestprime.Movies.Domain.Shared;

// Value object representing a showtime with allowed hours and future-date guard.
namespace Howestprime.Movies.Domain.MovieEvents.ValueObjects;

public sealed record Showtime : ValueObject
{
    public DateTime Value { get; }

    private Showtime(DateTime value)
    {
        Value = value;
    }

    public static Showtime Create(DateTime time)
    {
        if (time.Hour != 15 && time.Hour != 19)
            throw new ArgumentException("Time must be at 15h or 19h.", nameof(time));
            
        if (time <= DateTime.Now)
            throw new ArgumentException($"Movie event {time} must be in the future.");

        return new Showtime(time);
    }
}