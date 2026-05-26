using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Howestprime.Movies.Domain.Movies;

// EF Core configuration mapping for Movie domain entity.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration.Domain;

public class MovieConfiguration : IEntityTypeConfiguration<Movie>
{
    public void Configure(EntityTypeBuilder<Movie> builder)
    {
        builder.ToTable("movies");

        builder.HasKey(m => m.Id);
        builder.Property(m => m.Id).ValueGeneratedNever();

        builder.OwnsMany(m => m.Actors, actorBuilder => {     
            actorBuilder.ToJson();     
            actorBuilder.Property(a => a.Value); 
        });

        builder.OwnsMany(m => m.Genres, genreBuilder => {     
            genreBuilder.ToJson();     
            genreBuilder.Property(g => g.Value); 
        });
    }
}