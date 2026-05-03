using Aornis;
using Howestprime.Movies.Application.MovieEvents;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.Rooms.ValueObjects;
using Howestprime.Movies.Domain.Shared;

namespace UnitTests.Application.MovieEvents;

public class BookMovieEventTests
{
    private sealed class FakeRoomRepository : IRoomRepository
    {
        public Room? Room { get; set; }

        public Task<bool> Exists(RoomId id) => Task.FromResult(Room != null && Room.Id.Equals(id));

        public Task<Optional<Room>> ById(RoomId id)
        {
            return Task.FromResult(Room != null && Room.Id.Equals(id)
                ? Optional.Of(Room)
                : Optional<Room>.Empty);
        }

        public Task Save(Room aggregateRoot) => Task.CompletedTask;

        public Task Remove(Room aggregateRoot) => Task.CompletedTask;
    }

    private sealed class FakeMovieEventRepository : IMovieEventRepository
    {
        public MovieEvent? MovieEvent { get; set; }
        public MovieEvent? SavedEvent { get; private set; }

        public Task<bool> Exists(MovieEventId id) => Task.FromResult(MovieEvent != null && MovieEvent.Id.Equals(id));

        public Task<Optional<MovieEvent>> ById(MovieEventId id)
        {
            return Task.FromResult(MovieEvent != null && MovieEvent.Id.Equals(id)
                ? Optional.Of(MovieEvent)
                : Optional<MovieEvent>.Empty);
        }

        public Task<MovieEvent?> ByShowtimeAndRoomID(Showtime showtime, RoomId roomId)
        {
            return Task.FromResult<MovieEvent?>(null);
        }

        public Task Save(MovieEvent aggregateRoot)
        {
            SavedEvent = aggregateRoot;
            return Task.CompletedTask;
        }

        public Task Remove(MovieEvent aggregateRoot) => Task.CompletedTask;
    }

    private sealed class FakeUnitOfWork : IUnitOfWork
    {
        private readonly FakeRoomRepository _roomRepository;
        private readonly FakeMovieEventRepository _movieEventRepository;

        public bool DidCommit { get; private set; }

        public FakeUnitOfWork(
            FakeRoomRepository roomRepository,
            FakeMovieEventRepository movieEventRepository)
        {
            _roomRepository = roomRepository;
            _movieEventRepository = movieEventRepository;
        }

        public Task Do()
        {
            DidCommit = true;
            return Task.CompletedTask;
        }

        public TRepository Repo<TRepository>() where TRepository : IRepository
        {
            if (typeof(TRepository) == typeof(IRoomRepository))
                return (TRepository)(object)_roomRepository;

            if (typeof(TRepository) == typeof(IMovieEventRepository))
                return (TRepository)(object)_movieEventRepository;

            throw new NotSupportedException($"Repository {typeof(TRepository).Name} is not supported in this fake.");
        }

        public Task Save<TRepository>(IAggregateRoot aggregateRoot) where TRepository : IRepository
        {
            if (typeof(TRepository) == typeof(IMovieEventRepository))
                return _movieEventRepository.Save((MovieEvent)aggregateRoot);

            throw new NotSupportedException($"Save for {typeof(TRepository).Name} is not supported in this fake.");
        }

        public Task Remove(IAggregateRoot aggregateRoot) => Task.CompletedTask;
    }

    [Fact]
    public async Task Execute_WhenMovieEventDoesNotExist_ThrowsExceptionAndDoesNotCommit()
    {
        // Arrange
        var roomRepository = new FakeRoomRepository();
        var eventRepository = new FakeMovieEventRepository();
        var unitOfWork = new FakeUnitOfWork(roomRepository, eventRepository);
        var useCase = new BookMovieEvent(unitOfWork);

        var input = new BookMovieEventInput(Guid.NewGuid(), 2, 1);

        // Act & Assert
        var exception = await Assert.ThrowsAsync<Exception>(() => useCase.Execute(input));

        Assert.Equal($"MovieEvent {input.MovieEventId} is not found.", exception.Message);
        Assert.False(unitOfWork.DidCommit);
        Assert.Null(eventRepository.SavedEvent);
    }[Fact]
    public async Task Execute_WhenRoomDoesNotExist_ThrowsExceptionAndDoesNotCommit()
    {
        // Arrange
        var roomRepository = new FakeRoomRepository(); 
        
        var movieId = new MovieId(Guid.NewGuid());
        var roomId = new RoomId(Guid.NewGuid());
        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var capacity = MovieEventCapacity.Create(100);
        
        var existingEvent = MovieEvent.Create(movieId, roomId, showtime, capacity);

        var eventRepository = new FakeMovieEventRepository
        {
            MovieEvent = existingEvent
        };

        var unitOfWork = new FakeUnitOfWork(roomRepository, eventRepository);
        var useCase = new BookMovieEvent(unitOfWork);

        var input = new BookMovieEventInput(existingEvent.Id.Value, 2, 1);

        // Act & Assert
        var exception = await Assert.ThrowsAsync<Exception>(() => useCase.Execute(input));

        Assert.Equal($"Room {roomId.Value} does not exist.", exception.Message);
        Assert.False(unitOfWork.DidCommit);
        Assert.Null(eventRepository.SavedEvent);
    }

    [Fact]
    public async Task Execute_WhenAllValid_CreatesBookingAndCommits()
    {
        // Arrange
        var movieId = new MovieId(Guid.NewGuid());
        var roomId = new RoomId(Guid.NewGuid());
        
        var room = Room.Create(RoomName.Create("IMAX Zaal"), RoomCapacity.Create(200), roomId);
        var roomRepository = new FakeRoomRepository { Room = room };

        var showtime = Showtime.Create(DateTime.UtcNow.Date.AddDays(5).AddHours(15));
        var capacity = MovieEventCapacity.Create(100);
        var existingEvent = MovieEvent.Create(movieId, roomId, showtime, capacity);
        
        var eventRepository = new FakeMovieEventRepository { MovieEvent = existingEvent };

        var unitOfWork = new FakeUnitOfWork(roomRepository, eventRepository);
        var useCase = new BookMovieEvent(unitOfWork);

        var input = new BookMovieEventInput(existingEvent.Id.Value, 2, 1);

        // Act
        var resultId = await useCase.Execute(input);

        // Assert
        Assert.NotEqual(Guid.Empty, resultId); 
        Assert.True(unitOfWork.DidCommit);
        Assert.NotNull(eventRepository.SavedEvent);
        
        Assert.Single(eventRepository.SavedEvent.Bookings);
        Assert.Equal(3, eventRepository.SavedEvent.Visitors);
    }

    [Fact]
    public void BookMovieEventInput_RecordMethods_AreCovered()
    {
        // Arrange
        var eventId = Guid.NewGuid();
        var input1 = new BookMovieEventInput(eventId, 2, 1);
        var input2 = new BookMovieEventInput(eventId, 2, 1);

        // Assert
        Assert.Equal(input1, input2);
        Assert.True(input1 == input2);
        Assert.False(input1 != input2);
        Assert.Equal(input1.GetHashCode(), input2.GetHashCode());
        Assert.NotNull(input1.ToString());

        var inputCopy = input1 with { StandardVisitors = 5 };
        Assert.NotNull(inputCopy);
        Assert.NotSame(input1, inputCopy);
    }
}