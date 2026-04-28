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

        public Task<Optional<Movie>> ById(MovieId id) => throw new NotImplementedException();
        public Task Remove(Movie movie) => throw new NotImplementedException();
        
        public Task<bool> Exists(MovieId id) => throw new NotImplementedException();
    }

    private class FakeUnitOfWork : IUnitOfWork
    {
        private readonly FakeMoviesRepository _repository;
        public bool DidCommit { get; private set; }

        public FakeUnitOfWork(FakeMoviesRepository repository)
        {
            _repository = repository;
        }

        public Task Do()
        {
            DidCommit = true;
            return Task.CompletedTask;
        }

        public TRepository Repo<TRepository>() where TRepository : IRepository
        {
            return (TRepository)(object)_repository;
        }

        public Task Save<TRepository>(IAggregateRoot aggregateRoot) where TRepository : IRepository
        {
            return _repository.Save((Movie)aggregateRoot);
        }
        
        public Task Remove(IAggregateRoot aggregateRoot) => throw new NotImplementedException();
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
}