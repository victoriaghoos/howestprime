using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Movies.ValueObjects;
using Howestprime.Movies.Domain.Movies.Events;

namespace UnitTests.Domain.Movies;

public class MovieTests
{
    [Fact]
    public void Create_ValidMovieData_CreatesMovieAndRaisesEvent()
    {
        // Arrange
        var title = MovieTitle.Create("The Matrix");
        var description = "A computer hacker learns from mysterious rebels about the true nature of his reality.";
        var duration = MovieDuration.Create(136);
        var releaseYear = ReleaseYear.Create(1999); 
        var ageRating = AgeRating.Create(12);
        var posterUrl = PosterUrl.Create("https://example.com/matrix.jpg");
        var genres = new List<Genre> { Genre.Create("Sci-Fi"), Genre.Create("Action") };
        var actors = new List<Actor> { Actor.Create("Keanu Reeves"), Actor.Create("Laurence Fishburne") };

        // Act
        var movie = Movie.Create(title, description, duration, releaseYear, ageRating, posterUrl, genres, actors);

        // Assert
        Assert.NotNull(movie);
        Assert.Equal(description, movie.Description);
        Assert.Equal(releaseYear, movie.ReleaseYear);
        Assert.Equal(title, movie.Title);
        Assert.Equal(duration, movie.Duration);
        Assert.Equal(ageRating, movie.AgeRating);
        Assert.Equal(posterUrl, movie.PosterUrl);
        Assert.Equal(genres, movie.Genres);
        Assert.Equal(actors, movie.Actors);
        
        // Controle of events correct zijn toegevoegd
        Assert.Single(movie.DomainEvents);
        var domainEvent = movie.DomainEvents.First() as MovieRegistered;
        Assert.NotNull(domainEvent);
        Assert.Equal("The Matrix", domainEvent.Title);
        // Controleer of de lijsten correct zijn omgezet
        Assert.Equal("Sci-Fi, Action", domainEvent.Genres); 
        Assert.Equal("Keanu Reeves, Laurence Fishburne", domainEvent.Actors);
        movie.ValidateState();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData(" ")]
    public void Create_EmptyDescription_ThrowsArgumentException(string invalidDescription)
    {
        // Arrange
        var title = MovieTitle.Create("Movie Title");
        var duration = MovieDuration.Create(120);
        var releaseYear = ReleaseYear.Create(2020); 
        var ageRating = AgeRating.Create(12);
        var posterUrl = PosterUrl.Create("https://example.com/poster.jpg");
        var genres = new List<Genre> { Genre.Create("Action") };
        var actors = new List<Actor> { Actor.Create("Actor Name") };

        // Act & Assert
        Assert.Throws<ArgumentException>(() => 
            Movie.Create(title, invalidDescription, duration, releaseYear, ageRating, posterUrl, genres, actors)
        );
    }
}