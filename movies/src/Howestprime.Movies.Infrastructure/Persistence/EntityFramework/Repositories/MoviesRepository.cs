using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration; 
// DRIVEN ADAPTER (SECONDARY):
// 'driven' by the application core (via the IMovieRepository port) to perform a task, in this case, data persistence.
// It adapts the abstract domain contract (IMovieRepository) to a concrete technology (Entity Framework Core),
// allowing the application to remain independent of the specific database implementation.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Repositories;

public sealed class MovieRepository(DomainDbContext context) 
    : EfCoreGenericRepository<Movie, MovieId>(context), IMovieRepository
{
    // Leeg voor nu.
}