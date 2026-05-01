using Howestprime.Movies.Application.Contracts.Data;
using Howestprime.Movies.Application.Contracts.Data.Filters;
using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Application.MovieEvents;

namespace UnitTests.Application.MovieEvents;

public class SearchMovieEventsInTimerangeTests
{
	private sealed class FakeSearchMovieEventsQuery : ISearchMovieEventsQuery
	{
		public MovieEventDataFilters.ByTimeRange? ReceivedFilter { get; private set; }
		public IReadOnlyList<MovieEventData> Result { get; set; } = Array.Empty<MovieEventData>();

		public Task<IReadOnlyList<MovieEventData>> Fetch(MovieEventDataFilters.ByTimeRange filter)
		{
			ReceivedFilter = filter;
			return Task.FromResult(Result);
		}
	}

	private static MovieEventData CreateMovieEvent(Guid movieId, Guid roomId, DateTime showtime)
	{
		return new MovieEventData
		{
			Id = Guid.NewGuid(),
			Showtime = showtime,
			Capacity = 120,
			Movie = new MovieData
			{
				Id = movieId,
				Title = "The Matrix",
				Description = "A computer hacker learns the truth about reality.",
				Duration = 136,
				ReleaseYear = 1999,
				Genres = new List<GenreData> { new() { Value = "Sci-Fi" } },
				Actors = new List<ActorData> { new() { Value = "Keanu Reeves" } },
				AgeRating = 12,
				PosterUrl = "https://example.com/matrix.jpg"
			},
			Room = new RoomData
			{
				Id = roomId,
				Name = "Room 1",
				Capacity = 180
			}
		};
	}

	[Fact]
	public async Task Execute_WithExplicitDates_UsesUtcConvertedRangeAndReturnsQueryResult()
	{
		var fakeQuery = new FakeSearchMovieEventsQuery();
		var useCase = new SearchMovieEventsInTimerange(fakeQuery);

		var fromDate = DateTime.SpecifyKind(new DateTime(2026, 5, 10, 15, 0, 0), DateTimeKind.Local);
		var toDate = DateTime.SpecifyKind(new DateTime(2026, 5, 12, 18, 0, 0), DateTimeKind.Local);
		var expectedResult = new List<MovieEventData>
		{
			CreateMovieEvent(Guid.NewGuid(), Guid.NewGuid(), toDate.ToUniversalTime())
		};
		fakeQuery.Result = expectedResult;

		var input = new SearchMovieEventsInTimerangeInput(fromDate, toDate);

		var result = await useCase.Execute(input);

		Assert.Same(expectedResult, result);
		Assert.NotNull(fakeQuery.ReceivedFilter);
		Assert.Equal(fromDate.ToUniversalTime(), fakeQuery.ReceivedFilter!.FromDate);
		Assert.Equal(toDate.ToUniversalTime(), fakeQuery.ReceivedFilter.ToDate);
	}

	[Fact]
	public async Task Execute_WithNullDates_UsesNowAndNext14Days()
	{
		var fakeQuery = new FakeSearchMovieEventsQuery();
		var useCase = new SearchMovieEventsInTimerange(fakeQuery);

		var before = DateTime.UtcNow;

		var result = await useCase.Execute(new SearchMovieEventsInTimerangeInput(null, null));

		var after = DateTime.UtcNow;

		Assert.Empty(result);
		Assert.NotNull(fakeQuery.ReceivedFilter);
		Assert.InRange(fakeQuery.ReceivedFilter!.FromDate, before.AddMilliseconds(-50), after.AddMilliseconds(50));
		Assert.InRange(fakeQuery.ReceivedFilter.ToDate, before.AddDays(14).AddMilliseconds(-50), after.AddDays(14).AddMilliseconds(50));
	}

	[Fact]
	public async Task Execute_WhenFromDateIsAfterToDate_ThrowsArgumentException()
	{
		var fakeQuery = new FakeSearchMovieEventsQuery();
		var useCase = new SearchMovieEventsInTimerange(fakeQuery);

		var input = new SearchMovieEventsInTimerangeInput(
			DateTime.UtcNow.AddDays(2),
			DateTime.UtcNow.AddDays(1));

		var exception = await Assert.ThrowsAsync<ArgumentException>(() => useCase.Execute(input));

		Assert.Equal("The start date cannot be after the end date.", exception.Message);
		Assert.Null(fakeQuery.ReceivedFilter);
	}

	[Fact]
	public void SearchMovieEventsInTimerangeInput_RecordMethods_AreCovered()
	{
		var fromDate = DateTime.UtcNow;
		var toDate = DateTime.UtcNow.AddDays(14);

		var input1 = new SearchMovieEventsInTimerangeInput(fromDate, toDate);
		var input2 = new SearchMovieEventsInTimerangeInput(fromDate, toDate);

		Assert.Equal(input1, input2);
		Assert.True(input1 == input2);
		Assert.False(input1 != input2);
		Assert.Equal(input1.GetHashCode(), input2.GetHashCode());
		Assert.NotNull(input1.ToString());

		var inputCopy = input1 with { ToDate = toDate.AddDays(1) };
		Assert.NotSame(input1, inputCopy);
		Assert.NotEqual(input1, inputCopy);
	}
}