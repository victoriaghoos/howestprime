using Howestprime.Movies.Domain.Shared;

// DRIVEN PORT (SECONDARY):
// the application layer 'drives' the interaction. 
// The domain defines the contract (this interface), and the infrastructure layer (e.g., the database) must provide an adapter that implements it. 
namespace Howestprime.Movies.Domain.Movies;

public interface IMovieRepository : IRepository<Movie, MovieId>
{
}