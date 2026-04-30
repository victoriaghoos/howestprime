namespace Howestprime.Movies.Application.Contracts.Ports;

public interface IAuthorizationService
{
    bool HasPermission(string userRole, string permissionName);
}