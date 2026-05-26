using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Howestprime.Movies.Application.Contracts.Data;

// EF Core mapping for the Movie read-model used by query ports; configures JSON-owned collections.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration.Data;

public sealed class MovieDataConfiguration : IEntityTypeConfiguration<MovieData>
{
    public void Configure(EntityTypeBuilder<MovieData> builder)
    {
        builder.ToTable("movies");
        
        builder.HasKey(m => m.Id);

        builder.OwnsMany(m => m.Genres, genreBuilder => {
            genreBuilder.ToJson();
            genreBuilder.Property(g => g.Value);
        });

        builder.OwnsMany(m => m.Actors, actorBuilder => {
            actorBuilder.ToJson();
            actorBuilder.Property(a => a.Value);
        });
    }
}