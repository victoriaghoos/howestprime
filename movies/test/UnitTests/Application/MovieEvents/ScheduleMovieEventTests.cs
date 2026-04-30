using Aornis;
using Howestprime.Movies.Application.MovieEvents;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Movies.ValueObjects;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.Rooms.ValueObjects;
using Howestprime.Movies.Domain.Shared;

namespace UnitTests.Application.MovieEvents;

public class ScheduleMovieEventTests
{
	private sealed class FakeMovieRepository : IMovieRepository
	{
		public Movie? Movie { get; set; }

		public Task<bool> Exists(MovieId id) => Task.FromResult(Movie != null);

		public Task<Optional<Movie>> ById(MovieId id)
		{
			return Task.FromResult(Movie != null
				? Optional.Of(Movie)
				: Optional<Movie>.Empty);
		}

		public Task Save(Movie aggregateRoot) => Task.CompletedTask;

		public Task Remove(Movie aggregateRoot) => Task.CompletedTask;
	}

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
		public MovieEvent? ExistingEvent { get; set; }
		public MovieEvent? SavedEvent { get; private set; }
		public RoomId? LastRoomId { get; private set; }
		public Showtime? LastShowtime { get; private set; }

		public Task<bool> Exists(MovieEventId id) => Task.FromResult(false);

		public Task<Optional<MovieEvent>> ById(MovieEventId id)
		{
			return Task.FromResult(Optional<MovieEvent>.Empty);
		}

		public Task<MovieEvent?> ByShowtimeAndRoomID(Showtime showtime, RoomId roomId)
		{
			LastShowtime = showtime;
			LastRoomId = roomId;
			return Task.FromResult(ExistingEvent);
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
		private readonly FakeMovieRepository _movieRepository;
		private readonly FakeRoomRepository _roomRepository;
		private readonly FakeMovieEventRepository _movieEventRepository;

		public bool DidCommit { get; private set; }
		public bool ThrowOnDo { get; set; }

		public FakeUnitOfWork(
			FakeMovieRepository movieRepository,
			FakeRoomRepository roomRepository,
			FakeMovieEventRepository movieEventRepository)
		{
			_movieRepository = movieRepository;
			_roomRepository = roomRepository;
			_movieEventRepository = movieEventRepository;
		}

		public Task Do()
		{
			if (ThrowOnDo) throw new Exception("Simulated database crash!");
			DidCommit = true;
			return Task.CompletedTask;
		}

		public TRepository Repo<TRepository>() where TRepository : IRepository
		{
			if (typeof(TRepository) == typeof(IMovieRepository))
				return (TRepository)(object)_movieRepository;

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

	private static Movie CreateMovie()
	{
		return Movie.Create(
			MovieTitle.Create("The Matrix"),
			"A computer hacker learns from mysterious rebels about the true nature of his reality.",
			MovieDuration.Create(136),
			ReleaseYear.Create(1999),
			AgeRating.Create(12),
			PosterUrl.Create("https://example.com/matrix.jpg"),
			new List<Genre>(),
			new List<Actor>()
		);
	}

	[Fact]
	public async Task Execute_WhenMovieDoesNotExist_ThrowsExceptionAndDoesNotCommit()
	{
		// Arrange
		var movieRepository = new FakeMovieRepository();
		var roomRepository = new FakeRoomRepository();
		var eventRepository = new FakeMovieEventRepository();
		var unitOfWork = new FakeUnitOfWork(movieRepository, roomRepository, eventRepository);
		var useCase = new ScheduleMovieEvent(unitOfWork);

		var input = new ScheduleMovieEventInput(Guid.NewGuid(), Guid.NewGuid(), DateTime.Now.AddDays(1).Date.AddHours(15));

		// Act & Assert
		var exception = await Assert.ThrowsAsync<Exception>(() => useCase.Execute(input));

		Assert.Equal($"Movie {input.MovieId} is niet geregistreerd.", exception.Message);
		Assert.False(unitOfWork.DidCommit);
		Assert.Null(eventRepository.SavedEvent);
	}

	[Fact]
	public async Task Execute_WhenExistingEventExists_UpdatesEventAndCommits()
	{
		// Arrange
		var movieId = new MovieId(Guid.NewGuid());
		var roomId = new RoomId(Guid.NewGuid());
		var showtime = Showtime.Create(DateTime.Now.AddDays(1).Date.AddHours(15));

		var movieRepository = new FakeMovieRepository
		{
			Movie = CreateMovie()
		};

		var existingEvent = MovieEvent.Create(
			new MovieId(Guid.NewGuid()),
			roomId,
			showtime,
			MovieEventCapacity.Create(100)
		);

		var eventRepository = new FakeMovieEventRepository
		{
			ExistingEvent = existingEvent
		};

		var unitOfWork = new FakeUnitOfWork(movieRepository, new FakeRoomRepository(), eventRepository);
		var useCase = new ScheduleMovieEvent(unitOfWork);

		var input = new ScheduleMovieEventInput(movieId.Value, roomId.Value, showtime.Value);

		// Act
		var result = await useCase.Execute(input);

		// Assert
		Assert.Equal(existingEvent.Id.Value, result);
		Assert.True(unitOfWork.DidCommit);
		Assert.NotNull(eventRepository.SavedEvent);
		Assert.Equal(movieId, eventRepository.SavedEvent!.MovieId);
		Assert.Equal(roomId, eventRepository.SavedEvent.RoomId);
	}

	[Fact]
	public async Task Execute_WhenNoExistingEvent_CreatesNewEventAndCommits()
	{
		// Arrange
		var movieId = new MovieId(Guid.NewGuid());
		var roomId = new RoomId(Guid.NewGuid());
		var showtime = DateTime.Now.AddDays(1).Date.AddHours(19);

		var movieRepository = new FakeMovieRepository
		{
			Movie = CreateMovie()
		};

		var roomRepository = new FakeRoomRepository
		{
			Room = Room.Create(RoomName.Create("Room 1"), RoomCapacity.Create(180), roomId)
		};

		var eventRepository = new FakeMovieEventRepository();
		var unitOfWork = new FakeUnitOfWork(movieRepository, roomRepository, eventRepository);
		var useCase = new ScheduleMovieEvent(unitOfWork);

		var input = new ScheduleMovieEventInput(movieId.Value, roomId.Value, showtime);

		// Act
		var result = await useCase.Execute(input);

		// Assert
		Assert.True(unitOfWork.DidCommit);
		Assert.NotNull(eventRepository.SavedEvent);
		Assert.Equal(result, eventRepository.SavedEvent!.Id.Value);
		Assert.Equal(movieId, eventRepository.SavedEvent.MovieId);
		Assert.Equal(roomId, eventRepository.SavedEvent.RoomId);
		Assert.Equal(180, eventRepository.SavedEvent.Capacity.Value);
	}

	[Fact]
	public void ScheduleMovieEventInput_RecordMethods_AreCovered()
	{
		// Arrange
		var movieId = Guid.NewGuid();
		var roomId = Guid.NewGuid();
		var showtime = DateTime.Now.AddDays(1).Date.AddHours(15);
		var input1 = new ScheduleMovieEventInput(movieId, roomId, showtime);
		var input2 = new ScheduleMovieEventInput(movieId, roomId, showtime);

		// Assert
		Assert.Equal(input1, input2);
		Assert.True(input1 == input2);
		Assert.False(input1 != input2);
		Assert.Equal(input1.GetHashCode(), input2.GetHashCode());
		Assert.NotNull(input1.ToString());

		var inputCopy = input1 with { RoomId = Guid.NewGuid() };
		Assert.NotNull(inputCopy);
		Assert.NotSame(input1, inputCopy);
	}
}
