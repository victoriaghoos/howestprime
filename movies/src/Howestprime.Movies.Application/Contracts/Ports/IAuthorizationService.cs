// Contract for authorization checks used by application services and controllers.
namespace Howestprime.Movies.Application.Contracts.Ports;

public interface IAuthorizationService
{
    bool HasPermission(string userRole, string permissionName);
}