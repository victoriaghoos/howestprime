using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.Movies;

namespace UnitTests.Application.Movies;

public class FindMovieByIdTests
{
    #region Fakes

    private sealed class FakeSearchMovieCatalogQuery : ISearchMovieCatalogQuery
    {
        public MovieDataFilters.ById? ReceivedFilter { get; private set; }
        public IReadOnlyList<MovieData> Result { get; set; } = Array.Empty<MovieData>();

        // Deze methode wordt in deze specifieke test niet verwacht, dus gooien we een exception
        public Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ByTitleAndGenres filter)
        {
            throw new InvalidOperationException("Onverwachte aanroep: Fetch op basis van Titel en Genres wordt niet verwacht bij FindMovieById.");
        }

        // Dit is de methode die de Use Case wél aanroept
        public Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ById filter)
        {
            ReceivedFilter = filter;
            return Task.FromResult(Result);
        }
    }

    private sealed class FakeAuthorizationService : IAuthorizationService
    {
        public bool ShouldAllow { get; set; } = true;
        public string? ReceivedRole { get; private set; }
        public string? ReceivedAction { get; private set; }

        public bool HasPermission(string role, string action)
        {
            ReceivedRole = role;
            ReceivedAction = action;
            return ShouldAllow;
        }
    }

    #endregion

    [Fact]
    public async Task Execute_WhenUserNotAuthorized_ThrowsUnauthorizedAccessException()
    {
        // Arrange
        var fakeQuery = new FakeSearchMovieCatalogQuery();
        var fakeAuthService = new FakeAuthorizationService { ShouldAllow = false }; 
        var useCase = new FindMovieById(fakeQuery, fakeAuthService);

        var input = new FindMovieByIdInput(Guid.NewGuid(), "customer");

        // Act & Assert
        var exception = await Assert.ThrowsAsync<UnauthorizedAccessException>(() => useCase.Execute(input));
        
        Assert.Contains("Only managers are allowed to find a movie by id.", exception.Message);
        
        // Verifieer dat de query nooit is aangeroepen omdat hij al afbrak bij autorisatie
        Assert.Null(fakeQuery.ReceivedFilter);
        
        Assert.Equal("customer", fakeAuthService.ReceivedRole);
        Assert.Equal(nameof(FindMovieById), fakeAuthService.ReceivedAction);
    }

    [Fact]
    public async Task Execute_WhenAuthorizedButMovieNotFound_ThrowsKeyNotFoundException()
    {
        // Arrange
        // We geven een lege lijst terug om te simuleren dat de film niet bestaat
        var fakeQuery = new FakeSearchMovieCatalogQuery { Result = new List<MovieData>() };
        var fakeAuthService = new FakeAuthorizationService { ShouldAllow = true }; 
        var useCase = new FindMovieById(fakeQuery, fakeAuthService);

        var movieId = Guid.NewGuid();
        var input = new FindMovieByIdInput(movieId, "manager");

        // Act & Assert
        var exception = await Assert.ThrowsAsync<KeyNotFoundException>(() => useCase.Execute(input));
        
        Assert.Contains($"Movie with id {movieId} was not found.", exception.Message);
        
        // Verifieer dat de query netjes is aangeroepen met de juiste parameter
        Assert.NotNull(fakeQuery.ReceivedFilter);
        Assert.Equal(movieId, fakeQuery.ReceivedFilter!.Id);
    }

    [Fact]
    public async Task Execute_WhenAuthorizedAndMovieExists_ReturnsMovieData()
    {
        // Arrange
        var expectedMovieId = Guid.NewGuid();
        var expectedMovie = new MovieData
        {
            Id = expectedMovieId,
            Title = "The Matrix",
            Description = "A description",
            Duration = 136,
            ReleaseYear = 1999,
            Genres = new List<GenreData>(),
            Actors = new List<ActorData>(),
            AgeRating = 12,
            PosterUrl = "https://example.com/matrix.jpg"
        };

        var fakeQuery = new FakeSearchMovieCatalogQuery
        {
            Result = new List<MovieData> { expectedMovie }
        };
        var fakeAuthService = new FakeAuthorizationService { ShouldAllow = true }; 
        var useCase = new FindMovieById(fakeQuery, fakeAuthService);

        var input = new FindMovieByIdInput(expectedMovieId, "manager");

        // Act
        var result = await useCase.Execute(input);

        // Assert
        Assert.NotNull(result);
        Assert.Equal(expectedMovie.Id, result.Id);
        Assert.Equal("The Matrix", result.Title);
        
        // Controleer of de juiste methode en parameters zijn gebruikt
        Assert.NotNull(fakeQuery.ReceivedFilter);
        Assert.Equal(expectedMovieId, fakeQuery.ReceivedFilter!.Id);
        
        Assert.Equal("manager", fakeAuthService.ReceivedRole);
        Assert.Equal(nameof(FindMovieById), fakeAuthService.ReceivedAction);
    }

    [Fact]
    public void FindMovieByIdInput_RecordMethods_AreCovered()
    {
        // Arrange
        var id = Guid.NewGuid();
        var input1 = new FindMovieByIdInput(id, "manager");
        var input2 = new FindMovieByIdInput(id, "manager");

        // Assert (100% coverage voor de record methoden)
        Assert.Equal(input1, input2);
        Assert.True(input1 == input2);
        Assert.False(input1 != input2);
        Assert.Equal(input1.GetHashCode(), input2.GetHashCode());
        Assert.NotNull(input1.ToString());

        var inputCopy = input1 with { UserRole = "admin" };
        Assert.NotNull(inputCopy);
        Assert.NotSame(input1, inputCopy);
    }
}