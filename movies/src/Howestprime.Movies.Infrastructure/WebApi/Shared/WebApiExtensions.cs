using Microsoft.Extensions.DependencyInjection;

// Extension helpers for wiring and configuring the Web API application.
namespace Howestprime.Movies.Infrastructure.WebApi.Shared;

public static class WebApiExtensions
{
    public static IServiceCollection AddWebApiValidation(this IServiceCollection services)
    {
        return services.AddValidation(); 
    }
}