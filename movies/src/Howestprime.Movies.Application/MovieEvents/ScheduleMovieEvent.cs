using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.MovieEvents;
using Howestprime.Movies.Domain.MovieEvents.ValueObjects;

namespace Howestprime.Movies.Application.MovieEvents;

// input DTO 
public sealed record ScheduleMovieEventInput(Guid MovieId, Guid RoomId, DateTime Showtime);

// command Use Case
public class ScheduleMovieEvent : IUseCase<ScheduleMovieEventInput, Guid>
{
    private readonly IUnitOfWork _unitOfWork;

    public ScheduleMovieEvent(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    public async Task<Guid> Execute(ScheduleMovieEventInput input)
    {
        var movieRepo = _unitOfWork.Repo<IMovieRepository>();
        var roomRepo = _unitOfWork.Repo<IRoomRepository>();
        var eventRepo = _unitOfWork.Repo<IMovieEventRepository>();

        var movieId = new MovieId(input.MovieId);
        var roomId = new RoomId(input.RoomId);
        var showtime = Showtime.Create(input.Showtime);

        var movie = (await movieRepo.ById(movieId))
            .OrElseThrow(() => new Exception($"Movie {input.MovieId} is niet geregistreerd.")); 

        var existingEvent = await eventRepo.ByShowtimeAndRoomID(showtime, roomId);

        if (existingEvent != null)
        {
            existingEvent.ChangeMovie(movieId); 
            
            await _unitOfWork.Save<IMovieEventRepository>(existingEvent);
            await _unitOfWork.Do();

            return existingEvent.Id.Value;
        }
        else
        {
            var room = (await roomRepo.ById(roomId))
                .OrElseThrow(() => new Exception($"Room {input.RoomId} bestaat niet."));

            var capacity = MovieEventCapacity.Create(room.Capacity.Value);

            var newEvent = MovieEvent.Create(movieId, roomId, showtime, capacity);
            
            await _unitOfWork.Save<IMovieEventRepository>(newEvent);
            await _unitOfWork.Do();

            return newEvent.Id.Value;
        }
    }
}