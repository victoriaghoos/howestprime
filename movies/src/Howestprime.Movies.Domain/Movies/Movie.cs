using System;
using System.Collections.Generic;
using System.Linq;
using Howestprime.Movies.Domain.Movies.Events;
using Howestprime.Movies.Domain.Movies.ValueObjects;
using Howestprime.Movies.Domain.Shared;

namespace Howestprime.Movies.Domain.Movies;

public readonly record struct MovieId(Guid Value) : IEntityId;

public class Movie : AggregateRoot<MovieId>
{
    public MovieTitle Title { get; private set; }
    public string Description { get; private set; }
    public MovieDuration Duration { get; private set; }
    public int ReleaseYear { get; private set; }
    public AgeRating AgeRating { get; private set; }
    public PosterUrl PosterUrl { get; private set; }
    public IReadOnlyList<Genre> Genres { get; private set; }
    public IReadOnlyList<Actor> Actors { get; private set; }

    private Movie() : base(default) { }

    private Movie(
        MovieId id,
        MovieTitle title,
        string description,
        MovieDuration duration,
        int releaseYear,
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

    public static Movie Create(
        MovieTitle title,
        string description,
        MovieDuration duration,
        int releaseYear,
        AgeRating ageRating,
        PosterUrl posterUrl,
        IReadOnlyList<Genre> genres,
        IReadOnlyList<Actor> actors)
    {
        Asserts.EnsureNotEmpty(description);

        if (releaseYear > DateTime.UtcNow.Year)
        {
            throw new ArgumentException("Release year cannot be in the future.", nameof(releaseYear));
        }

        var movie = new Movie(
            new MovieId(Guid.NewGuid()),
            title,
            description,
            duration,
            releaseYear,
            ageRating,
            posterUrl,
            genres,
            actors
        );

        var movieRegisteredEvent = new MovieRegistered(
            movie.Id.Value,
            movie.Title.Value,
            movie.ReleaseYear,
            movie.Duration.Value,
            string.Join(", ", movie.Genres.Select(g => g.Value)),
            string.Join(", ", movie.Actors.Select(a => a.Value)),
            movie.AgeRating.Value,
            movie.PosterUrl.Value
        );
        
        movie.RaiseDomainEvent(movieRegisteredEvent);

        return movie;
    }

    public override void ValidateState()
    {
    }
}