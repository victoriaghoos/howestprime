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
    }

    [Fact]
    public async Task Execute_WhenUserIsCustomer_ThrowsUnauthorizedAccessException()
    {
        // Arrange
        var fakeQuery = new FakeSearchMovieCatalogQuery();
        var useCase = new SearchMovieCatalog(fakeQuery);

        var input = new SearchMovieCatalogInput(
            "Matrix",
            new List<string> { "Action" },
            "customer"
        );

        // Act & Assert
        await Assert.ThrowsAsync<UnauthorizedAccessException>(() => useCase.Execute(input));
        Assert.Null(fakeQuery.ReceivedFilter);
    }

    [Fact]
    public async Task Execute_WhenUserIsManager_UsesQueryWithNormalizedGenres()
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
        var useCase = new SearchMovieCatalog(fakeQuery);

        var input = new SearchMovieCatalogInput(
            "Matrix",
            new List<string> { "Sci-Fi", "Action" },
            "manager"
        );

        // Act
        var result = await useCase.Execute(input);

        // Assert
        Assert.Same(fakeQuery.Result, result);
        Assert.NotNull(fakeQuery.ReceivedFilter);
        Assert.Equal("Matrix", fakeQuery.ReceivedFilter!.Title);
        Assert.Equal(2, fakeQuery.ReceivedFilter.Genres.Count);
        Assert.Equal("Sci-Fi", fakeQuery.ReceivedFilter.Genres[0].Value);
        Assert.Equal("Action", fakeQuery.ReceivedFilter.Genres[1].Value);
    }

    [Fact]
    public async Task Execute_WhenUserRoleHasDifferentCasing_StillAllowsManager()
    {
        // Arrange
        var fakeQuery = new FakeSearchMovieCatalogQuery();
        var useCase = new SearchMovieCatalog(fakeQuery);

        var input = new SearchMovieCatalogInput(
            "Matrix",
            new List<string> { "Action" },
            "MANAGER"
        );

        // Act
        await useCase.Execute(input);

        // Assert
        Assert.NotNull(fakeQuery.ReceivedFilter);
        Assert.Equal("Matrix", fakeQuery.ReceivedFilter!.Title);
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