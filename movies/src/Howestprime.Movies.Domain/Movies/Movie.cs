// Acts as a transactional consistency boundary. 
// Enforces business rules (invariants) and raises Domain Events in memory.

using Howestprime.Movies.Domain.Movies.Events;
using Howestprime.Movies.Domain.Movies.ValueObjects;
using Howestprime.Movies.Domain.Shared;

// Movie aggregate root: enforces invariants and raises MovieRegistered events.
namespace Howestprime.Movies.Domain.Movies;
public readonly record struct MovieId(Guid Value) : IEntityId;
public class Movie : AggregateRoot<MovieId>
{
    // null-forgiving operator. default! onderdrukt de compiler-waarschuwingen zonder dat we ons domeinmodel hoeven te vervuilen
    public MovieTitle Title { get; private set; } = default!;
    public string Description { get; private set; } = default!;

    public MovieDuration Duration { get; private set; } = default!;
    public ReleaseYear ReleaseYear { get; private set; }
    public AgeRating AgeRating { get; private set; } = default!;
    public PosterUrl PosterUrl { get; private set; } = default!;

    // IReadOnlyList to prevent external mutation.
    public IReadOnlyList<Genre> Genres { get; private set; } = default!;
    public IReadOnlyList<Actor> Actors { get; private set; } = default!;
    private Movie() : base(default) { }
    private Movie(
        MovieId id,
        MovieTitle title,
        string description,
        MovieDuration duration,
        ReleaseYear releaseYear,
        AgeRating ageRating,
        PosterUrl posterUrl,
        IReadOnlyList<Genre> genres,
        IReadOnlyList<Actor> actors) : base(id)
    {
        Title = title;
        Description = description;
        Duration = duration;
        ReleaseYear = releaseYear;
        AgeRating = ageRating;
        PosterUrl = posterUrl;
        Genres = genres;
        Actors = actors;
    }

    /// Factory method that enforces invariants and raises a domain event
    /// when a Movie is registered. 
    public static Movie Create(
        MovieTitle title,
        string description,
        MovieDuration duration,
        ReleaseYear releaseYear,
        AgeRating ageRating,
        PosterUrl posterUrl,
        IReadOnlyList<Genre> genres,
        IReadOnlyList<Actor> actors)
    {
        Asserts.EnsureNotEmpty(description);

        var movie = new Movie(
            EntityId.New<MovieId>(),
            title,
            description,
            duration,
            releaseYear,
            ageRating,
            posterUrl,
            genres,
            actors
        );

        // domain event with primitive data so downstream handlers
        // don't need domain types to interpret the event payload.
        var movieRegisteredEvent = new MovieRegistered(
            movie.Id.Value,
            movie.Title.Value,
            movie.ReleaseYear.Value,
            movie.Duration.Value,
            string.Join(", ", movie.Genres.Select(g => g.Value)),
            string.Join(", ", movie.Actors.Select(a => a.Value)),
            movie.AgeRating.Value,
            movie.PosterUrl.Value
        );
        
        movie.RaiseDomainEvent(movieRegisteredEvent);

        return movie;
    }

    /// Place to validate aggregate invariants. Currently left empty because
    /// value objects and the factory already enforce the important rules,
    /// but keep the override to show where extra checks would live.
    public override void ValidateState()
    {
    }
}