using Microsoft.Extensions.Logging;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Movies.ValueObjects;

// Manager registers a new Movie aggregate via domain factories
namespace Howestprime.Movies.Application.Movies;

public sealed record RegisterMovieInput(
    string Title,
    string Description,
    int Duration,
    int ReleaseYear,
    List<string> Genres,
    List<string> Actors,
    int AgeRating,
    string PosterUrl
);

public sealed class RegisterMovie(IUnitOfWork unitOfWork, ILogger<RegisterMovie> logger) : IUseCase<RegisterMovieInput, string>
{
    public async Task<string> Execute(RegisterMovieInput input)
    {
        logger.LogInformation("Start registering new movie: {Title}", input.Title);

        var title = MovieTitle.Create(input.Title);
        var duration = MovieDuration.Create(input.Duration);
        var releaseYear = ReleaseYear.Create(input.ReleaseYear);
        var ageRating = AgeRating.Create(input.AgeRating);
        var posterUrl = PosterUrl.Create(input.PosterUrl);
        var genres = input.Genres.Select(Genre.Create).ToList();
        var actors = input.Actors.Select(Actor.Create).ToList();

        var movie = Movie.Create(
            title,
            input.Description,
            duration,
            releaseYear,
            ageRating,
            posterUrl,
            genres,
            actors
        );

        await unitOfWork.Save<IMovieRepository>(movie);
        await unitOfWork.Do();

        logger.LogInformation("Movie {Title} succesfully registered with ID: {MovieId}", input.Title, movie.Id.Value);

        return movie.Id.Value.ToString();
    }
}