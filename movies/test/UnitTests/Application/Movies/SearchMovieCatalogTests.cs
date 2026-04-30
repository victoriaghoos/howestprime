using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.Movies;

namespace UnitTests.Application.Movies;

public class SearchMovieCatalogTests
{
    private sealed class FakeSearchMovieCatalogQuery : ISearchMovieCatalogQuery
    {
        public MovieDataFilters.ByTitleAndGenres? ReceivedFilter { get; private set; }
        public IReadOnlyList<MovieData> Result { get; set; } = Array.Empty<MovieData>();

        public Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ByTitleAndGenres filter)
        {
            ReceivedFilter = filter;
            return Task.FromResult(Result);
        }

        public Task<IReadOnlyList<MovieData>> Fetch(MovieDataFilters.ById filter)
        {
            throw new InvalidOperationException("Onverwachte aanroep: Fetch op basis van Id wordt niet verwacht tijdens het zoeken in de catalogus.");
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

    [Fact]
    public async Task Execute_WhenUserNotAuthorized_ThrowsUnauthorizedAccessException()
    {
        // Arrange
        var fakeQuery = new FakeSearchMovieCatalogQuery();
        var fakeAuthService = new FakeAuthorizationService { ShouldAllow = false }; 
        var useCase = new SearchMovieCatalog(fakeQuery, fakeAuthService);

        var input = new SearchMovieCatalogInput(
            "Matrix",
            new List<string> { "Action" },
            "customer"
        );

        // Act & Assert
        var exception = await Assert.ThrowsAsync<UnauthorizedAccessException>(() => useCase.Execute(input));
        
        Assert.Equal("You do not have permission to search the complete catalog.", exception.Message);
        
        Assert.Null(fakeQuery.ReceivedFilter);
        
        Assert.Equal("customer", fakeAuthService.ReceivedRole);
        Assert.Equal(nameof(SearchMovieCatalog), fakeAuthService.ReceivedAction);
    }

    [Fact]
    public async Task Execute_WhenUserIsAuthorized_UsesQueryWithNormalizedGenres()
    {
        // Arrange
        var fakeQuery = new FakeSearchMovieCatalogQuery
        {
            Result = new List<MovieData>
            {
                new MovieData
                {
                    Id = Guid.NewGuid(),
                    Title = "The Matrix",
                    Description = "A description",
                    Duration = 136,
                    ReleaseYear = 1999,
                    Genres = new List<GenreData> { new GenreData { Value = "Action" } },
                    Actors = new List<ActorData>(),
                    AgeRating = 12,
                    PosterUrl = "https://example.com/matrix.jpg"
                }
            }
        };
        var fakeAuthService = new FakeAuthorizationService { ShouldAllow = true }; 
        var useCase = new SearchMovieCatalog(fakeQuery, fakeAuthService);

        var input = new SearchMovieCatalogInput(
            "Matrix",
            new List<string> { "Sci-Fi", "Action" },
            "manager"
        );

        // Act
        var result = await useCase.Execute(input);

        // Assert
        Assert.Equal(fakeQuery.Result, result);
        
        Assert.NotNull(fakeQuery.ReceivedFilter);
        Assert.Equal("Matrix", fakeQuery.ReceivedFilter!.Title);
        Assert.Equal(2, fakeQuery.ReceivedFilter.Genres.Count);
        Assert.Equal("Sci-Fi", fakeQuery.ReceivedFilter.Genres[0].Value);
        Assert.Equal("Action", fakeQuery.ReceivedFilter.Genres[1].Value);
        
        Assert.Equal("manager", fakeAuthService.ReceivedRole);
        Assert.Equal(nameof(SearchMovieCatalog), fakeAuthService.ReceivedAction);
    }

    [Fact]
    public void SearchMovieCatalogInput_RecordMethods_AreCovered()
    {
        // Arrange
        var genres = new List<string> { "Action", "Sci-Fi" };
        var input1 = new SearchMovieCatalogInput("Matrix", genres, "manager");
        var input2 = new SearchMovieCatalogInput("Matrix", genres, "manager");

        // Assert
        Assert.Equal(input1, input2);
        Assert.True(input1 == input2);
        Assert.False(input1 != input2);
        Assert.Equal(input1.GetHashCode(), input2.GetHashCode());
        Assert.NotNull(input1.ToString());

        var inputCopy = input1 with { Title = "Matrix Reloaded" };
        Assert.NotNull(inputCopy);
        Assert.NotSame(input1, inputCopy);
    }
}