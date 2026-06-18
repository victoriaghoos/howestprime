using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Howestprime.Movies.Infrastructure.WebApi.Controllers.Movies; 
using Howestprime.Movies.Infrastructure.WebApi.Controllers.MovieEvents;

// Web API route definitions for wiring application use cases to HTTP endpoints.
namespace Howestprime.Movies.Infrastructure.WebApi;

public static class Routes
{
    public static IEndpointRouteBuilder MapRoutes(this IEndpointRouteBuilder app)
    {
        RouteGroupBuilder webApi = app.MapGroup("/apii");

        webApi.MapPost("/movie-catalog", RegisterMovieController.Invoke)
              .WithTags("Movies")
              .WithDescription("Register a new movie in the catalog.");

        webApi.MapGet("/movie-catalog", SearchMovieCatalogController.Invoke)
              .WithTags("Movies")
              .WithDescription("Search the movie catalog by title and genres.");

        webApi.MapGet("/movie-catalog/{movieId:guid}", FindMovieByIdController.Invoke)
              .WithTags("Movies")
              .WithDescription("Find a specific movie in the catalog by its ID.");

        webApi.MapPost("/movies-events", ScheduleMovieEventController.Invoke)
              .WithTags("Movie Events")
              .WithDescription("Schedule a new movie event.");

        webApi.MapGet("/howestprime-schedule", GetHowestprimeScheduleController.Invoke)
              .WithTags("Movie Events")
              .WithDescription("Get the movie schedule for the next 14 days.");

        webApi.MapGet("/movie-events", GetMovieEventsByMonthController.Invoke)
              .WithTags("Movie Events")
              .WithDescription("Retrieve details of all movie events for a specific month.");
              
        webApi.MapPost("/movie-events/{movieEventId:guid}/bookings", BookMovieEventController.Invoke)
              .WithTags("Movie Events")
              .WithDescription("Book tickets for a specific movie event.");
              
        return app;
    }
}