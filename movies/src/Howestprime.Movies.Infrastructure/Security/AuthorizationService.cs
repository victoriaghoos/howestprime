using Microsoft.Extensions.Options;
using Howestprime.Movies.Application.Contracts.Ports;

// Infrastructure implementation of authorization checks used by the application.
namespace Howestprime.Movies.Infrastructure.Security;

public class AuthorizationOptions
{
    public List<RolePermissions> PermissionsByRole { get; set; } = [];
}

public class RolePermissions
{
    public string Name { get; set; } = string.Empty;
    public List<string> Permissions { get; set; } = [];
}

public class AuthorizationService(IOptions<AuthorizationOptions> options) : IAuthorizationService
{
    public bool HasPermission(string userRole, string permissionName)
    {
        var role = options.Value.PermissionsByRole
            .FirstOrDefault(r => r.Name.Equals(userRole, StringComparison.OrdinalIgnoreCase));

        return role != null && role.Permissions.Contains(permissionName);
    }
}