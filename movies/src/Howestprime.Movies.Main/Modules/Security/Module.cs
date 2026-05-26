using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Infrastructure.Security;

// Registers security and authorization configuration and maps the `IAuthorizationService` port to its adapter.
namespace Howestprime.Movies.Main.Modules.Security;

public static class SecurityModule
{
    public static IServiceCollection AddSecurityModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Koppel Authorization uit appsettings.json aan AuthorizationOptions class
        services.Configure<AuthorizationOptions>(configuration.GetSection("Authorization"));

        services.AddScoped<IAuthorizationService, AuthorizationService>();
        
        return services;
    }
}