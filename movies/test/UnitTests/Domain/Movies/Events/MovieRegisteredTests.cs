using Howestprime.Movies.Domain.Movies.Events;

namespace UnitTests.Domain.Movies.Events;

public class MovieRegisteredTests
{
    [Fact]
    public void Constructor_WithValidParameters_InitializesAllProperties()
    {
        // Arrange
        var movieId = Guid.NewGuid();
        var title = "The Shawshank Redemption";
        var releaseYear = 1994;
        var duration = 142;
        var genres = "Drama";
        var actors = "Tim Robbins, Morgan Freeman";
        var ageRating = 12;
        var posterUrl = "https://example.com/poster.jpg";

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            title,
            releaseYear,
            duration,
            genres,
            actors,
            ageRating,
            posterUrl
        );

        // Assert
        Assert.Equal(movieId, movieRegistered.MovieId);
        Assert.Equal(title, movieRegistered.Title);
        Assert.Equal(releaseYear, movieRegistered.ReleaseYear);
        Assert.Equal(duration, movieRegistered.Duration);
        Assert.Equal(genres, movieRegistered.Genres);
        Assert.Equal(actors, movieRegistered.Actors);
        Assert.Equal(ageRating, movieRegistered.AgeRating);
        Assert.Equal(posterUrl, movieRegistered.PosterUrl);
    }

    [Fact]
    public void Constructor_SetsEventNameCorrectly()
    {
        // Arrange
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Test Movie",
            2023,
            120,
            "Action",
            "Actor Name",
            16,
            "https://example.com/poster.jpg"
        );

        // Assert
        Assert.Contains("MovieRegistered", movieRegistered.FQDN);
    }

    [Fact]
    public void Constructor_SetsAggregateNameCorrectly()
    {
        // Arrange
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Test Movie",
            2023,
            120,
            "Action",
            "Actor Name",
            16,
            "https://example.com/poster.jpg"
        );

        // Assert
        Assert.Contains("Movie", movieRegistered.FQDN);
    }

    [Fact]
    public void Constructor_WithMultipleGenresAndActors_PreservesData()
    {
        // Arrange
        var movieId = Guid.NewGuid();
        var genres = "Drama,Crime,Thriller";
        var actors = "Tim Robbins, Morgan Freeman, Bob Gunton";

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Multi-Genre Movie",
            2000,
            150,
            genres,
            actors,
            18,
            "https://example.com/poster.jpg"
        );

        // Assert
        Assert.Equal(genres, movieRegistered.Genres);
        Assert.Equal(actors, movieRegistered.Actors);
        Assert.Contains("Drama", movieRegistered.Genres);
        Assert.Contains("Tim Robbins", movieRegistered.Actors);
    }

    [Fact]
    public void Constructor_WithMinimalDuration_InitializesCorrectly()
    {
        // Arrange
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Short Movie",
            2024,
            45,
            "Short",
            "Unknown",
            0,
            "https://example.com/short.jpg"
        );

        // Assert
        Assert.Equal(45, movieRegistered.Duration);
        Assert.Equal(0, movieRegistered.AgeRating);
    }

    [Fact]
    public void Constructor_WithLargeDuration_InitializesCorrectly()
    {
        // Arrange
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Long Movie",
            1960,
            240,
            "Epic",
            "Multiple Actors",
            12,
            "https://example.com/epic.jpg"
        );

        // Assert
        Assert.Equal(240, movieRegistered.Duration);
    }

    [Fact]
    public void Constructor_WithHighAgeRating_InitializesCorrectly()
    {
        // Arrange
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Adult Movie",
            2022,
            100,
            "Adult",
            "Adult Actor",
            18,
            "https://example.com/adult.jpg"
        );

        // Assert
        Assert.Equal(18, movieRegistered.AgeRating);
    }

    [Fact]
    public void Constructor_InheritsFromBaseDomainEvent()
    {
        // Arrange
        var beforeCreation = DateTime.UtcNow;
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Test Movie",
            2023,
            120,
            "Action",
            "Actor",
            12,
            "https://example.com/poster.jpg"
        );

        var afterCreation = DateTime.UtcNow;

        // Assert
        Assert.True(movieRegistered.OccurredOn >= beforeCreation && movieRegistered.OccurredOn <= afterCreation);
    }

    [Fact]
    public void Constructor_MultipleInstances_HaveDifferentIds()
    {
        // Arrange
        var movieId1 = Guid.NewGuid();
        var movieId2 = Guid.NewGuid();

        // Act
        var movieRegistered1 = new MovieRegistered(
            movieId1,
            "Movie 1",
            2023,
            120,
            "Action",
            "Actor 1",
            12,
            "https://example.com/poster1.jpg"
        );

        var movieRegistered2 = new MovieRegistered(
            movieId2,
            "Movie 2",
            2024,
            130,
            "Comedy",
            "Actor 2",
            16,
            "https://example.com/poster2.jpg"
        );

        // Assert
        Assert.NotEqual(movieRegistered1.MovieId, movieRegistered2.MovieId);
        Assert.NotEqual(movieRegistered1.Title, movieRegistered2.Title);
        Assert.NotEqual(movieRegistered1.ReleaseYear, movieRegistered2.ReleaseYear);
    }

    [Fact]
    public void Constructor_WithEmptyGenresAndActors_StoresEmptyStrings()
    {
        // Arrange
        var movieId = Guid.NewGuid();

        // Act
        var movieRegistered = new MovieRegistered(
            movieId,
            "Minimal Movie",
            2023,
            90,
            "",
            "",
            0,
            "https://example.com/poster.jpg"
        );

        // Assert
        Assert.Empty(movieRegistered.Genres);
        Assert.Empty(movieRegistered.Actors);
    }
}
