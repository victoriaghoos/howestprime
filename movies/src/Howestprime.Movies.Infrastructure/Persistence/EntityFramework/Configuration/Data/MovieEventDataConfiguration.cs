using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Howestprime.Movies.Application.Contracts.Data;

namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration.Data;

public sealed class MovieEventDataConfiguration : IEntityTypeConfiguration<MovieEventData>
{
    public void Configure(EntityTypeBuilder<MovieEventData> builder)
    {
        builder.ToTable("movie_events");

        builder.HasKey(movieEvent => movieEvent.Id);
        builder.Property(movieEvent => movieEvent.Id).ValueGeneratedNever();
        builder.Property(movieEvent => movieEvent.Showtime).IsRequired();
        builder.Property(movieEvent => movieEvent.Capacity).IsRequired();
        builder.Property(movieEvent => movieEvent.Visitors).IsRequired();

        builder.Property<Guid>("MovieId");
        builder.Property<Guid>("RoomId");

        builder.HasOne(movieEvent => movieEvent.Movie)
            .WithMany()
            .HasForeignKey("MovieId");

        builder.HasOne(movieEvent => movieEvent.Room)
            .WithMany()
            .HasForeignKey("RoomId");
    }
}