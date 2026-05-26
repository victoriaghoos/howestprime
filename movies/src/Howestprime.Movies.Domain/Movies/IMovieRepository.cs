using Howestprime.Movies.Domain.Shared;

// Domain repository contract for Movie aggregates (implemented by infrastructure).
namespace Howestprime.Movies.Domain.Movies;

public interface IMovieRepository : IRepository<Movie, MovieId>
{
}