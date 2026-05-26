using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;

// Query port for searching the movie catalog from read models or persistence.
namespace Howestprime.Movies.Application.Contracts.Ports;

public interface ISearchMovieCatalogQuery
{
    Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ByTitleAndGenres filter);  
    Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ById filter); 
}