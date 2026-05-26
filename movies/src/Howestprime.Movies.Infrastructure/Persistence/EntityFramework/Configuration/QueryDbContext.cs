using Microsoft.EntityFrameworkCore;
using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration.Data;

// EF Core DbContext for read-model projections; configured as no-tracking for efficient queries.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration;

public abstract class QueryDbContext : DbContext
{
    public DbSet<MovieData> Movies => Set<MovieData>();
    public DbSet<MovieEventData> MovieEvents => Set<MovieEventData>();
    public DbSet<RoomData> Rooms => Set<RoomData>();

    protected QueryDbContext()
    {
        ChangeTracker.QueryTrackingBehavior = QueryTrackingBehavior.NoTracking;
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        modelBuilder.ApplyConfiguration(new MovieDataConfiguration());
        modelBuilder.ApplyConfiguration(new MovieEventDataConfiguration());
        modelBuilder.ApplyConfiguration(new RoomDataConfiguration());
    }
}