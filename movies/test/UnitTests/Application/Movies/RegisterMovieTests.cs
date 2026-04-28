using Microsoft.Extensions.Logging.Abstractions;
using Howestprime.Movies.Application.Movies;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Shared;
using Aornis;

namespace UnitTests.Application.Movies;

public class RegisterMovieTests
{
    private class FakeMoviesRepository : IMoviesRepository
    {
        public List<Movie> SavedMovies { get; } = new();

        public Task Save(Movie movie)
        {
            SavedMovies.Add(movie);
            return Task.CompletedTask;
        }

        public Task<Optional<Movie>> ById(MovieId id) => Task.FromResult(Optional<Movie>.Empty);
        public Task Remove(Movie movie) => Task.CompletedTask;
        public Task<bool> Exists(MovieId id) => Task.FromResult(false);
    }

    private class FakeUnitOfWork : IUnitOfWork
    {
        private readonly FakeMoviesRepository _repository;
        public bool DidCommit { get; private set; }
        public bool ThrowOnDo { get; set; } 
        public bool ThrowOnSave { get; set; }

        public FakeUnitOfWork(FakeMoviesRepository repository)
        {
            _repository = repository;
        }

        public Task Do()
        {
            if (ThrowOnDo) throw new Exception("Simulated database crash!");
            DidCommit = true;
            return Task.CompletedTask;
        }

        public TRepository Repo<TRepository>() where TRepository : IRepository
        {
            return (TRepository)(object)_repository;
        }

        public Task Save<TRepository>(IAggregateRoot aggregateRoot) where TRepository : IRepository
        {
            if (ThrowOnSave) throw new Exception("Simulated save crash!"); 
            return _repository.Save((Movie)aggregateRoot);
        }
        
        public Task Remove(IAggregateRoot aggregateRoot) => Task.CompletedTask;
    }

    [Fact]
    public async Task Execute_ValidInput_CreatesMovieAndCommitsTransaction()
    {
        // Arrange
        var fakeRepository = new FakeMoviesRepository();
        var fakeUnitOfWork = new FakeUnitOfWork(fakeRepository);
        var logger = NullLogger<RegisterMovie>.Instance; 
        
        var useCase = new RegisterMovie(fakeUnitOfWork, logger);

        var input = new RegisterMovieInput(
            "The Matrix",
            "A computer hacker learns from mysterious rebels about the true nature of his reality.",
            136,
            1999,
            new List<string> { "Sci-Fi", "Action" },
            new List<string> { "Keanu Reeves", "Laurence Fishburne" },
            12,
            "https://example.com/matrix.jpg"
        );

        // Act
        var resultId = await useCase.Execute(input);

        // Assert
        Assert.NotNull(resultId); 
        Assert.True(Guid.TryParse(resultId, out _)); 
        
        Assert.Single(fakeRepository.SavedMovies); 
        Assert.True(fakeUnitOfWork.DidCommit);     
        
        var savedMovie = fakeRepository.SavedMovies.First(); 
        
        Assert.Equal("The Matrix", savedMovie.Title.Value);
        Assert.Equal(1999, savedMovie.ReleaseYear.Value); 
    }
    
    [Fact]
    public async Task Execute_WhenDomainCreationFails_ThrowsExceptionAndDoesNotCommit()
    {
        // Arrange
        var fakeRepository = new FakeMoviesRepository();
        var fakeUnitOfWork = new FakeUnitOfWork(fakeRepository);
        var logger = NullLogger<RegisterMovie>.Instance; 
        
        var useCase = new RegisterMovie(fakeUnitOfWork, logger);

        var invalidInput = new RegisterMovieInput(
            "", 
            "Description",
            -10, 
            1999,
            new List<string> { "Sci-Fi" },
            new List<string> { "Keanu Reeves" },
            12,
            "https://example.com/matrix.jpg"
        );

        // Act & Assert
        await Assert.ThrowsAnyAsync<Exception>(() => useCase.Execute(invalidInput));

        Assert.Empty(fakeRepository.SavedMovies); 
        Assert.False(fakeUnitOfWork.DidCommit);     
    }

    [Fact]
    public async Task Execute_WhenDatabaseFails_ThrowsException()
    {
        // Arrange
        var fakeRepository = new FakeMoviesRepository();
        
        var fakeUnitOfWork = new FakeUnitOfWork(fakeRepository) { ThrowOnDo = true }; 
        var logger = NullLogger<RegisterMovie>.Instance; 
        
        var useCase = new RegisterMovie(fakeUnitOfWork, logger);

        var input = new RegisterMovieInput(
            "The Matrix", 
            "Desc", 
            136, 
            1999, 
            new List<string> { "Sci-Fi" }, 
            new List<string> { "Keanu Reeves" }, 
            12, 
            "https://example.com/poster.jpg" 
        );

        // Act & Assert
        await Assert.ThrowsAsync<Exception>(() => useCase.Execute(input));
    }

    [Fact]
    public void RegisterMovieInput_RecordMethods_AreCovered()
    {      
        // Arrange
        var baseInput = new RegisterMovieInput("Title", "Desc", 120, 2024, new List<string>(), new List<string>(), 12, "url");
        var exactCopy = new RegisterMovieInput("Title", "Desc", 120, 2024, baseInput.Genres, baseInput.Actors, 12, "url");

        // Act & Assert: Basic Equals & Boxed Equals
        Assert.Equal(baseInput, exactCopy); 
        Assert.True(baseInput.Equals((object)exactCopy)); 

        Assert.NotEqual(baseInput, baseInput with { Title = "Diff Title" });
        Assert.NotEqual(baseInput, baseInput with { Description = "Diff Desc" });
        Assert.NotEqual(baseInput, baseInput with { Duration = 999 });
        Assert.NotEqual(baseInput, baseInput with { ReleaseYear = 1999 });
        Assert.NotEqual(baseInput, baseInput with { Genres = new List<string> { "Action" } });
        Assert.NotEqual(baseInput, baseInput with { Actors = new List<string> { "Tom Cruise" } });
        Assert.NotEqual(baseInput, baseInput with { AgeRating = 16 });
        Assert.NotEqual(baseInput, baseInput with { PosterUrl = "diff_url" });

        Assert.False(baseInput.Equals(null));
        Assert.False(baseInput == null);
        Assert.True(baseInput != null);

        baseInput.Deconstruct(out var title, out var desc, out var dur, out var year, out var genres, out var actors, out var age, out var poster);
        Assert.Equal("Title", title);
        Assert.Equal("url", poster);
    }

    [Fact]
    public async Task Execute_WhenInputIsNull_ThrowsException()
    {
        // Arrange
        var fakeRepository = new FakeMoviesRepository();
        var fakeUnitOfWork = new FakeUnitOfWork(fakeRepository);
        var logger = NullLogger<RegisterMovie>.Instance; 
        
        var useCase = new RegisterMovie(fakeUnitOfWork, logger);

        // Act & Assert
        await Assert.ThrowsAsync<NullReferenceException>(() => useCase.Execute(null!));
    }

    [Fact]
    public async Task Execute_WhenSaveFails_ThrowsException()
    {
        // Arrange
        var fakeRepository = new FakeMoviesRepository();
        var fakeUnitOfWork = new FakeUnitOfWork(fakeRepository) { ThrowOnSave = true }; 
        var logger = NullLogger<RegisterMovie>.Instance; 
        
        var useCase = new RegisterMovie(fakeUnitOfWork, logger);

        var input = new RegisterMovieInput(
            "The Matrix", "Desc", 136, 1999, new List<string> { "Sci-Fi" }, new List<string> { "Keanu Reeves" }, 12, "https://example.com/poster.jpg"
        );

        // Act & Assert
        await Assert.ThrowsAsync<Exception>(() => useCase.Execute(input));
    }

    [Fact]
    public async Task Execute_WithEmptyCollections_Succeeds()
    {
        // Arrange
        var fakeRepository = new FakeMoviesRepository();
        var fakeUnitOfWork = new FakeUnitOfWork(fakeRepository);
        var logger = NullLogger<RegisterMovie>.Instance; 
        
        var useCase = new RegisterMovie(fakeUnitOfWork, logger);

        var input = new RegisterMovieInput(
            "The Matrix", "Desc", 136, 1999, new List<string>(), new List<string>(), 12, "https://example.com/poster.jpg"
        );

        // Act & Assert
        var resultId = await useCase.Execute(input);
        Assert.NotNull(resultId);
    }
    
    [Fact]
    public void RegisterMovieInput_RecordNullChecksAndOperators_FullyCovered()
    {
        var emptyGenres = new List<string>();
        var emptyActors = new List<string>();
        
        var input1 = new RegisterMovieInput("T", "D", 1, 1, emptyGenres, emptyActors, 1, "U");
        var input2 = new RegisterMovieInput("T", "D", 1, 1, emptyGenres, emptyActors, 1, "U");
        var diff = input1 with { Title = "X" };

        Assert.True(input1 == input2); 
        Assert.False(input1 != input2);
        Assert.False(input1 == diff);
        Assert.True(input1 != diff);

        var nullInput = new RegisterMovieInput(null!, null!, 0, 0, null!, null!, 0, null!);
        
        Assert.NotNull(nullInput.ToString()); 
        Assert.IsType<int>(nullInput.GetHashCode()); 
        
        Assert.False(input1.Equals(nullInput)); 
        Assert.False(nullInput.Equals(input1)); 
        Assert.True(nullInput.Equals(nullInput)); 
    }
}