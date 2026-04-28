using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.Movies;

public interface IMoviesRepository : IRepository<Movie, MovieId>
{
}