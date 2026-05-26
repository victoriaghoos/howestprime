using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

// EF Core mapping configuration for MovieEvent domain entity.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration.Domain;

public sealed class MovieEventConfiguration : IEntityTypeConfiguration<MovieEvent>
{
    public void Configure(EntityTypeBuilder<MovieEvent> builder)
    {
        builder.ToTable("movie_events");

        builder.HasKey(movieEvent => movieEvent.Id);
        builder.Property(movieEvent => movieEvent.Id).ValueGeneratedNever();

        builder.Property(movieEvent => movieEvent.MovieId).IsRequired();
        builder.Property(movieEvent => movieEvent.RoomId).IsRequired();
        builder.Property(movieEvent => movieEvent.Showtime).IsRequired();
        builder.Property(movieEvent => movieEvent.Capacity).IsRequired();

        builder.Property(movieEvent => movieEvent.Visitors).IsRequired();

        builder.OwnsMany(movieEvent => movieEvent.Bookings, bookingBuilder => {
            bookingBuilder.ToTable("bookings"); 
            
            bookingBuilder.WithOwner().HasForeignKey("MovieEventId"); 

            bookingBuilder.Property(b => b.Id)
                          .HasConversion(id => id.Value, value => new BookingId(value));
            bookingBuilder.HasKey(b => b.Id);

            bookingBuilder.Property(b => b.StandardVisitors)
                          .HasConversion(v => v.Value, v => new StandardVisitorCount(v));
            bookingBuilder.Property(b => b.DiscountVisitors)
                          .HasConversion(v => v.Value, v => new DiscountVisitorCount(v));
                          
            bookingBuilder.Property(b => b.BookingStatus).HasConversion<string>();
            bookingBuilder.Property(b => b.PaymentStatus).HasConversion<string>();
            bookingBuilder.Property(b => b.SeatNumbers);
        });
    }
}