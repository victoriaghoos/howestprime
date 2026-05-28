using Howestprime.Movies.Domain.Shared.DomainEvents;

// driving/primary port. Policy abstraction for domain-specific authorization or business rules. driving/primary port
namespace Howestprime.Movies.Application.Contracts.Ports;

public interface IPolicy<in TDomainEvent>
    where TDomainEvent : IDomainEvent
{
    Task Execute (TDomainEvent domainEvent);
}