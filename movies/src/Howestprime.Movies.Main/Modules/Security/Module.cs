using Howestprime.Movies.Application.Contracts.Ports;
using Howestprime.Movies.Infrastructure.Security;

namespace Howestprime.Movies.Main.Modules.Security;

public static class SecurityModule
{
    public static IServiceCollection AddSecurityModule(this IServiceCollection services, IConfiguration configuration)
    {
        // Koppel Authorization uit appsettings.json aan AuthorizationOptions class
        services.Configure<AuthorizationOptions>(configuration.GetSection("Authorization"));
        
        // Koppel de port aan de adapter 
        services.AddScoped<IAuthorizationService, AuthorizationService>();
        
        return services;
    }
}