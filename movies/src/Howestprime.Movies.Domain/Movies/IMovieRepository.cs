using Howestprime.Movies.Domain.Shared;

// Dependency Inversion: forces the database to adapt to the domain.

// driven Domain repository contract for Movie aggregates (implemented by infrastructure).
namespace Howestprime.Movies.Domain.Movies;

public interface IMovieRepository : IRepository<Movie, MovieId>
{
}