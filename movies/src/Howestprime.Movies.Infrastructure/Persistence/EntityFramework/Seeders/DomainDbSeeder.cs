using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Howestprime.Movies.Domain.Movies;
using Howestprime.Movies.Domain.Movies.ValueObjects;
using Howestprime.Movies.Domain.Rooms;
using Howestprime.Movies.Domain.Rooms.ValueObjects;
using Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Configuration;
// Database seeder used to populate initial domain data for development/testing.
namespace Howestprime.Movies.Infrastructure.Persistence.EntityFramework.Seeders;

public class DomainDbSeeder(DomainDbContext context, ILogger<DomainDbSeeder> _logger)
{
    public async Task Seed()
    {
        if (!await context.Rooms.AnyAsync())
        {
            var rooms = new List<Room>
            {
                Room.Create(
                    RoomName.Create("Blue Room"),
                    RoomCapacity.Create(100),
                    new RoomId(Guid.Parse("019d059e-d220-71db-8a1a-ec7569492999"))),
                Room.Create(
                    RoomName.Create("Yellow Room"),
                    RoomCapacity.Create(80),
                    new RoomId(Guid.Parse("019d059e-d220-75fe-b936-0a97cd75216e")))
            };

            await context.Rooms.AddRangeAsync(rooms);
        }

        if (!await context.Movies.AnyAsync())
        {
            var movies = new List<Movie>
            {
                Movie.Create(
                    MovieTitle.Create("The Godfather"),
                    "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.",
                    MovieDuration.Create(175),
                    ReleaseYear.Create(1972),
                    AgeRating.Create(16),
                    PosterUrl.Create("https://example.com/godfather.jpg"),
                    new List<Genre> { Genre.Create("Crime"), Genre.Create("Drama") },
                    new List<Actor> { Actor.Create("Marlon Brando"), Actor.Create("Al Pacino") }),
                Movie.Create(
                    MovieTitle.Create("Inception"),
                    "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
                    MovieDuration.Create(148),
                    ReleaseYear.Create(2010),
                    AgeRating.Create(12),
                    PosterUrl.Create("https://example.com/inception.jpg"),
                    new List<Genre> { Genre.Create("Action"), Genre.Create("Sci-Fi") },
                    new List<Actor> { Actor.Create("Leonardo DiCaprio"), Actor.Create("Joseph Gordon-Levitt") }),
                Movie.Create(
                    MovieTitle.Create("The Dark Knight"),
                    "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
                    MovieDuration.Create(152),
                    ReleaseYear.Create(2008),
                    AgeRating.Create(12),
                    PosterUrl.Create("https://example.com/dark-knight.jpg"),
                    new List<Genre> { Genre.Create("Action"), Genre.Create("Crime") },
                    new List<Actor> { Actor.Create("Christian Bale"), Actor.Create("Heath Ledger") }),
                Movie.Create(
                    MovieTitle.Create("Pulp Fiction"),
                    "The lives of two mob hitmen, a boxer, a gangster's wife, and a pair of diner bandits intertwine in four tales of violence and redemption.",
                    MovieDuration.Create(154),
                    ReleaseYear.Create(1994),
                    AgeRating.Create(16),
                    PosterUrl.Create("https://example.com/pulp-fiction.jpg"),
                    new List<Genre> { Genre.Create("Crime"), Genre.Create("Drama") },
                    new List<Actor> { Actor.Create("John Travolta"), Actor.Create("Samuel L. Jackson") }),
                Movie.Create(
                    MovieTitle.Create("Forrest Gump"),
                    "The presidencies of Kennedy and Johnson, the Vietnam War, the Watergate scandal and other historical events unfold from the perspective of an Alabama man with an IQ of 75.",
                    MovieDuration.Create(142),
                    ReleaseYear.Create(1994),
                    AgeRating.Create(12),
                    PosterUrl.Create("https://example.com/forrest-gump.jpg"),
                    new List<Genre> { Genre.Create("Drama"), Genre.Create("Romance") },
                    new List<Actor> { Actor.Create("Tom Hanks"), Actor.Create("Robin Wright") })
            };

            await context.Movies.AddRangeAsync(movies);
        }

        if (context.ChangeTracker.HasChanges())
        {
            await context.SaveChangesAsync();
            _logger.LogInformation("Seeded initial domain data for rooms and movies.");
        }
    }
}
